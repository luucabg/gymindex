-- Retain each checkout until Stripe confirms it can no longer accept payment.
alter table public.billing_operations add column retired_at timestamptz;
create or replace function public.prepare_billing_operation(p_org uuid,p_kind text,p_target uuid,p_interval text default 'month',p_amount integer default null,p_reason text default null,p_request_id uuid default null)
returns public.billing_operations language plpgsql security definer set search_path = '' as $$
declare op public.billing_operations;loc uuid;request jsonb;contract public.student_contracts;payment public.payments;seats integer;
begin
 perform pg_advisory_xact_lock(hashtextextended(p_target::text,9));
 if p_kind='saas_checkout' then
  if not private.can_access(p_org,null,'billing') or p_target<>p_org then raise exception 'access_denied';end if;
  if p_interval not in ('month','year') then raise exception 'invalid_interval';end if;
  if exists(select 1 from public.saas_accounts where organization_id=p_org and stripe_subscription_id is not null and status<>'cancelled') then raise exception 'subscription_exists';end if;
  select count(*) into seats from public.locations where organization_id=p_org and active;
  if seats not between 1 and 10 then raise exception 'invalid_seats';end if;
  request=jsonb_build_object('interval',p_interval,'seats',seats,'email',(select email from auth.users where id=auth.uid()));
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
   retired_at is null and (status='pending' or kind in ('saas_checkout','tuition_checkout')) order by created_at desc limit 1;
 end if;
 if op.id is not null then
  if op.retired_at is not null then raise exception 'operation_retired';end if;
  if op.request<>request and p_kind not in ('saas_checkout','tuition_checkout') then raise exception 'operation_pending';end if;
  if op.external_id is null and op.created_at<now()-interval '23 hours' then raise exception 'reconciliation_required';end if;
  return op;
 end if;
 if p_kind='refund' and exists(select 1 from public.billing_operations o where o.kind='refund' and o.target_id=p_target and o.status='completed'
  and not exists(select 1 from public.refunds r where r.provider_reference=o.external_id)) then raise exception 'refund_pending';end if;
 insert into public.billing_operations(id,organization_id,location_id,actor_id,kind,target_id,request) values(coalesce(p_request_id,gen_random_uuid()),p_org,loc,auth.uid(),p_kind,p_target,request) returning * into op;
 perform private.audit(p_org,'billing.requested',op.id::text);return op;
end $$;

create or replace function public.complete_billing_operation(p_id uuid,p_external text,p_url text default null) returns void
language plpgsql security definer set search_path = '' as $$
begin
 update public.billing_operations set external_id=p_external,external_url=p_url,status='completed',completed_at=now()
 where id=p_id and retired_at is null and (external_id is null or external_id=p_external);
 if not found then raise exception 'operation_conflict';end if;
end $$;

create function public.retire_checkout(p_id uuid,p_external text) returns void language plpgsql security definer set search_path='' as $$
declare op public.billing_operations;
begin
 select * into op from public.billing_operations where id=p_id;
 if op.id is null or op.kind not in ('saas_checkout','tuition_checkout') or op.external_id is distinct from p_external then raise exception 'operation_conflict';end if;
 perform pg_advisory_xact_lock(hashtextextended(op.target_id::text,9));
 update public.billing_operations set retired_at=coalesce(retired_at,now()),external_url=null where id=p_id;
end $$;
revoke all on function public.retire_checkout(uuid,text) from public,anon,authenticated;
grant execute on function public.retire_checkout(uuid,text) to service_role;
