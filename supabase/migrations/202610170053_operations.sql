-- Maintenance leases are separate from upload processing. Expired objects stay
-- unreadable throughout retries; metadata is marked deleted only after storage.
alter table public.stored_objects add column cleanup_attempts integer not null default 0,
 add column cleanup_retry_at timestamptz,add column cleanup_lease uuid,
 add column cleanup_locked_until timestamptz,add column cleanup_error text;
create index objects_expired_cleanup on public.stored_objects(expires_at,id) where status<>'deleted';
create function public.claim_expired_files(p_limit integer default 10)
returns table(id uuid,staging_key text,final_key text,lease uuid) language sql security definer set search_path='' as $$
 with batch as (select o.id from public.stored_objects o where o.status<>'deleted' and o.expires_at<=now()
  and (o.cleanup_retry_at is null or o.cleanup_retry_at<=now()) and (o.cleanup_locked_until is null or o.cleanup_locked_until<=now())
  order by o.expires_at,o.id for update skip locked limit greatest(1,least(coalesce(p_limit,10),50)))
 update public.stored_objects o set cleanup_attempts=cleanup_attempts+1,cleanup_lease=gen_random_uuid(),cleanup_locked_until=now()+interval '2 minutes'
 from batch b where o.id=b.id returning o.id,o.staging_key,o.final_key,o.cleanup_lease;
$$;
create function public.finish_expired_file(p_id uuid,p_lease uuid,p_removed boolean) returns boolean
language plpgsql security definer set search_path='' as $$
begin
 update public.stored_objects set status=case when p_removed then 'deleted' else status end,
 cleanup_error=case when p_removed then null else 'storage_delete_failed' end,
 cleanup_retry_at=case when p_removed then null else now()+make_interval(secs=>least(3600,30*power(2,least(cleanup_attempts,7)))::integer) end,
 cleanup_lease=null,cleanup_locked_until=null
 where id=p_id and cleanup_lease=p_lease and cleanup_locked_until>now() and expires_at<=now() and status<>'deleted';
 return found;
end $$;
create table public.operation_runs (
 task text primary key check(task in ('files','mail','billing')),
 finished_at timestamptz not null,processed integer not null,failed integer not null,error_code text,
 check(processed>=0 and failed>=0)
);
alter table public.operation_runs enable row level security;
revoke all on public.operation_runs from public,anon,authenticated;
create function public.record_operation(p_task text,p_processed integer,p_failed integer,p_error text default null) returns void
language plpgsql security definer set search_path='' as $$
begin
 if p_error is not null and p_error !~ '^[a-z_]{1,80}$' then raise exception 'invalid_error_code';end if;
 insert into public.operation_runs values(p_task,clock_timestamp(),p_processed,p_failed,p_error)
 on conflict(task) do update set finished_at=excluded.finished_at,processed=excluded.processed,failed=excluded.failed,error_code=excluded.error_code;
end $$;
create function public.operation_backlog(p_task text) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare result jsonb;
begin
 if p_task='files' then
 select jsonb_build_object('pending',count(*),'failed',count(*) filter(where cleanup_error is not null),'oldest_at',min(expires_at)) into result from public.stored_objects where status<>'deleted' and expires_at<=now();
 elsif p_task='mail' then
 select jsonb_build_object('pending',count(*),'failed',count(*) filter(where status='failed'),'oldest_at',min(created_at)) into result from public.email_outbox where status in ('pending','processing','failed');
 elsif p_task='billing' then
 select jsonb_build_object('pending',count(*),'failed',count(*) filter(where status='failed'),'oldest_at',min(created_at)) into result from public.provider_events where status in ('pending','processing','failed');
 else raise exception 'invalid_task';end if;
 return result;
end $$;
create function public.platform_operations() returns jsonb language plpgsql stable security definer set search_path='' as $$
declare result jsonb;
begin
 if not private.is_platform() then raise exception 'access_denied';end if;
 select jsonb_agg(jsonb_build_object('task',t.task,'observed_at',now(),'finished_at',r.finished_at,'processed',r.processed,'failed',r.failed,'error_code',r.error_code,'backlog',public.operation_backlog(t.task))) into result
 from (values('files'),('mail'),('billing')) t(task) left join public.operation_runs r on r.task=t.task;
 return result;
end $$;
revoke all on function public.claim_expired_files(integer),public.finish_expired_file(uuid,uuid,boolean),public.record_operation(text,integer,integer,text),public.operation_backlog(text),public.platform_operations() from public,anon,authenticated;
grant execute on function public.claim_expired_files(integer),public.finish_expired_file(uuid,uuid,boolean),public.record_operation(text,integer,integer,text),public.operation_backlog(text) to service_role;
grant execute on function public.platform_operations() to authenticated;
