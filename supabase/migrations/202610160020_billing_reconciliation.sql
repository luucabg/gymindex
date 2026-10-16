-- Reconciliation is a bounded, leased job, separate from end-user requests.
create table public.billing_worker_state (
 id boolean primary key default true check(id),lease_id uuid,locked_until timestamptz,
 last_started_at timestamptz,last_succeeded_at timestamptz,last_error text,
 student_cursor uuid,contract_cursor uuid
);
insert into public.billing_worker_state(id) values(true);
alter table public.billing_worker_state enable row level security;
revoke all on public.billing_worker_state from public,anon,authenticated,service_role;
create function public.claim_billing_cycle() returns uuid language plpgsql security definer set search_path='' as $$
declare lease uuid=gen_random_uuid();
begin
 update public.billing_worker_state set lease_id=lease,locked_until=now()+interval '2 minutes',last_started_at=now()
 where id and (locked_until is null or locked_until<now());
 if not found then return null;end if;return lease;
end $$;
create function public.finish_billing_cycle(p_lease uuid,p_error text default null) returns void language plpgsql security definer set search_path='' as $$
begin
 update public.billing_worker_state set locked_until=null,last_error=left(p_error,100),last_succeeded_at=case when p_error is null then now() else last_succeeded_at end
 where id and lease_id=p_lease and locked_until>now();if not found then raise exception 'stale_job';end if;
end $$;
create function public.billing_worker_health(p_org uuid) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare state public.billing_worker_state;
begin
 if not private.can_access(p_org,null,'finance') and not exists(select 1 from public.locations where organization_id=p_org and private.can_access(p_org,id,'finance')) then raise exception 'access_denied';end if;select * into state from public.billing_worker_state where id;
 return jsonb_build_object('last_success',state.last_succeeded_at,'delayed',state.last_succeeded_at is null or state.last_succeeded_at<now()-interval '15 minutes' or exists(select 1 from public.provider_events where status<>'completed' and created_at<now()-interval '15 minutes'),'failed',state.last_error is not null);
end $$;

create or replace function public.fee_balances(p_org uuid,p_limit integer default 50,p_offset integer default 0)
returns table(id uuid,student_id uuid,student_name text,location_id uuid,concept text,amount integer,due_on date,received bigint,refunded bigint,outstanding bigint)
language sql stable security invoker set search_path='' as $$
 select d.id,d.student_id,s.name,d.location_id,d.concept,d.amount,d.due_on,coalesce(p.total,0),coalesce(r.total,0),
 greatest(0,d.amount-coalesce(p.net,0))
 from public.dues d join public.students s on s.id=d.student_id
 left join lateral (select sum(p.amount) total,sum(greatest(0,p.amount-(
  coalesce((select sum(amount) from public.refunds where payment_id=p.id),0)+
  coalesce((select sum(amount) from public.payment_disputes where payment_id=p.id and status in ('open','lost')),0)))) net from public.payments p where due_id=d.id) p on true
 left join lateral (select sum(r.amount) total from public.refunds r join public.payments p on p.id=r.payment_id where p.due_id=d.id) r on true
 where d.organization_id=p_org and not d.voided order by d.due_on desc,d.id limit least(greatest(p_limit,1),500) offset least(greatest(p_offset,0),100000)
$$;

create function public.apply_tuition_period(p_event uuid,p_attempt integer,p_account text,p_subscription text,p_invoice text,p_start date,p_end date,p_state text) returns void
language plpgsql security definer set search_path='' as $$
declare d public.dues;
begin
 perform private.assert_event_claim(p_event,p_attempt,p_account);
 select f.* into d from public.dues f join public.student_contracts c on c.id=f.contract_id where f.account_id=p_account and f.provider_invoice_id=p_invoice and c.stripe_subscription_id=p_subscription for update of f;
 if d.id is null or p_start is null or p_end is null or p_end<=p_start or p_end>p_start+366 or p_state not in ('open','processing','action_required','failed','confirmed','disputed') then raise exception 'invalid_service_period';end if;
 if d.service_period_start is not null and (d.service_period_start<>p_start or d.service_period_end<>p_end) then raise exception 'period_assignment_conflict';end if;
 if exists(select 1 from public.dues where contract_id=d.contract_id and id<>d.id and not voided and service_period_start<p_end and service_period_end>p_start) then raise exception 'period_overlap';end if;
 update public.dues set service_period_start=p_start,service_period_end=p_end,collection_state=p_state where id=d.id;
 perform private.sync_student_incidents(d.student_id);
end $$;
create function public.apply_tuition_sync(p_event uuid,p_attempt integer,p_contract uuid,p_account text,p_status text,p_end date,p_cancel date default null) returns void
language plpgsql security definer set search_path='' as $$
declare c public.student_contracts;
begin
 perform private.assert_event_claim(p_event,p_attempt,p_account);
 select * into c from public.student_contracts where id=p_contract and account_id=p_account and provider='stripe' for update;
 if c.id is null then raise exception 'contract_assignment_conflict';end if;
 if p_cancel is not null and c.cancellation_received_at is null then
  perform private.receive_cancellation(c.id,gen_random_uuid(),'external',p_cancel,'','provider');
 end if;
 update public.student_contracts set last_synced_at=now(),provider_status=p_status,provider_period_end=p_end,
 cancellation_sync_pending=case when cancellation_received_at is null then false else p_cancel is null or p_cancel>cancellation_effective_on end
 where id=c.id;
 perform private.sync_student_incidents(c.student_id);
end $$;
create function public.apply_payment_dispute(p_event uuid,p_attempt integer,p_account text,p_payment text,p_dispute text,p_amount integer,p_status text) returns void
language plpgsql security definer set search_path='' as $$
declare payment public.payments;
begin
 perform private.assert_event_claim(p_event,p_attempt,p_account);
 select * into payment from public.payments where account_id=p_account and provider_reference=p_payment for update;
 if payment.id is null or p_amount>payment.amount or p_amount<=0 or p_status not in ('open','won','lost') then raise exception 'invalid_dispute';end if;
 if exists(select 1 from public.payment_disputes where provider='stripe' and account_id=p_account and external_id=p_dispute and (payment_id<>payment.id or amount<>p_amount)) then raise exception 'dispute_assignment_conflict';end if;
 insert into public.payment_disputes(organization_id,location_id,payment_id,provider,account_id,external_id,amount,status)
 values(payment.organization_id,payment.location_id,payment.id,'stripe',p_account,p_dispute,p_amount,p_status)
 on conflict(provider,environment,account_id,external_id) do update set status=excluded.status,updated_at=now();
 perform private.sync_student_incidents((select student_id from public.dues where id=payment.due_id));
end $$;

create or replace function public.ingest_stripe_event(p_account text,p_platform text,p_event text,p_type text,p_object text) returns uuid
language plpgsql security definer set search_path='' as $$
declare result uuid;
begin
 if p_account<>p_platform and not exists(select 1 from public.payment_connections where account_id=p_account and environment='sandbox') then raise exception 'unknown_account';end if;
 if p_type not in ('account.updated','customer.subscription.created','customer.subscription.updated','customer.subscription.deleted','invoice.paid','invoice.payment_failed','invoice.finalized','refund.created','refund.updated','charge.dispute.created','charge.dispute.updated','charge.dispute.closed','checkout.session.completed','checkout.session.expired') then raise exception 'unsupported_event';end if;
 insert into public.provider_events(environment,account_id,event_id,event_type,object_id) values('sandbox',p_account,p_event,p_type,p_object)
 on conflict(provider,environment,account_id,event_id) do nothing returning id into result;
 if result is null then select id into result from public.provider_events where account_id=p_account and event_id=p_event and event_type=p_type and object_id=p_object;if result is null then raise exception 'event_conflict';end if;end if;
 return result;
end $$;

create function public.prepare_billing_cycle(p_lease uuid) returns integer language plpgsql security definer set search_path='' as $$
declare state public.billing_worker_state;c record;s record;m integer;day date;first_day date;end_day date;counted integer=0;cursor_c uuid;cursor_s uuid;
begin
 select * into state from public.billing_worker_state where id and lease_id=p_lease and locked_until>now() for update;
 if state.id is null then raise exception 'stale_job';end if;
 for c in select sc.*,p.interval,p.billing_entity_id,p.name plan_name,l.timezone from public.student_contracts sc join public.membership_plans p on p.id=sc.plan_id join public.locations l on l.id=sc.location_id
  where sc.id>coalesce(state.contract_cursor,'00000000-0000-0000-0000-000000000000'::uuid) order by sc.id limit 100 for update of sc skip locked loop
  cursor_c=c.id;counted=counted+1;day=(now() at time zone c.timezone)::date;
  if c.provider='manual' and c.status<>'cancelled' and ((c.cancellation_effective_on is not null and c.cancellation_effective_on<=day) or (c.interval='once' and exists(select 1 from public.dues where contract_id=c.id and service_period_end<=day and not voided))) then update public.student_contracts set status='cancelled' where id=c.id;end if;
  if c.provider='manual' and c.status='active' and c.terms_accepted_at is not null and c.interval='month' and c.starts_on<=day then
   -- Dates are anchored to the original agreement, so January 31 never drifts after February.
   for m in 0..least(120,(extract(year from age(day,c.starts_on))*12+extract(month from age(day,c.starts_on)))::integer+1) loop
    first_day=private.period_boundary(c.starts_on,m);end_day=private.period_boundary(c.starts_on,m+1);
    exit when first_day>day or (c.cancellation_effective_on is not null and first_day>=c.cancellation_effective_on);
    if not exists(select 1 from public.dues where contract_id=c.id and not voided and service_period_start<end_day and service_period_end>first_day) then
     insert into public.dues(id,organization_id,location_id,student_id,billing_entity_id,concept,amount,due_on,contract_id,service_period_start,service_period_end)
     values(gen_random_uuid(),c.organization_id,c.location_id,c.student_id,c.billing_entity_id,c.plan_name,c.amount,first_day,c.id,first_day,end_day);
    end if;
   end loop;
  elsif c.provider='stripe' and c.stripe_subscription_id is null and c.cancellation_sync_pending then
   insert into public.provider_events(environment,account_id,event_id,event_type,object_id)
   select 'sandbox',c.account_id,'cancel-checkout:'||o.id::text||':'||to_char(now() at time zone 'UTC','YYYYMMDDHH24'),'checkout.session.expired',o.external_id
   from public.billing_operations o where o.target_id=c.id and o.kind='tuition_checkout' and o.external_id like 'cs_test_%'
   on conflict(provider,environment,account_id,event_id) do nothing;
  elsif c.provider='stripe' and c.stripe_subscription_id is not null and (c.last_synced_at is null or c.last_synced_at<now()-interval '6 hours' or c.cancellation_sync_pending) then
   insert into public.provider_events(environment,account_id,event_id,event_type,object_id)
   values('sandbox',c.account_id,'reconcile:'||c.id::text||':'||to_char(now() at time zone 'UTC','YYYYMMDDHH24'),'customer.subscription.updated',c.stripe_subscription_id)
   on conflict(provider,environment,account_id,event_id) do nothing;
  end if;
 end loop;
 for s in select id from public.students where id>coalesce(state.student_cursor,'00000000-0000-0000-0000-000000000000'::uuid) order by id limit 100 loop
  cursor_s=s.id;perform private.sync_student_incidents(s.id);
 end loop;
 update public.billing_worker_state set contract_cursor=cursor_c,student_cursor=cursor_s where id;
 -- At most one summary per organisation and responsible recipient per local day.
 insert into public.email_outbox(organization_id,recipient,template,payload,dedupe_key)
 select o.id,u.email,'billing_digest',jsonb_build_object('locale',o.locale),
 'billing-digest:'||o.id::text||':'||u.id::text||':'||(now() at time zone o.timezone)::date::text
 from public.organizations o join public.organization_memberships m on m.organization_id=o.id and m.role in ('owner','admin') and m.status='active'
 join auth.users u on u.id=m.user_id and u.email_confirmed_at is not null and (u.banned_until is null or u.banned_until<now())
 where u.email is not null and exists(select 1 from public.billing_incidents i where i.organization_id=o.id and i.resolved_at is null)
 on conflict(dedupe_key) do nothing;
 return counted;
end $$;
revoke all on function public.claim_billing_cycle(),public.finish_billing_cycle(uuid,text),public.prepare_billing_cycle(uuid),public.apply_tuition_period(uuid,integer,text,text,text,date,date,text),public.apply_tuition_sync(uuid,integer,uuid,text,text,date,date),public.apply_payment_dispute(uuid,integer,text,text,text,integer,text) from public,anon,authenticated;
grant execute on function public.claim_billing_cycle(),public.finish_billing_cycle(uuid,text),public.prepare_billing_cycle(uuid),public.apply_tuition_period(uuid,integer,text,text,text,date,date,text),public.apply_tuition_sync(uuid,integer,uuid,text,text,date,date),public.apply_payment_dispute(uuid,integer,text,text,text,integer,text) to service_role;
revoke all on function public.billing_worker_health(uuid) from public,anon;
grant execute on function public.billing_worker_health(uuid) to authenticated;

create function public.tuition_cancellation_at(p_event uuid,p_attempt integer,p_contract uuid,p_account text) returns timestamptz language plpgsql stable security definer set search_path='' as $$
begin
 perform private.assert_event_claim(p_event,p_attempt,p_account);
 return (select c.cancellation_effective_on::timestamp at time zone l.timezone from public.student_contracts c join public.locations l on l.id=c.location_id where c.id=p_contract and c.account_id=p_account and c.cancellation_sync_pending);
end $$;
revoke all on function public.tuition_cancellation_at(uuid,integer,uuid,text) from public,anon,authenticated;
grant execute on function public.tuition_cancellation_at(uuid,integer,uuid,text) to service_role;
