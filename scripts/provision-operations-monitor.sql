-- Explicit setup only. The private configuration and existing scoped Resend key
-- must be installed separately for the verified project. No key is generated.
begin;
do $$begin
 if not exists(select 1 from private.operation_monitor_config where environment is not null and recipient is not null) then raise exception 'operation_monitor_configuration_required';end if;
 if not exists(select 1 from vault.secrets where name='gymindex_operations_resend') then raise exception 'existing_resend_credential_required';end if;
end$$;

create or replace function private.dispatch_monitored_operation(p_task text) returns bigint language plpgsql security definer set search_path='' as $$
declare request bigint;handler text;
begin
 handler=case p_task when 'mail' then 'dispatch_due_mail' when 'billing' then 'dispatch_due_billing' when 'files' then 'dispatch_expired_files' when 'recognition' then 'dispatch_recognition' end;
 if handler is null then raise exception 'invalid_task';end if;
 if to_regprocedure('private.'||handler||'()') is null then return null;end if;
 execute 'select private.'||handler||'()' into request;
 if request is not null then
  insert into private.operation_dispatches(task,request_id,requested_at) values(p_task,request,now())
  on conflict(task) do update set request_id=excluded.request_id,requested_at=excluded.requested_at,status_code=null,error_code=null;
 end if;
 return request;
end$$;
revoke all on function private.dispatch_monitored_operation(text) from public,anon,authenticated,service_role;

create or replace function private.check_operations() returns void language plpgsql security definer set search_path='' as $$
declare config private.operation_monitor_config;dispatch private.operation_dispatches;notice private.operation_notices;
 response record;data jsonb;request bigint;key text;delivery_status text;
begin
 perform pg_advisory_xact_lock(927091);
 select * into config from private.operation_monitor_config where singleton;
 if not config.enabled then return;end if;
 update private.operation_monitor_config set checked_at=now() where singleton;
 for dispatch in select * from private.operation_dispatches loop
  if dispatch.job_name is not null and not exists(select 1 from cron.job where jobname=dispatch.job_name and active) then
   update private.operation_dispatches set error_code='scheduler_inactive' where task=dispatch.task;continue;
  elsif dispatch.error_code='scheduler_inactive' then update private.operation_dispatches set error_code=null where task=dispatch.task;end if;
  if dispatch.request_id is not null then
   select * into response from net._http_response where id=dispatch.request_id;
   if found then update private.operation_dispatches set status_code=response.status_code,
    error_code=case when response.timed_out then 'dispatch_timeout' when response.error_msg is not null then 'dispatch_network_error' else null end where task=dispatch.task;
   -- pg_net expires responses after its TTL. Preserve a result already collected.
   elsif dispatch.status_code is not null then
    if dispatch.error_code='dispatch_unconfirmed' then update private.operation_dispatches set error_code=null where task=dispatch.task;end if;
   elsif coalesce(dispatch.error_code,'') not in('dispatch_timeout','dispatch_network_error') and dispatch.requested_at<now()-interval '2 minutes' then
    update private.operation_dispatches set error_code='dispatch_unconfirmed' where task=dispatch.task;
   end if;
  end if;
 end loop;
 perform private.sync_operation_alerts();
 for notice in select * from private.operation_notices where request_id is not null and accepted_at is null and created_at>now()-interval '24 hours' loop
  select * into response from net._http_response where id=notice.request_id;
  if found then
   if response.status_code between 200 and 299 then
    begin data=response.content::jsonb;exception when others then data='{}';end;
    if coalesce(data->>'id','') ~ '^[a-f0-9-]{36}$' then
     update private.operation_notices set provider_id=data->>'id',accepted_at=now(),error_code=null where id=notice.id;
    else update private.operation_notices set attempts=3,error_code='alert_response_invalid' where id=notice.id;end if;
   else
    update private.operation_notices set request_id=null,next_attempt_at=now()+make_interval(secs=>60*notice.attempts),
     attempts=case when response.status_code in(400,401,403,422) then 3 else attempts end,error_code='alert_delivery_failed' where id=notice.id;
   end if;
  elsif notice.last_attempt_at<now()-interval '2 minutes' then
   update private.operation_notices set request_id=null,next_attempt_at=now()+interval '1 minute',error_code='alert_delivery_unconfirmed' where id=notice.id;
  end if;
 end loop;
 for notice in select * from private.operation_notices where provider_id is not null and created_at>now()-interval '7 days' loop
  select status into delivery_status from public.email_delivery_events where provider_id=notice.provider_id order by occurred_at desc,id desc limit 1;
  if found then update private.operation_notices set delivery=delivery_status where id=notice.id;end if;
 end loop;
 select decrypted_secret into key from vault.decrypted_secrets where name='gymindex_operations_resend';
 if key is null then
  update private.operation_notices set error_code='alert_configuration_missing' where accepted_at is null;return;
 end if;
 -- A lost acknowledgement must not be retried after the provider's 24h
 -- idempotency window. Three attempts and a 22h margin bound automatic retries.
 update private.operation_notices set attempts=3,error_code='alert_delivery_uncertain'
 where accepted_at is null and attempts>0 and created_at<now()-interval '22 hours';
 for notice in select * from private.operation_notices where accepted_at is null and request_id is null and attempts<3 and next_attempt_at<=now() order by created_at,id limit 2 for update skip locked loop
  select net.http_post(url:='https://api.resend.com/emails',
   headers:=jsonb_build_object('Content-Type','application/json','Authorization','Bearer '||key,'Idempotency-Key','gymindex/operations/'||notice.id),
   body:=private.operation_notice_message(notice.id),timeout_milliseconds:=12000) into request;
  update private.operation_notices set attempts=attempts+1,last_attempt_at=now(),request_id=request,error_code=null where id=notice.id;
 end loop;
end$$;
revoke all on function private.check_operations() from public,anon,authenticated,service_role;

-- Preserve every existing schedule and active flag; only wrap known dispatchers.
do $$declare job record;task_name text;expected text;begin
 for job in select * from cron.job where jobname in('gymindex-mail-retry','gymindex-billing-reconcile','gymindex-file-expiry','gymindex-recognition') loop
  task_name=case job.jobname when 'gymindex-mail-retry' then 'mail' when 'gymindex-billing-reconcile' then 'billing' when 'gymindex-file-expiry' then 'files' else 'recognition' end;
  expected='select private.dispatch_monitored_operation('||quote_literal(task_name)||');';
  if job.command<>expected then
   if job.command !~ '^select private[.]dispatch_[a-z_]+[(][)];?$' then raise exception 'unexpected_existing_dispatcher';end if;
   perform cron.alter_job(job.jobid,command=>expected);
  end if;
  insert into private.operation_dispatches(task,job_name) values(task_name,job.jobname) on conflict(task) do update set job_name=excluded.job_name;
 end loop;
end$$;
select cron.schedule('gymindex-operation-monitor','* * * * *','select private.check_operations();');
commit;
