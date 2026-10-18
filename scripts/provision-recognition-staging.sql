-- Run only in the approved gymindex-staging database, after AWS approval and pilot configuration.
-- Uses the existing staging cron credential. This script is not run by migrations.
begin;
do $$ begin
 if not exists(select 1 from vault.secrets where name='gymindex_mail_cron') then raise exception 'Existing staging cron credential required';end if;
 if not exists(select 1 from public.recognition_locations where enabled and reviewed_at is not null and match_threshold is not null) then raise exception 'Reviewed pilot location required';end if;
end $$;
create or replace function private.dispatch_recognition() returns bigint
language plpgsql security definer set search_path='' as $$
declare request_id bigint;
begin
 if not exists(select 1 from public.face_references f where status in ('queued','indexing','delete_pending','deleting') or (status='ready' and not private.face_reference_allowed(f)))
 and not exists(select 1 from public.recognition_jobs where provider='rekognition' and status in ('queued','processing')) then return null;end if;
 select net.http_post(url:='https://staging.gymindex.app/api/cron/recognition',
  headers:=jsonb_build_object('Content-Type','application/json','Authorization','Bearer '||(select decrypted_secret from vault.decrypted_secrets where name='gymindex_mail_cron')),
  body:='{}'::jsonb,timeout_milliseconds:=50000) into request_id;
 return request_id;
end $$;
revoke all on function private.dispatch_recognition() from public,anon,authenticated,service_role;
select cron.schedule('gymindex-recognition','* * * * *','select private.dispatch_recognition()');
commit;
