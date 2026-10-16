alter table public.saas_accounts add column seat_limit integer not null default 10 check(seat_limit between 1 and 10);
create table public.billing_operations (
 id uuid primary key default gen_random_uuid(),organization_id uuid not null references public.organizations(id),location_id uuid,
 actor_id uuid not null references auth.users(id),kind text not null check(kind in ('saas_checkout','connect','tuition_checkout','tuition_cancel','refund')),
 target_id uuid not null,request jsonb not null,status text not null default 'pending' check(status in ('pending','completed')),
 external_id text,external_url text,created_at timestamptz not null default now(),completed_at timestamptz,
 foreign key(organization_id,location_id) references public.locations(organization_id,id)
);
create index billing_ops_target_idx on public.billing_operations(organization_id,kind,target_id,created_at);
alter table public.billing_operations enable row level security;
create policy billing_operations_read on public.billing_operations for select to authenticated using(actor_id=auth.uid() and private.verified() and private.member_role(organization_id) is not null);
grant select on public.billing_operations to authenticated;
grant select on public.billing_operations to service_role;

create function public.prepare_billing_operation(p_org uuid,p_kind text,p_target uuid,p_interval text default 'month',p_amount integer default null,p_reason text default null,p_request_id uuid default null)
returns public.billing_operations language plpgsql security definer set search_path = '' as $$
declare op public.billing_operations;loc uuid;request jsonb;contract public.student_contracts;payment public.payments;seats integer;
begin
 if p_kind='saas_checkout' then
  if not private.can_access(p_org,null,'billing') or p_target<>p_org then raise exception 'access_denied';end if;
  if p_interval not in ('month','year') then raise exception 'invalid_interval';end if;
  if exists(select 1 from public.saas_accounts where organization_id=p_org and stripe_subscription_id is not null and status<>'cancelled') then raise exception 'subscription_exists';end if;
  select count(*) into seats from public.locations where organization_id=p_org and active;
  if seats not between 1 and 10 then raise exception 'invalid_seats';end if;
  request=jsonb_build_object('interval',p_interval,'seats',seats);
 elsif p_kind='connect' then
  perform private.assert_access(p_org,null,'settings');
  if not exists(select 1 from public.billing_entities where id=p_target and organization_id=p_org) then raise exception 'access_denied';end if;
  request='{}';
 elsif p_kind in ('tuition_checkout','tuition_cancel') then
  select * into contract from public.student_contracts where id=p_target and organization_id=p_org;
  loc=contract.location_id;perform private.assert_access(p_org,loc,'finance');
  if contract.id is null then raise exception 'access_denied';end if;
  if p_kind='tuition_checkout' and contract.status<>'pending' then raise exception 'invalid_contract';end if;
  request=jsonb_build_object('account_id',contract.account_id,'amount',contract.amount);
 elsif p_kind='refund' then
  select * into payment from public.payments where id=p_target and organization_id=p_org for update;
  loc=payment.location_id;perform private.assert_access(p_org,loc,'finance');
  if payment.id is null or payment.method<>'stripe' or p_amount is null or p_amount<1 or length(trim(p_reason))<3 then raise exception 'invalid_refund';end if;
  if p_amount>payment.amount-(select coalesce(sum(amount),0) from public.refunds where payment_id=p_target) then raise exception 'over_refund';end if;
  request=jsonb_build_object('account_id',payment.account_id,'amount',p_amount,'reason',p_reason,'payment_intent',payment.provider_reference);
 else raise exception 'invalid_operation';end if;
 perform pg_advisory_xact_lock(hashtextextended(p_target::text,9));
 select * into op from public.billing_operations where id=p_request_id;
 if op.id is not null and (op.organization_id<>p_org or op.target_id<>p_target or op.kind<>p_kind or op.request<>request) then raise exception 'idempotency_conflict';end if;
 if op.id is null then
  select * into op from public.billing_operations where target_id=p_target and kind=p_kind and
   (status='pending' or (kind in ('saas_checkout','tuition_checkout') and created_at>now()-interval '23 hours')) order by created_at desc limit 1;
 end if;
 if op.id is not null then
  if op.request<>request then raise exception 'operation_pending';end if;
  if op.created_at<now()-interval '23 hours' then raise exception 'reconciliation_required';end if;
  return op;
 end if;
 if p_kind='refund' and exists(select 1 from public.billing_operations o where o.kind='refund' and o.target_id=p_target and o.status='completed'
  and not exists(select 1 from public.refunds r where r.provider_reference=o.external_id)) then raise exception 'refund_pending';end if;
 insert into public.billing_operations(id,organization_id,location_id,actor_id,kind,target_id,request) values(coalesce(p_request_id,gen_random_uuid()),p_org,loc,auth.uid(),p_kind,p_target,request) returning * into op;
 perform private.audit(p_org,'billing.requested',op.id::text);return op;
end $$;
create function public.complete_billing_operation(p_id uuid,p_external text,p_url text default null) returns void
language plpgsql security definer set search_path = '' as $$
begin
 update public.billing_operations set external_id=p_external,external_url=p_url,status='completed',completed_at=now()
 where id=p_id and (external_id is null or external_id=p_external);
 if not found then raise exception 'operation_conflict';end if;
end $$;
create function public.bind_payment_connection(p_entity uuid,p_account text,p_enabled boolean,p_submitted boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
 if p_account !~ '^acct_[A-Za-z0-9]+$' then raise exception 'invalid_account';end if;
 insert into public.payment_connections(organization_id,billing_entity_id,account_id,charges_enabled,details_submitted)
 select organization_id,id,p_account,p_enabled,p_submitted from public.billing_entities where id=p_entity
 on conflict(billing_entity_id) do update set charges_enabled=excluded.charges_enabled,details_submitted=excluded.details_submitted where public.payment_connections.account_id=p_account;
 if not found then raise exception 'account_assignment_conflict';end if;
end $$;
create function public.bind_saas_customer(p_org uuid,p_customer text) returns void
language plpgsql security definer set search_path = '' as $$
begin
 update public.saas_accounts set stripe_customer_id=p_customer where organization_id=p_org and (stripe_customer_id is null or stripe_customer_id=p_customer);
 if not found then raise exception 'customer_assignment_conflict';end if;
end $$;
create function public.bind_contract_customer(p_contract uuid,p_account text,p_customer text) returns void
language plpgsql security definer set search_path = '' as $$
begin
 update public.student_contracts set stripe_customer_id=p_customer where id=p_contract and account_id=p_account and (stripe_customer_id is null or stripe_customer_id=p_customer);
 if not found then raise exception 'customer_assignment_conflict';end if;
end $$;
create function public.ingest_stripe_event(p_account text,p_platform text,p_event text,p_type text,p_object text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare result uuid;
begin
 if p_account<>p_platform and not exists(select 1 from public.payment_connections where account_id=p_account and environment='sandbox') then raise exception 'unknown_account';end if;
 if p_type not in ('account.updated','customer.subscription.created','customer.subscription.updated','customer.subscription.deleted','invoice.paid','invoice.payment_failed','invoice.finalized','refund.created','refund.updated') then raise exception 'unsupported_event';end if;
 insert into public.provider_events(environment,account_id,event_id,event_type,object_id) values('sandbox',p_account,p_event,p_type,p_object)
 on conflict(provider,environment,account_id,event_id) do nothing returning id into result;
 if result is null then
  select id into result from public.provider_events where account_id=p_account and event_id=p_event and event_type=p_type and object_id=p_object;
  if result is null then raise exception 'event_conflict';end if;
 end if;return result;
end $$;
create function public.claim_provider_event() returns setof public.provider_events
language plpgsql security definer set search_path = '' as $$
begin
 perform pg_advisory_xact_lock(927032);
 update public.provider_events set status='failed',locked_at=null where status='processing' and locked_at<now()-interval '5 minutes';
 return query update public.provider_events set status='processing',attempts=attempts+1,locked_at=now()
 where id=(select e.id from public.provider_events e where e.attempts<5 and e.available_at<=now()
 and (e.status in ('pending','failed') or (e.status='processing' and e.locked_at<now()-interval '5 minutes'))
 and not exists(select 1 from public.provider_events busy where busy.id<>e.id and busy.account_id=e.account_id and busy.status='processing' and busy.locked_at>=now()-interval '5 minutes')
 order by e.created_at for update skip locked limit 1) returning *;
end $$;
create function public.finish_provider_event(p_id uuid,p_attempt integer,p_error text default null) returns void
language plpgsql security definer set search_path = '' as $$
begin
 update public.provider_events set status=case when p_error is null then 'completed' else 'failed' end,error_code=p_error,locked_at=null,available_at=now()+interval '5 minutes'
 where id=p_id and status='processing' and attempts=p_attempt;
 if not found then raise exception 'stale_job';end if;
end $$;
-- Only workers that have retrieved the current provider state can reconcile these snapshots.
create function public.apply_subscription(p_operation uuid,p_account text,p_platform text,p_subscription text,p_customer text,p_status text,p_period_end timestamptz,p_seats integer default 1,p_event uuid default null,p_attempt integer default null) returns void
language plpgsql security definer set search_path = '' as $$
declare op public.billing_operations;
begin
 perform private.assert_event_claim(p_event,p_attempt,p_account);
 select * into op from public.billing_operations where id=p_operation;
 if p_account=p_platform and op.kind='saas_checkout' then
  update public.saas_accounts set stripe_subscription_id=p_subscription,status=p_status,current_period_end=p_period_end,seat_limit=p_seats,updated_at=now()
  where organization_id=op.organization_id and stripe_customer_id=p_customer and (stripe_subscription_id is null or stripe_subscription_id=p_subscription or (status='cancelled' and op.created_at>updated_at));
 elsif p_account<>p_platform and op.kind='tuition_checkout' then
  update public.student_contracts set stripe_subscription_id=p_subscription,status=p_status
  where id=op.target_id and organization_id=op.organization_id and account_id=p_account and stripe_customer_id=p_customer and (stripe_subscription_id is null or stripe_subscription_id=p_subscription);
 else raise exception 'subscription_assignment_conflict';end if;
 if not found then raise exception 'subscription_assignment_conflict';end if;
 perform private.audit(op.organization_id,'billing.reconciled',p_subscription);
end $$;
create function public.apply_tuition_invoice(p_account text,p_subscription text,p_invoice text,p_amount integer,p_due date,p_voided boolean,p_payments jsonb,p_event uuid default null,p_attempt integer default null) returns void
language plpgsql security definer set search_path = '' as $$
declare contract public.student_contracts;entity uuid;due uuid;payment jsonb;
begin
 perform private.assert_event_claim(p_event,p_attempt,p_account);
 select * into contract from public.student_contracts where account_id=p_account and stripe_subscription_id=p_subscription for update;
 if contract.id is null or p_amount<>contract.amount then raise exception 'invoice_assignment_conflict';end if;
 select billing_entity_id into entity from public.membership_plans where id=contract.plan_id;
 insert into public.dues(id,organization_id,location_id,student_id,billing_entity_id,concept,amount,due_on,contract_id,provider_invoice_id,account_id,voided)
 values(gen_random_uuid(),contract.organization_id,contract.location_id,contract.student_id,entity,'Monthly tuition',p_amount,p_due,contract.id,p_invoice,p_account,p_voided)
 on conflict(account_id,provider_invoice_id) do update set voided=excluded.voided returning id into due;
 if jsonb_typeof(p_payments)<>'array' or jsonb_array_length(p_payments)>50 then raise exception 'invalid_payments';end if;
 for payment in select value from jsonb_array_elements(p_payments) loop
  if exists(select 1 from public.payments where account_id=p_account and provider_reference=payment->>'payment_intent' and (due_id<>due or amount<>(payment->>'amount')::integer)) then raise exception 'provider_payment_conflict';end if;
  insert into public.payments(id,organization_id,location_id,due_id,amount,method,paid_at,account_id,provider_reference)
  values(gen_random_uuid(),contract.organization_id,contract.location_id,due,(payment->>'amount')::integer,'stripe',(payment->>'paid_at')::timestamptz,p_account,payment->>'payment_intent')
  on conflict(account_id,provider_reference) do nothing;
 end loop;
 if (select coalesce(sum(amount),0) from public.payments where due_id=due)>p_amount then raise exception 'invoice_overpayment';end if;
end $$;
create function public.apply_stripe_refund(p_account text,p_payment_intent text,p_refund text,p_amount integer,p_event uuid default null,p_attempt integer default null) returns void
language plpgsql security definer set search_path = '' as $$
declare payment public.payments;
begin
 perform private.assert_event_claim(p_event,p_attempt,p_account);
 select * into payment from public.payments where account_id=p_account and provider_reference=p_payment_intent for update;
 if payment.id is null then raise exception 'payment_not_reconciled';end if;
 if exists(select 1 from public.refunds where provider_reference=p_refund and (payment_id<>payment.id or amount<>p_amount)) then raise exception 'provider_refund_conflict';end if;
 insert into public.refunds(id,organization_id,location_id,payment_id,amount,reason,provider_reference)
 values(gen_random_uuid(),payment.organization_id,payment.location_id,payment.id,p_amount,'Stripe sandbox refund',p_refund) on conflict(provider_reference) do nothing;
 if (select sum(amount) from public.refunds where payment_id=payment.id)>payment.amount then raise exception 'over_refund';end if;
end $$;
revoke all on function public.prepare_billing_operation(uuid,text,uuid,text,integer,text,uuid) from public,anon;
grant execute on function public.prepare_billing_operation(uuid,text,uuid,text,integer,text,uuid) to authenticated;
revoke all on function public.complete_billing_operation(uuid,text,text),public.bind_payment_connection(uuid,text,boolean,boolean),public.bind_saas_customer(uuid,text),public.bind_contract_customer(uuid,text,text),public.ingest_stripe_event(text,text,text,text,text),public.claim_provider_event(),public.finish_provider_event(uuid,integer,text),public.apply_subscription(uuid,text,text,text,text,text,timestamptz,integer,uuid,integer),public.apply_tuition_invoice(text,text,text,integer,date,boolean,jsonb,uuid,integer),public.apply_stripe_refund(text,text,text,integer,uuid,integer) from public,anon,authenticated;
grant execute on function public.complete_billing_operation(uuid,text,text),public.bind_payment_connection(uuid,text,boolean,boolean),public.bind_saas_customer(uuid,text),public.bind_contract_customer(uuid,text,text),public.ingest_stripe_event(text,text,text,text,text),public.claim_provider_event(),public.finish_provider_event(uuid,integer,text),public.apply_subscription(uuid,text,text,text,text,text,timestamptz,integer,uuid,integer),public.apply_tuition_invoice(text,text,text,integer,date,boolean,jsonb,uuid,integer),public.apply_stripe_refund(text,text,text,integer,uuid,integer) to service_role;
