-- Explicit provider health and recoverable credential maintenance.
create function public.mark_square_revoked(p_event uuid,p_attempt integer) returns void language plpgsql security definer set search_path='' as $$
declare e public.provider_events;
begin
 select * into e from public.provider_events where id=p_event;
 perform private.assert_square_claim(p_event,p_attempt,e.account_id);
 update public.square_connections set status='reconnect_required',last_error='square_connection_revoked' where merchant_id=e.account_id;
 update public.student_contracts set last_synced_at=null where provider='square' and account_id='square:sandbox:'||e.account_id;
end $$;
create function public.square_maintenance() returns setof public.square_connections language sql stable security definer set search_path='' as $$
 select c.* from public.square_connections c join private.square_credentials v using(billing_entity_id)
 where c.status='disconnected' or (c.status='connected' and (c.refreshed_at<now()-interval '6 days' or c.expires_at<now()+interval '1 day'))
 order by c.refreshed_at limit 3;
$$;
-- A cancellation acknowledgement means renewal is disabled in Square. It must not
-- shorten already-paid coverage or pretend the provider stopped before its cycle end.
create or replace function public.apply_square_sync(p_event uuid,p_attempt integer,p_contract uuid,p_status text,p_end date,p_cancel date default null) returns void language plpgsql security definer set search_path='' as $$
declare b public.square_contracts;c public.student_contracts;today date;
begin
 select * into b from public.square_contracts where contract_id=p_contract;perform private.assert_square_claim(p_event,p_attempt,b.merchant_id);
 select * into c from public.student_contracts where id=p_contract for update;
 select (now() at time zone timezone)::date into today from public.locations where id=c.location_id;
 if p_status not in ('ACTIVE','CANCELED','DEACTIVATED','PAUSED','PENDING','COMPLETED','FAILED') then raise exception 'invalid_square_status';end if;
 if p_cancel is not null and c.cancellation_received_at is null then perform private.receive_cancellation(c.id,gen_random_uuid(),'external',p_cancel,'','provider');end if;
 update public.student_contracts set last_synced_at=now(),provider_status=p_status,provider_period_end=p_end,
 status=case when p_status in ('CANCELED','DEACTIVATED') then 'cancelled'
 when exists(select 1 from public.dues where contract_id=c.id and not voided and private.due_net(id)>=amount and (c.billing_kind='enrolment' or service_period_start<=today and service_period_end>today)) then 'active'
 when p_status='PENDING' then 'pending' else 'past_due' end,
 cancellation_sync_pending=case when cancellation_received_at is null then false else p_cancel is null and p_status not in ('CANCELED','DEACTIVATED') end where id=c.id;
 perform private.sync_student_incidents(c.student_id);
end $$;
revoke all on function public.mark_square_revoked(uuid,integer),public.square_maintenance() from public,anon,authenticated;
grant execute on function public.mark_square_revoked(uuid,integer),public.square_maintenance() to service_role;
