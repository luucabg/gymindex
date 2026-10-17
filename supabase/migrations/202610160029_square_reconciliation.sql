alter table public.payments drop constraint payments_method_check;
alter table public.payments add constraint payments_method_check check(method in ('cash','transfer','stripe','square'));
alter table public.billing_worker_state add column square_cursor uuid;

create function public.claim_provider_event_for(p_provider text) returns setof public.provider_events language plpgsql security definer set search_path='' as $$
begin
 if p_provider not in ('stripe','square') then raise exception 'invalid_provider';end if;
 perform pg_advisory_xact_lock(927032);
 update public.provider_events set status='failed',locked_at=null,failure_count=failure_count+1 where provider=p_provider and status='processing' and locked_at<now()-interval '5 minutes';
 return query update public.provider_events set status='processing',attempts=attempts+1,locked_at=now()
 where id=(select e.id from public.provider_events e where e.provider=p_provider and e.failure_count<5 and e.available_at<=now() and e.status in ('pending','failed')
 and not exists(select 1 from public.provider_events busy where busy.id<>e.id and busy.provider=e.provider and busy.account_id=e.account_id and busy.status='processing' and busy.locked_at>=now()-interval '5 minutes')
 order by coalesce((select max(locked_at) from public.provider_events past where past.provider=e.provider and past.account_id=e.account_id),'-infinity'::timestamptz),e.created_at for update skip locked limit 1) returning *;
end $$;
-- Older Stripe-only entrypoints must never take a Square job.
create or replace function public.claim_provider_event() returns setof public.provider_events language sql security definer set search_path='' as $$select * from public.claim_provider_event_for('stripe')$$;
create function public.ingest_square_event(p_merchant text,p_event text,p_type text,p_object text) returns uuid language plpgsql security definer set search_path='' as $$
declare result uuid;
begin
 if not exists(select 1 from public.square_connections where merchant_id=p_merchant) then raise exception 'unknown_square_account';end if;
 if p_type not in ('subscription.created','subscription.updated','invoice.created','invoice.updated','invoice.payment_made','invoice.scheduled_charge_failed','invoice.refunded','invoice.canceled','payment.created','payment.updated','refund.created','refund.updated','dispute.created','dispute.state.updated','oauth.authorization.revoked') or length(p_object) not between 1 and 192 or length(p_event) not between 1 and 192 then raise exception 'unsupported_event';end if;
 insert into public.provider_events(provider,environment,account_id,event_id,event_type,object_id) values('square','sandbox',p_merchant,p_event,p_type,p_object)
 on conflict(provider,environment,account_id,event_id) do nothing returning id into result;
 if result is null then
  select id into result from public.provider_events where provider='square' and environment='sandbox' and account_id=p_merchant and event_id=p_event and event_type=p_type and object_id=p_object;
  if result is null then raise exception 'event_conflict';end if;
 end if;return result;
end $$;
create function private.assert_square_claim(p_event uuid,p_attempt integer,p_merchant text) returns void language plpgsql security definer set search_path='' as $$
begin
 perform private.assert_event_claim(p_event,p_attempt,p_merchant);
 if not exists(select 1 from public.provider_events where id=p_event and provider='square' and environment='sandbox') then raise exception 'wrong_provider';end if;
end $$;
create function public.bind_square_resource(p_event uuid,p_attempt integer,p_contract uuid,p_kind text,p_external text) returns void language plpgsql security definer set search_path='' as $$
declare b public.square_contracts;
begin
 select * into b from public.square_contracts where contract_id=p_contract;perform private.assert_square_claim(p_event,p_attempt,b.merchant_id);
 insert into public.square_resource_links(merchant_id,kind,external_id,contract_id) values(b.merchant_id,p_kind,p_external,p_contract)
 on conflict(merchant_id,kind,external_id) do update set external_id=excluded.external_id where square_resource_links.contract_id=excluded.contract_id;
 if not found then raise exception 'square_resource_conflict';end if;
end $$;
create function public.apply_square_period(p_event uuid,p_attempt integer,p_contract uuid,p_invoice text,p_amount integer,p_due date,p_start date,p_end date,p_state text,p_voided boolean,p_payments jsonb) returns void language plpgsql security definer set search_path='' as $$
declare b public.square_contracts;c public.student_contracts;d public.dues;item jsonb;payment uuid;resource_kind text;
begin
 select * into b from public.square_contracts where contract_id=p_contract;perform private.assert_square_claim(p_event,p_attempt,b.merchant_id);
 select * into c from public.student_contracts where id=p_contract and provider='square' for update;
 resource_kind=case when c.billing_kind='month' then 'invoice' else 'order' end;
 if c.id is null or p_amount<>c.amount or p_due is null or not exists(select 1 from public.square_resource_links where merchant_id=b.merchant_id and kind=resource_kind and external_id=p_invoice and contract_id=c.id) then raise exception 'square_invoice_mismatch';end if;
 if p_state not in ('open','processing','action_required','failed','confirmed','disputed') or jsonb_typeof(p_payments)<>'array' or jsonb_array_length(p_payments)>50 then raise exception 'invalid_payments';end if;
 if c.billing_kind='enrolment' then
  if p_start is not null or p_end is not null then raise exception 'enrolment_has_no_coverage';end if;
 elsif p_start is null or p_end is null or not exists(select 1 from generate_series(0,120) m where private.period_boundary(c.starts_on,m)=p_start and private.period_boundary(c.starts_on,m+1)=p_end and (c.billing_kind='month' or m=0)) then raise exception 'invalid_service_period';end if;
 if c.cancellation_effective_on is not null and p_start>=c.cancellation_effective_on and not p_voided then raise exception 'invoice_after_cancellation_requires_review';end if;
 select * into d from public.dues where account_id=c.account_id and provider_invoice_id=p_invoice for update;
 if d.id is not null and (d.contract_id<>c.id or d.amount<>p_amount or d.service_period_start is distinct from p_start or d.service_period_end is distinct from p_end) then raise exception 'period_assignment_conflict';end if;
 if exists(select 1 from public.dues where contract_id=c.id and id<>coalesce(d.id,'00000000-0000-0000-0000-000000000000') and not voided and service_period_start<p_end and service_period_end>p_start) then raise exception 'period_overlap';end if;
 insert into public.dues(id,organization_id,location_id,student_id,billing_entity_id,concept,amount,due_on,contract_id,provider_invoice_id,account_id,service_period_start,service_period_end,collection_state,voided)
 values(coalesce(d.id,gen_random_uuid()),c.organization_id,c.location_id,c.student_id,b.billing_entity_id,(select name from public.membership_plans where id=c.plan_id),p_amount,p_due,c.id,p_invoice,c.account_id,p_start,p_end,p_state,p_voided)
 on conflict(id) do update set collection_state=excluded.collection_state,voided=excluded.voided returning * into d;
 for item in select value from jsonb_array_elements(p_payments) loop
  if not exists(select 1 from public.square_resource_links where merchant_id=b.merchant_id and kind='payment' and external_id=item->>'id' and contract_id=c.id) then raise exception 'unmapped_payment';end if;
  if exists(select 1 from public.payments where account_id=c.account_id and provider_reference=item->>'id' and (due_id<>d.id or amount<>(item->>'amount')::integer)) then raise exception 'provider_payment_conflict';end if;
  insert into public.payments(id,organization_id,location_id,due_id,amount,method,paid_at,account_id,provider_reference)
  values(gen_random_uuid(),c.organization_id,c.location_id,d.id,(item->>'amount')::integer,'square',(item->>'paid_at')::timestamptz,c.account_id,item->>'id')
  on conflict(account_id,provider_reference) do nothing returning id into payment;
 end loop;
 if (select coalesce(sum(amount),0) from public.payments where due_id=d.id)>d.amount then raise exception 'invoice_overpayment';end if;
 perform private.sync_student_incidents(c.student_id);
end $$;
create function public.apply_square_sync(p_event uuid,p_attempt integer,p_contract uuid,p_status text,p_end date,p_cancel date default null) returns void language plpgsql security definer set search_path='' as $$
declare b public.square_contracts;c public.student_contracts;
begin
 select * into b from public.square_contracts where contract_id=p_contract;perform private.assert_square_claim(p_event,p_attempt,b.merchant_id);
 select * into c from public.student_contracts where id=p_contract for update;
 if p_status not in ('ACTIVE','CANCELED','DEACTIVATED','PAUSED','PENDING','COMPLETED','FAILED') then raise exception 'invalid_square_status';end if;
 if p_cancel is not null and c.cancellation_received_at is null then perform private.receive_cancellation(c.id,gen_random_uuid(),'external',p_cancel,'','provider');end if;
 update public.student_contracts set last_synced_at=now(),provider_status=p_status,provider_period_end=p_end,
 status=case when p_status in ('CANCELED','DEACTIVATED') then 'cancelled' when exists(select 1 from public.dues where contract_id=c.id and not voided and private.due_net(id)>=amount) then 'active' else 'past_due' end,
 cancellation_sync_pending=case when cancellation_received_at is null then false else p_cancel is null or p_cancel>cancellation_effective_on end where id=c.id;
 perform private.sync_student_incidents(c.student_id);
end $$;
create function public.apply_square_adjustment(p_event uuid,p_attempt integer,p_merchant text,p_payment text,p_external text,p_amount integer,p_kind text,p_status text) returns void language plpgsql security definer set search_path='' as $$
declare pay public.payments;
begin
 perform private.assert_square_claim(p_event,p_attempt,p_merchant);
 select * into pay from public.payments where account_id='square:sandbox:'||p_merchant and provider_reference=p_payment and method='square' for update;
 if pay.id is null or p_amount<=0 or p_amount>pay.amount then raise exception 'invalid_adjustment';end if;
 if p_kind='refund' then
  if p_status<>'COMPLETED' then return;end if;
  if exists(select 1 from public.refunds where provider_reference='square:sandbox:'||p_merchant||':'||p_external and (payment_id<>pay.id or amount<>p_amount)) then raise exception 'provider_refund_conflict';end if;
  insert into public.refunds(id,organization_id,location_id,payment_id,amount,reason,provider_reference) values(gen_random_uuid(),pay.organization_id,pay.location_id,pay.id,p_amount,'Square sandbox refund','square:sandbox:'||p_merchant||':'||p_external) on conflict(provider_reference) do nothing;
  if (select sum(amount) from public.refunds where payment_id=pay.id)>pay.amount then raise exception 'over_refund';end if;
 elsif p_kind='dispute' then
  if p_status not in ('open','won','lost') then raise exception 'invalid_dispute';end if;
  if exists(select 1 from public.payment_disputes where provider='square' and account_id=pay.account_id and external_id=p_external and (payment_id<>pay.id or amount<>p_amount)) then raise exception 'dispute_assignment_conflict';end if;
  insert into public.payment_disputes(organization_id,location_id,payment_id,provider,account_id,external_id,amount,status) values(pay.organization_id,pay.location_id,pay.id,'square',pay.account_id,p_external,p_amount,p_status)
  on conflict(provider,environment,account_id,external_id) do update set status=excluded.status,updated_at=now();
 else raise exception 'invalid_adjustment';end if;
 perform private.sync_student_incidents((select student_id from public.dues where id=pay.due_id));
end $$;

alter function public.prepare_billing_cycle(uuid) rename to prepare_billing_cycle_v3;
create function public.prepare_billing_cycle(p_lease uuid) returns integer language plpgsql security definer set search_path='' as $$
declare n integer;cursor_id uuid;c record;
begin
 n=public.prepare_billing_cycle_v3(p_lease);
 select square_cursor into cursor_id from public.billing_worker_state where id and lease_id=p_lease and locked_until>now();
 for c in select s.* from public.square_contracts s join public.student_contracts sc on sc.id=s.contract_id where s.contract_id>coalesce(cursor_id,'00000000-0000-0000-0000-000000000000') order by s.contract_id limit 100 loop
  cursor_id=c.contract_id;
  if exists(select 1 from public.student_contracts where id=c.contract_id and (last_synced_at is null or last_synced_at<now()-interval '6 hours' or cancellation_sync_pending)) and (c.subscription_id is not null or c.payment_id is not null) then
   insert into public.provider_events(provider,environment,account_id,event_id,event_type,object_id) values('square','sandbox',c.merchant_id,'reconcile:'||c.contract_id::text||':'||to_char(now() at time zone 'UTC','YYYYMMDDHH24'),'gymindex.square.contract',c.contract_id::text) on conflict do nothing;
  end if;
 end loop;
 if not exists(select 1 from public.square_contracts where contract_id>cursor_id) then cursor_id=null;end if;
 update public.billing_worker_state set square_cursor=cursor_id where id;
 return n;
end $$;
revoke all on function private.assert_square_claim(uuid,integer,text),public.prepare_billing_cycle_v3(uuid) from public,anon,authenticated,service_role;
revoke all on function public.claim_provider_event_for(text),public.ingest_square_event(text,text,text,text),public.bind_square_resource(uuid,integer,uuid,text,text),public.apply_square_period(uuid,integer,uuid,text,integer,date,date,date,text,boolean,jsonb),public.apply_square_sync(uuid,integer,uuid,text,date,date),public.apply_square_adjustment(uuid,integer,text,text,text,integer,text,text),public.prepare_billing_cycle(uuid) from public,anon,authenticated;
grant execute on function public.claim_provider_event_for(text),public.ingest_square_event(text,text,text,text),public.bind_square_resource(uuid,integer,uuid,text,text),public.apply_square_period(uuid,integer,uuid,text,integer,date,date,date,text,boolean,jsonb),public.apply_square_sync(uuid,integer,uuid,text,date,date),public.apply_square_adjustment(uuid,integer,text,text,text,integer,text,text),public.prepare_billing_cycle(uuid) to service_role;
