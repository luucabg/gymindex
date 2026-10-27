-- Preserve real failures and continuous billing checks without alerting on fresh work after idle.
create or replace function public.operation_health() returns jsonb language plpgsql stable security definer set search_path='' as $$
declare task_name text;last_run public.operation_runs;dispatch private.operation_dispatches;config private.operation_monitor_config;
 backlog jsonb;held bigint;pending bigint;failures bigint;oldest timestamptz;reasons text[];result jsonb='[]';
begin
 select * into config from private.operation_monitor_config where singleton;
 foreach task_name in array array['mail','billing','files','recognition'] loop
  select * into last_run from public.operation_runs where task=task_name;
  select * into dispatch from private.operation_dispatches where task=task_name;
  held=0;reasons=array[]::text[];
  if task_name='mail' then
   select count(*) filter(where available_at<>'infinity'),count(*) filter(where status='failed' and available_at<>'infinity'),
    min(created_at) filter(where available_at<>'infinity'),count(*) filter(where available_at='infinity')
   into pending,failures,oldest,held from public.email_outbox
   where status in('pending','processing','failed') and lower(recipient) not like '%.test'
    and (delivery_provider is null or delivery_provider='resend')
    and (config.environment is distinct from 'staging' or recipient=any(config.allowed_recipients));
   backlog=jsonb_build_object('pending',pending,'failed',failures,'oldest_at',oldest,'held',held);
  elsif task_name='billing' then
   select count(*) filter(where available_at<>'infinity'),count(*) filter(where status='failed' and available_at<>'infinity'),
    min(created_at) filter(where available_at<>'infinity'),count(*) filter(where available_at='infinity')
   into pending,failures,oldest,held from public.provider_events where status in('pending','processing','failed');
   backlog=jsonb_build_object('pending',pending,'failed',failures,'oldest_at',oldest,'held',held);
  else
   backlog=public.operation_backlog(task_name);pending=(backlog->>'pending')::bigint;failures=(backlog->>'failed')::bigint;oldest=(backlog->>'oldest_at')::timestamptz;
  end if;
  if last_run.error_code is not null or coalesce(last_run.failed,0)>0 then reasons=array_append(reasons,'worker_error');end if;
  if failures>0 then reasons=array_append(reasons,'failed_jobs');end if;
  if oldest<now()-(case when task_name='files' then interval '1 hour' else interval '15 minutes' end) then reasons=array_append(reasons,'overdue_jobs');end if;
  -- Conditional workers can be idle. Measure pending work age before flagging a missing heartbeat.
  if ((pending>0 and (oldest is null or oldest<now()-interval '20 minutes')) or (task_name='billing' and config.enabled and exists(select 1 from public.organizations)))
    and (last_run.finished_at is null or last_run.finished_at<now()-interval '20 minutes') then reasons=array_append(reasons,'heartbeat_missing');end if;
  if dispatch.error_code is not null or dispatch.status_code>=400 then reasons=array_append(reasons,'dispatch_failed');end if;
  result=result||jsonb_build_array(jsonb_build_object('task',task_name,'observed_at',now(),'finished_at',last_run.finished_at,
   'processed',last_run.processed,'failed',last_run.failed,'error_code',last_run.error_code,'backlog',backlog,
   'attention',cardinality(reasons)>0,'reasons',reasons,'dispatch_status',dispatch.status_code,
   'monitor_enabled',config.enabled,'monitor_checked_at',config.checked_at,
   'notice',(select jsonb_build_object('accepted_at',n.accepted_at,'delivery',n.delivery,'error_code',n.error_code) from private.operation_notices n where n.task=task_name order by n.created_at desc,n.id desc limit 1)));
 end loop;
 return result;
end $$;
revoke all on function public.operation_health() from public,anon,authenticated;
grant execute on function public.operation_health() to service_role;
