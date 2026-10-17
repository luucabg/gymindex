-- Reconcile a known operation without consuming another academy's queued work.
create function public.claim_provider_event_by_id(p_id uuid) returns setof public.provider_events language plpgsql security definer set search_path='' as $$
begin
 perform pg_advisory_xact_lock(927032);
 update public.provider_events set status='failed',locked_at=null,failure_count=failure_count+1 where id=p_id and status='processing' and locked_at<now()-interval '5 minutes';
 return query update public.provider_events set status='processing',attempts=attempts+1,locked_at=now(),last_claimed_at=now()
 where id=(select e.id from public.provider_events e where e.id=p_id and e.failure_count<5 and e.available_at<=now() and e.status in ('pending','failed')
 and not exists(select 1 from public.provider_events busy where busy.id<>e.id and busy.provider=e.provider and busy.account_id=e.account_id and busy.status='processing' and busy.locked_at>=now()-interval '5 minutes')
 for update skip locked limit 1) returning *;
end $$;
revoke all on function public.claim_provider_event_by_id(uuid) from public,anon,authenticated;
grant execute on function public.claim_provider_event_by_id(uuid) to service_role;
