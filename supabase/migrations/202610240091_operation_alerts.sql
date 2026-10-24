-- Aggregate operational alerts. Disabled until explicit, project-scoped setup.
create table private.operation_monitor_config (
 singleton boolean primary key default true check(singleton),enabled boolean not null default false,
 environment text check(environment in('production','staging')),origin text,
 recipient text,allowed_recipients text[],checked_at timestamptz,
 check(origin is null or origin in('https://gymindex.app','https://staging.gymindex.app')),
 check(not enabled or (recipient is not null and environment is not null and origin is not null)),
 check(environment is null or (environment='production' and origin='https://gymindex.app') or (environment='staging' and origin='https://staging.gymindex.app')),
 check(not enabled or (length(recipient)<=254 and recipient ~ '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$')),
 check(not enabled or environment<>'staging' or (coalesce(cardinality(allowed_recipients),0)>0 and recipient=any(allowed_recipients)))
);
insert into private.operation_monitor_config(singleton) values(true);
create table private.operation_dispatches (
 task text primary key check(task in('mail','billing','files','recognition')),
 request_id bigint,requested_at timestamptz,status_code integer,error_code text,job_name text,
 check(error_code is null or error_code ~ '^[a-z_]{1,80}$')
);
create table private.operation_alerts (
 task text primary key,episode uuid not null default gen_random_uuid(),open boolean not null default false,
 observed_at timestamptz not null default now(),snapshot jsonb not null default '{}'
);
create table private.operation_notices (
 id uuid primary key default gen_random_uuid(),episode uuid not null,task text not null,
 kind text not null check(kind in('opened','recovered')),snapshot jsonb not null,
 created_at timestamptz not null default now(),attempts integer not null default 0 check(attempts between 0 and 3),
 next_attempt_at timestamptz not null default now(),request_id bigint,last_attempt_at timestamptz,
 provider_id text,accepted_at timestamptz,delivery text,error_code text,
 unique(episode,kind),check(error_code is null or error_code ~ '^[a-z_]{1,80}$')
);
create index operation_notice_pending on private.operation_notices(next_attempt_at) where accepted_at is null and attempts<3;
create index operation_notice_recent on private.operation_notices(created_at);
create index operation_notice_task on private.operation_notices(task,created_at desc,id desc);
revoke all on private.operation_monitor_config,private.operation_dispatches,private.operation_alerts,private.operation_notices from public,anon,authenticated,service_role;
alter table private.operation_monitor_config enable row level security;
alter table private.operation_dispatches enable row level security;
alter table private.operation_alerts enable row level security;
alter table private.operation_notices enable row level security;

create function public.operation_health() returns jsonb language plpgsql stable security definer set search_path='' as $$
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
  if (pending>0 or (task_name='billing' and config.enabled and exists(select 1 from public.organizations)))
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

create or replace function public.platform_operations() returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
 if not private.is_platform() then raise exception 'access_denied';end if;
 return public.operation_health();
end $$;

create function private.sync_operation_alerts() returns integer language plpgsql security definer set search_path='' as $$
declare row jsonb;state private.operation_alerts;changed integer=0;new_episode uuid;
begin
 perform pg_advisory_xact_lock(927091);
 for row in select value from jsonb_array_elements(public.operation_health()) loop
  insert into private.operation_alerts(task) values(row->>'task') on conflict do nothing;
  select * into state from private.operation_alerts where task=row->>'task' for update;
  if (row->>'attention')::boolean and not state.open then
   new_episode=gen_random_uuid();
   update private.operation_alerts set open=true,episode=new_episode,observed_at=now(),snapshot=row where task=state.task;
   insert into private.operation_notices(episode,task,kind,snapshot) values(new_episode,state.task,'opened',row);changed=changed+1;
  elsif not (row->>'attention')::boolean and state.open then
   update private.operation_alerts set open=false,observed_at=now(),snapshot=row where task=state.task;
   insert into private.operation_notices(episode,task,kind,snapshot) values(state.episode,state.task,'recovered',row) on conflict do nothing;changed=changed+1;
  else update private.operation_alerts set observed_at=now(),snapshot=row where task=state.task;
  end if;
 end loop;
 return changed;
end $$;
revoke all on function private.sync_operation_alerts() from public,anon,authenticated,service_role;

create function private.operation_notice_message(p_id uuid) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare notice private.operation_notices;config private.operation_monitor_config;title text;label text;body text;
begin
 select * into notice from private.operation_notices where id=p_id;
 select * into config from private.operation_monitor_config where singleton;
 if notice.id is null then raise exception 'notice_not_found';end if;
 label=case notice.task when 'mail' then 'Correos' when 'billing' then 'Conciliación de cobros' when 'files' then 'Limpieza de archivos' else 'Procesamiento facial' end;
 title=case when notice.kind='opened' then 'Revisar: ' else 'Recuperado: ' end||label;
 body=title||E'\n\nEntorno: '||coalesce(config.environment,'sin configurar')||E'\nComprobado: '||
  to_char(notice.created_at at time zone 'UTC','YYYY-MM-DD HH24:MI:SS')||E' UTC\nPendientes: '||coalesce(notice.snapshot#>>'{backlog,pending}','0')||
  E'\nFallidos: '||coalesce(notice.snapshot#>>'{backlog,failed}','0');
 if notice.kind='opened' then body=body||E'\n\nRevisa el proceso y su cola antes de reintentar. No repitas cargos para resolver el aviso.';
 else body=body||E'\n\nLa comprobación actual ya no detecta la incidencia anterior.';end if;
 body=body||E'\n\nPanel de operación: '||coalesce(config.origin,'')||E'/es/platform\nIdentificador: '||notice.id::text;
 return jsonb_build_object('from','gymindex <no-reply@gymindex.app>','to',jsonb_build_array(config.recipient),
  'subject','[gymindex '||coalesce(config.environment,'sin configurar')||'] '||title,'text',body,
  'tags',jsonb_build_array(jsonb_build_object('name','gymindex_environment','value',config.environment)));
end $$;
revoke all on function private.operation_notice_message(uuid) from public,anon,authenticated,service_role;
