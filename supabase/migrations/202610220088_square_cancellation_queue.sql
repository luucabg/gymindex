-- Keep cancellation intents separate from completed hourly reconciliation jobs.
-- The outer wrapper still prepares disputes and retains the worker lease.
create or replace function public.prepare_billing_cycle_v4(p_lease uuid) returns integer
language plpgsql security definer set search_path='' as $$
declare n integer;cursor_id uuid;c record;event_key text;
begin
 n=public.prepare_billing_cycle_v3(p_lease);
 select square_cursor into cursor_id from public.billing_worker_state where id and lease_id=p_lease and locked_until>now();
 for c in
  select s.*,sc.last_synced_at,sc.cancellation_sync_pending,sc.cancellation_received_at,sc.cancellation_effective_on
  from public.square_contracts s join public.student_contracts sc on sc.id=s.contract_id
  where s.contract_id>coalesce(cursor_id,'00000000-0000-0000-0000-000000000000')
  order by s.contract_id limit 100
 loop
  cursor_id=c.contract_id;
  if (c.last_synced_at is null or c.last_synced_at<now()-interval '6 hours' or c.cancellation_sync_pending)
   and (c.subscription_id is not null or c.payment_id is not null) then
   if c.cancellation_sync_pending then
    event_key='cancellation:'||c.contract_id::text||':'||to_char(c.cancellation_received_at at time zone 'UTC','YYYYMMDDHH24MISSUS')||':'||c.cancellation_effective_on::text;
   else
    event_key='reconcile:'||c.contract_id::text||':'||to_char(now() at time zone 'UTC','YYYYMMDDHH24');
   end if;
   insert into public.provider_events(provider,environment,account_id,event_id,event_type,object_id)
   values('square','sandbox',c.merchant_id,event_key,'gymindex.square.contract',c.contract_id::text)
   on conflict do nothing;
  end if;
 end loop;
 if not exists(select 1 from public.square_contracts where contract_id>cursor_id) then cursor_id=null;end if;
 update public.billing_worker_state set square_cursor=cursor_id where id;
 return n;
end $$;
revoke all on function public.prepare_billing_cycle_v4(uuid) from public,anon,authenticated,service_role;
