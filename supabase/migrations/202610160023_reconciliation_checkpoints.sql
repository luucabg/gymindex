alter table public.provider_events add column checkpoint jsonb not null default '{}'::jsonb;
alter table public.provider_events add column failure_count integer not null default 0;
update public.provider_events set failure_count=attempts where status='failed';
create or replace function public.claim_provider_event() returns setof public.provider_events language plpgsql security definer set search_path='' as $$
begin
 perform pg_advisory_xact_lock(927032);
 update public.provider_events set status='failed',locked_at=null,failure_count=failure_count+1 where status='processing' and locked_at<now()-interval '5 minutes';
 return query update public.provider_events set status='processing',attempts=attempts+1,locked_at=now()
 where id=(select e.id from public.provider_events e where e.failure_count<5 and e.available_at<=now() and e.status in ('pending','failed')
 and not exists(select 1 from public.provider_events busy where busy.id<>e.id and busy.account_id=e.account_id and busy.status='processing' and busy.locked_at>=now()-interval '5 minutes')
 order by e.created_at for update skip locked limit 1) returning *;
end $$;
create or replace function public.finish_provider_event(p_id uuid,p_attempt integer,p_error text default null) returns void language plpgsql security definer set search_path='' as $$
begin
 update public.provider_events set status=case when p_error is null then 'completed' else 'failed' end,error_code=p_error,locked_at=null,
 failure_count=failure_count+case when p_error is null then 0 else 1 end,available_at=now()+interval '5 minutes'
 where id=p_id and status='processing' and attempts=p_attempt and locked_at>now()-interval '5 minutes';
 if not found then raise exception 'stale_job';end if;
end $$;
create function public.checkpoint_provider_event(p_id uuid,p_attempt integer,p_invoices text[],p_yield boolean default false) returns void language plpgsql security definer set search_path='' as $$
begin
 if cardinality(p_invoices)>200 then raise exception 'invalid_checkpoint';end if;
 update public.provider_events set checkpoint=jsonb_build_object('invoices',p_invoices),status=case when p_yield then 'pending' else status end,
 locked_at=case when p_yield then null else locked_at end,available_at=case when p_yield then now()+interval '5 seconds' else available_at end
 where id=p_id and status='processing' and attempts=p_attempt and locked_at>now()-interval '5 minutes';
 if not found then raise exception 'stale_job';end if;
end $$;
revoke all on function public.checkpoint_provider_event(uuid,integer,text[],boolean) from public,anon,authenticated;
grant execute on function public.checkpoint_provider_event(uuid,integer,text[],boolean) to service_role;
