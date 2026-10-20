-- Run only in the approved gymindex-staging database, after AWS approval and pilot configuration.
-- Uses the existing staging cron credential. This script is not run by migrations.
begin;
do $$ begin
 if not exists(select 1 from vault.secrets where name='gymindex_mail_cron') then raise exception 'Existing staging cron credential required';end if;
 if not exists(select 1 from supabase_migrations.schema_migrations where version='202610200084') then raise exception 'Persistent analysis budget required';end if;
end $$;
create or replace function private.dispatch_recognition() returns bigint
language plpgsql security definer set search_path='' as $$
declare request_id bigint;
begin
 if not exists(select 1 from public.face_references f where
  (status='queued' and (private.recognition_analysis_available(location_id) or not private.face_reference_allowed(f)))
  or (status='indexing' and locked_at<=now()-interval '2 minutes')
  or (status='delete_pending' and (locked_at is null or locked_at<=now()-interval '15 minutes'))
  or (status='deleting' and locked_at<=now()-interval '2 minutes')
  or (status='ready' and not private.face_reference_allowed(f)))
 and not exists(select 1 from public.recognition_jobs where provider='rekognition'
  and private.recognition_analysis_available(location_id)
  and (status='queued' or (status='processing' and (locked_at is null or locked_at<=now()-interval '5 minutes'))))
 and exists(select 1 from public.operation_runs where task='recognition' and finished_at>now()-interval '15 minutes') then return null;end if;
 select net.http_post(url:='https://staging.gymindex.app/api/cron/recognition',
  headers:=jsonb_build_object('Content-Type','application/json','Authorization','Bearer '||(select decrypted_secret from vault.decrypted_secrets where name='gymindex_mail_cron')),
  body:='{}'::jsonb,timeout_milliseconds:=50000) into request_id;
 return request_id;
end $$;
revoke all on function private.dispatch_recognition() from public,anon,authenticated,service_role;
select cron.schedule('gymindex-recognition','* * * * *','select private.dispatch_recognition()');
select cron.schedule('gymindex-recognition-history-cleanup','51 3 * * *',$cleanup$
 delete from cron.job_run_details where jobid in(select jobid from cron.job where jobname in('gymindex-recognition','gymindex-recognition-history-cleanup')) and end_time<now()-interval '7 days';
$cleanup$);
commit;
