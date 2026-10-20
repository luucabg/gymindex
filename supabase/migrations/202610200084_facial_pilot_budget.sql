-- Analysis stays closed by default. Explicit pilot allocations expire and cannot
-- be increased by an academy or the application service. Deletion needs no budget.
alter table public.recognition_locations
 add column analysis_remaining integer not null default 0 check(analysis_remaining between 0 and 10000),
 add column analysis_expires_at timestamptz;

create function private.recognition_analysis_available(p_location uuid) returns boolean
language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.recognition_locations l
 join public.recognition_settings s on s.organization_id=l.organization_id
 where l.location_id=p_location and l.enabled and l.reviewed_at is not null
 and s.enabled and s.provider='rekognition' and s.reviewed_at is not null
 and l.analysis_remaining>0 and l.analysis_expires_at>now());
$$;
revoke all on function private.recognition_analysis_available(uuid) from public,anon,authenticated,service_role;

create function public.consume_recognition_operation(p_location uuid) returns boolean
language plpgsql security definer set search_path='' as $$
begin
 update public.recognition_locations set analysis_remaining=analysis_remaining-1
 where location_id=p_location and analysis_remaining>0 and analysis_expires_at>clock_timestamp()
 and private.recognition_analysis_available(p_location);
 return found;
end $$;
revoke all on function public.consume_recognition_operation(uuid) from public,anon,authenticated;
grant execute on function public.consume_recognition_operation(uuid) to service_role;

-- Do not consume leases or attempts while a pilot is paused. Cleanup, including
-- lost indexing responses, remains eligible after budget or consent expiry.
do $migration$ declare definition text;begin
 select pg_get_functiondef('public.claim_face_reference(text,text)'::regprocedure) into definition;
 if position('where status=''queued'' or' in definition)=0 then raise exception 'reference_claim_definition_changed';end if;
 execute replace(definition,'where status=''queued'' or','where (status=''queued'' and private.recognition_analysis_available(location_id)) or');
 select pg_get_functiondef('public.claim_recognition(text)'::regprocedure) into definition;
 if position('provider=p_provider and attempts<3 and' in definition)=0 then raise exception 'recognition_claim_definition_changed';end if;
 execute replace(definition,'provider=p_provider and attempts<3 and',
  'provider=p_provider and (p_provider<>''rekognition'' or private.recognition_analysis_available(location_id)) and attempts<3 and');
end $migration$;

create or replace function public.fail_recognition(p_job uuid,p_attempt integer,p_code text) returns void
language plpgsql security definer set search_path='' as $$
begin
 if p_code not in ('analysis_paused','provider_unavailable','no_references','no_faces','too_many_faces','invalid_photo','access_changed') then p_code='provider_unavailable';end if;
 update public.recognition_jobs
 set status=case when p_code in ('analysis_paused','provider_unavailable') and attempts<3 then 'queued' else 'failed' end,
 error_code=p_code,locked_at=null,
 finished_at=case when p_code in ('analysis_paused','provider_unavailable') and attempts<3 then null else now() end
 where id=p_job and status='processing' and attempts=p_attempt;
end $$;
