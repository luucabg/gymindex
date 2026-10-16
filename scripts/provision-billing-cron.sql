-- Run explicitly against the selected gymindex project after publishing /api/cron/billing.
-- Reuses the existing cron credential. Does not create or rotate secrets.
begin;
do $$ begin
 if not exists(select 1 from vault.secrets where name='gymindex_mail_cron') then
  raise exception 'Existing gymindex cron credential required';
 end if;
 if not exists(select 1 from supabase_migrations.schema_migrations where version='202610160025') then
  raise exception 'Billing migrations through 202610160025 required';
 end if;
end $$;

create or replace function private.dispatch_due_billing() returns bigint
language plpgsql security definer set search_path='' as $$
declare request_id bigint;
begin
 if not exists(select 1 from public.organizations) then return null;end if;
 select net.http_post(
  url:='https://gymindex.app/api/cron/billing',
  headers:=jsonb_build_object('Content-Type','application/json','Authorization','Bearer '||
   (select decrypted_secret from vault.decrypted_secrets where name='gymindex_mail_cron')),
  body:='{}'::jsonb,timeout_milliseconds:=50000
 ) into request_id;
 return request_id;
end $$;
revoke all on function private.dispatch_due_billing() from public,anon,authenticated,service_role;

select cron.schedule('gymindex-billing-reconcile','2-59/5 * * * *','select private.dispatch_due_billing()');
select cron.schedule('gymindex-billing-history-cleanup','45 3 * * *',$cleanup$
 delete from cron.job_run_details
 where jobid in(select jobid from cron.job where jobname in('gymindex-billing-reconcile','gymindex-billing-history-cleanup'))
 and end_time<now()-interval '7 days';
$cleanup$);
commit;
