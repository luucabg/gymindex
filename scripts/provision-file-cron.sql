-- Explicit provisioning after deployment. Reuses the existing gymindex Vault secret.
begin;
do $$ begin
 if not exists(select 1 from vault.secrets where name='gymindex_mail_cron') then raise exception 'Existing cron credential required';end if;
 if not exists(select 1 from supabase_migrations.schema_migrations where version='202610180057') then raise exception 'File write-window migration required';end if;
end $$;
create or replace function private.dispatch_expired_files() returns bigint
language plpgsql security definer set search_path='' as $$
declare request_id bigint;
begin
 if not exists(select 1 from public.stored_objects where status<>'deleted' and expires_at<=now()-interval '1 minute' and created_at<=now()-interval '10 minutes' and (cleanup_retry_at is null or cleanup_retry_at<=now()) and (cleanup_locked_until is null or cleanup_locked_until<=now()))
 and not exists(select 1 from public.biometric_consents where expires_at<=now()) then return null;end if;
 select net.http_post(url:='https://gymindex.app/api/cron/files',
  headers:=jsonb_build_object('Content-Type','application/json','Authorization','Bearer '||(select decrypted_secret from vault.decrypted_secrets where name='gymindex_mail_cron')),
  body:='{}'::jsonb,timeout_milliseconds:=50000) into request_id;
 return request_id;
end $$;
revoke all on function private.dispatch_expired_files() from public,anon,authenticated,service_role;
select cron.schedule('gymindex-file-expiry','3-59/5 * * * *','select private.dispatch_expired_files()');
select cron.schedule('gymindex-file-history-cleanup','47 3 * * *',$cleanup$
 delete from cron.job_run_details where jobid in(select jobid from cron.job where jobname in('gymindex-file-expiry','gymindex-file-history-cleanup')) and end_time<now()-interval '7 days';
$cleanup$);
commit;
