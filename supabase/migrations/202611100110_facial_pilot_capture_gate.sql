-- Approval and capture evidence belong to the restricted operator, never to
-- the academy UI. A normal class photo or profile image is not a pilot input.
create table private.facial_pilot_control (
 id boolean primary key default true check(id),
 enabled boolean not null default false
);
insert into private.facial_pilot_control default values;

create table private.facial_pilot_approvals (
 id uuid primary key default gen_random_uuid(),
 location_id uuid not null references public.locations(id) on delete cascade,
 privacy_review_ref text not null check(length(trim(privacy_review_ref)) between 3 and 160),
 technical_review_ref text not null check(length(trim(technical_review_ref)) between 3 and 160),
 capture_protocol_ref text not null check(length(trim(capture_protocol_ref)) between 3 and 160),
 approved_at timestamptz not null default now(),
 expires_at timestamptz not null check(expires_at>approved_at),
 revoked_at timestamptz
);

create table private.facial_capture_checks (
 object_id uuid primary key references public.stored_objects(id) on delete cascade,
 approval_id uuid not null references private.facial_pilot_approvals(id) on delete cascade,
 kind text not null check(kind in ('class','reference')),
 content_sha256 text not null check(content_sha256 ~ '^[0-9a-f]{64}$'),
 consent_ids uuid[] not null check(cardinality(consent_ids) between 1 and 20 and array_position(consent_ids,null) is null),
 checked_at timestamptz not null default now(),
 revoked_at timestamptz
);
create index facial_approvals_location on private.facial_pilot_approvals(location_id,expires_at);
revoke all on private.facial_pilot_control,private.facial_pilot_approvals,private.facial_capture_checks
 from public,anon,authenticated,service_role;

create function private.eligible_facial_student(p_consent uuid,p_org uuid,p_location uuid) returns uuid
language sql stable security definer set search_path='' as $$
 select s.id from public.biometric_consents c
 join public.students s on s.id=c.student_id
 join public.student_profiles sp on sp.student_id=s.id
 join public.locations l on l.id=s.location_id and l.organization_id=s.organization_id
 join public.biometric_policies p on p.id=c.policy_id
 where c.id=p_consent and c.organization_id=p_org and c.location_id=p_location
 and s.organization_id=p_org and s.location_id=p_location and s.active
 and p.organization_id=p_org and p.location_id=p_location and p.active and p.country_code is not null
 and c.signer_role='adult' and c.revoked_at is null
 and (c.expires_at is null or c.expires_at>now()) and (c.valid_until is null or c.valid_until>now())
 and sp.birth_date<=((now() at time zone l.timezone)::date-interval '18 years')::date
 and c.snapshot->>'student_birth_date'=sp.birth_date::text;
$$;

create function private.facial_capture_valid(p_object uuid,p_kind text,p_require_file boolean default true) returns boolean
language sql stable security definer set search_path='' as $$
 select exists(
  select 1 from private.facial_capture_checks c
  join public.stored_objects o on o.id=c.object_id
  join private.facial_pilot_approvals a on a.id=c.approval_id and a.location_id=o.location_id
  join public.recognition_locations l on l.location_id=o.location_id and l.organization_id=o.organization_id
  join public.recognition_settings rs on rs.organization_id=o.organization_id
  where o.id=p_object and o.purpose='face_reference' and c.kind=p_kind
   and c.revoked_at is null and a.revoked_at is null and a.approved_at<=c.checked_at and c.checked_at<=now() and a.expires_at>now()
   and l.enabled and l.reviewed_at is not null and rs.enabled and rs.reviewed_at is not null and rs.provider='rekognition'
   and (not p_require_file or (o.status='ready' and o.expires_at>now() and o.final_key like 'private/'||o.organization_id||'/%'))
   and (p_kind='class' and o.session_id is not null and o.student_id is null
    or p_kind='reference' and o.session_id is null and cardinality(c.consent_ids)=1
      and private.eligible_facial_student(c.consent_ids[1],o.organization_id,o.location_id)=o.student_id)
   and (select count(distinct private.eligible_facial_student(signed.id,o.organization_id,o.location_id))
        from public.biometric_consents signed where signed.id=any(c.consent_ids) and signed.signed_at<=c.checked_at)=cardinality(c.consent_ids)
 );
$$;

create function private.facial_capture_includes(p_object uuid,p_student uuid) returns boolean
language sql stable security definer set search_path='' as $$
 select exists(select 1 from private.facial_capture_checks c
 join public.stored_objects o on o.id=c.object_id
 cross join lateral unnest(c.consent_ids) ids(id)
 where o.id=p_object and private.eligible_facial_student(ids.id,o.organization_id,o.location_id)=p_student);
$$;

create function private.facial_pilot_open() returns boolean
language sql stable security definer set search_path='' as $$
 select coalesce((select enabled from private.facial_pilot_control where id),false);
$$;

create function public.approved_facial_captures(p_location uuid) returns table(object_id uuid,student_id uuid,session_id uuid)
language sql stable security definer set search_path='' as $$
 select o.id,o.student_id,o.session_id from public.stored_objects o
 join private.facial_capture_checks c on c.object_id=o.id
 where o.location_id=p_location and private.facial_pilot_open()
 and private.can_access(o.organization_id,o.location_id,case c.kind when 'reference' then 'students' else 'attendance' end)
 and (private.facial_capture_valid(o.id,c.kind) or (c.kind='reference' and exists(
  select 1 from public.face_references r where r.photo_id=o.id and r.status='ready' and private.face_reference_allowed(r)
 )));
$$;

create or replace function private.face_reference_allowed(r public.face_references) returns boolean
language sql stable security definer set search_path='' as $$
 select private.facial_capture_valid(r.photo_id,'reference',r.status<>'ready')
  and exists(select 1 from private.facial_capture_checks c
   where c.object_id=r.photo_id and c.consent_ids=array[r.consent_id])
  and private.eligible_facial_student(r.consent_id,r.organization_id,r.location_id)=r.student_id
  and exists(select 1 from public.recognition_permissions p where p.student_id=r.student_id and p.state='granted')
  and private.actor_can_access(r.requested_by,r.organization_id,r.location_id,'students');
$$;

create or replace function public.request_face_enrollment(p_student uuid) returns uuid
language plpgsql security definer set search_path='' as $$
declare student public.students; photo uuid; consent uuid; result uuid;
begin
 select * into student from public.students where id=p_student;
 perform private.assert_access(student.organization_id,student.location_id,'students');
 perform pg_advisory_xact_lock(hashtextextended(student.organization_id::text,6));
 if not private.facial_pilot_open() or not private.recognition_analysis_available(student.location_id)
  then raise exception 'recognition_disabled';end if;
 select o.id,c.consent_ids[1] into photo,consent from public.stored_objects o
 join private.facial_capture_checks c on c.object_id=o.id
 where o.student_id=student.id and o.organization_id=student.organization_id and o.location_id=student.location_id
 and private.facial_capture_valid(o.id,'reference')
 order by c.checked_at desc,o.id limit 1;
 if photo is null then raise exception 'approved_capture_required';end if;
 perform public.set_recognition_permission(student.id,'granted',consent::text);
 select id into result from public.face_references where student_id=student.id and photo_id=photo and consent_id=consent;
 if result is not null then return result;end if;
 insert into public.face_references(organization_id,location_id,student_id,photo_id,consent_id,requested_by)
 values(student.organization_id,student.location_id,student.id,photo,consent,auth.uid()) returning id into result;
 return result;
end $$;

create or replace function public.face_reference_input(p_id uuid,p_lease uuid) returns jsonb
language plpgsql security definer set search_path='' as $$
declare r public.face_references;
begin
 select * into r from public.face_references where id=p_id;
 if r.status is distinct from 'indexing' or r.lease is distinct from p_lease or r.locked_at<=now()-interval '2 minutes'
  or not private.facial_pilot_open() or not private.face_reference_allowed(r)
 then raise exception 'reference_unavailable';end if;
 return (select jsonb_build_object('key',o.final_key,'sha256',c.content_sha256)
  from public.stored_objects o join private.facial_capture_checks c on c.object_id=o.id where o.id=r.photo_id);
end $$;

create or replace function private.recognition_analysis_available(p_location uuid) returns boolean
language sql stable security definer set search_path='' as $$
 select private.facial_pilot_open() and exists(select 1 from public.recognition_locations l
 join public.recognition_settings s on s.organization_id=l.organization_id
 join private.facial_pilot_approvals a on a.location_id=l.location_id
 where l.location_id=p_location and l.enabled and l.reviewed_at is not null
 and s.enabled and s.provider='rekognition' and s.reviewed_at is not null
 and a.revoked_at is null and a.approved_at<=now() and a.expires_at>now()
 and l.analysis_remaining>0 and l.analysis_expires_at>now()
 and not exists(select 1 from public.face_references r where r.location_id=p_location
  and (r.status in ('delete_pending','deleting') or
       (r.status in ('indexing','ready') and not private.face_reference_allowed(r)))));
$$;

create or replace function public.queue_recognition(p_object uuid) returns uuid
language plpgsql security definer set search_path='' as $$
declare o public.stored_objects; setting public.recognition_settings; result uuid;
begin
 select * into o from public.stored_objects where id=p_object;
 perform private.assert_access(o.organization_id,o.location_id,'attendance');
 perform pg_advisory_xact_lock(hashtextextended(o.organization_id::text,6));
 select * into setting from public.recognition_settings where organization_id=o.organization_id;
 if setting.enabled is distinct from true or setting.reviewed_at is null or setting.provider='disabled' then raise exception 'recognition_disabled';end if;
 if not exists(select 1 from public.class_sessions s where s.id=o.session_id and s.organization_id=o.organization_id
   and s.location_id=o.location_id and s.status<>'cancelled') then raise exception 'invalid_session';end if;
 if setting.provider='rekognition' then
  if not private.recognition_analysis_available(o.location_id) then raise exception 'recognition_disabled';end if;
  if not private.facial_capture_valid(o.id,'class') then raise exception 'approved_capture_required';end if;
 elsif o.status<>'ready' or o.purpose<>'class_photo' or o.expires_at<=now() then raise exception 'invalid_file';end if;
 select id into result from public.recognition_jobs where object_id=p_object;
 if result is not null then return result;end if;
 if (select count(*) from public.recognition_jobs where organization_id=o.organization_id and created_at>now()-interval '1 day')>=100
  then raise exception 'recognition_quota';end if;
 insert into public.recognition_jobs(organization_id,location_id,session_id,object_id,requested_by,provider)
 values(o.organization_id,o.location_id,o.session_id,o.id,auth.uid(),setting.provider) returning id into result;
 perform private.audit(o.organization_id,'recognition.queued',result::text);
 return result;
end $$;

create or replace function private.recognition_job_error(p_job public.recognition_jobs) returns text
language plpgsql stable security definer set search_path='' as $$
begin
 if not private.actor_can_access(p_job.requested_by,p_job.organization_id,p_job.location_id,'attendance') then return 'access_denied';end if;
 if not exists(select 1 from public.recognition_settings where organization_id=p_job.organization_id
  and enabled and reviewed_at is not null and provider=p_job.provider) then return 'recognition_disabled';end if;
 if not exists(select 1 from public.stored_objects where id=p_job.object_id and organization_id=p_job.organization_id
  and location_id=p_job.location_id and session_id=p_job.session_id and status='ready' and expires_at>now()
  and purpose=case p_job.provider when 'rekognition' then 'face_reference' else 'class_photo' end) then return 'invalid_file';end if;
 if not exists(select 1 from public.class_sessions where id=p_job.session_id and organization_id=p_job.organization_id
  and location_id=p_job.location_id and status<>'cancelled') then return 'invalid_session';end if;
 if p_job.provider='rekognition' and (not private.facial_pilot_open() or p_job.group_consent_confirmed_at is null
  or not private.facial_capture_valid(p_job.object_id,'class')) then return 'recognition_disabled';end if;
 return null;
end $$;

create or replace function public.recognition_input(p_job uuid,p_attempt integer) returns jsonb
language plpgsql security definer set search_path='' as $$
declare j public.recognition_jobs; problem text;
begin
 select * into j from public.recognition_jobs where id=p_job;
 if j.provider is distinct from 'rekognition' or j.status is distinct from 'processing'
  or j.attempts is distinct from p_attempt or j.locked_at is null or j.locked_at<=now()-interval '5 minutes'
  then raise exception 'stale_job';end if;
 problem=private.recognition_job_error(j);if problem is not null then raise exception '%',problem;end if;
 return (select jsonb_build_object('key',o.final_key,'sha256',c.content_sha256,'expectedFaces',cardinality(c.consent_ids),
  'threshold',l.match_threshold,'references',coalesce((
   select jsonb_agg(jsonb_build_object('face',f.provider_face_id,'student',f.student_id,'collection',f.collection_id,'region',f.region))
   from public.face_references f where f.organization_id=j.organization_id and f.location_id=j.location_id
    and f.status='ready' and private.face_reference_allowed(f) and private.facial_capture_includes(j.object_id,f.student_id)
  ),'[]'::jsonb))
  from public.stored_objects o join private.facial_capture_checks c on c.object_id=o.id
  join public.recognition_locations l on l.location_id=o.location_id where o.id=j.object_id);
end $$;

create function public.facial_capture_roster(p_job uuid,p_search text default '') returns table(id uuid,name text,photo_id uuid,permitted boolean)
language plpgsql security definer set search_path='' as $$
declare j public.recognition_jobs;
begin
 select * into j from public.recognition_jobs where recognition_jobs.id=p_job;
 perform private.assert_access(j.organization_id,j.location_id,'attendance');
 if j.status<>'needs_review' or private.recognition_job_error(j) is not null then raise exception 'review_unavailable';end if;
 if j.provider='fixture' then return query select * from public.recognition_roster(j.location_id,p_search);return;end if;
 return query select s.id,s.name,null::uuid,true
 from private.facial_capture_checks c
 cross join lateral unnest(c.consent_ids) ids(consent_id)
 join public.students s on s.id=private.eligible_facial_student(ids.consent_id,j.organization_id,j.location_id)
 where c.object_id=j.object_id and s.name ilike '%'||replace(replace(left(coalesce(p_search,''),80),'%',''),'_','')||'%'
 order by s.name,s.id limit 20;
end $$;

create function private.read_facial_class_capture(p_object uuid) returns boolean
language sql stable security definer set search_path='' as $$
 select private.facial_pilot_open() and private.facial_capture_valid(p_object,'class')
 and exists(select 1 from public.stored_objects o where o.id=p_object and private.can_access(o.organization_id,o.location_id,'attendance'));
$$;
create policy require_approved_facial_file on public.stored_objects as restrictive for select to authenticated
 using(purpose<>'face_reference' or private.read_facial_class_capture(id));

create function private.read_facial_candidates(p_job uuid) returns boolean
language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.recognition_jobs j where j.id=p_job and private.can_access(j.organization_id,j.location_id,'attendance')
  and (j.provider='fixture' or (j.status='needs_review' and private.recognition_job_error(j) is null)));
$$;
create policy require_approved_facial_candidates on public.recognition_candidates as restrictive for select to authenticated
 using(private.read_facial_candidates(job_id));

create function private.check_facial_candidate_scope() returns trigger
language plpgsql security definer set search_path='' as $$
declare j public.recognition_jobs;
begin
 select * into j from public.recognition_jobs where id=new.job_id;
 if j.provider='rekognition' and (
  (new.student_id is not null and not private.facial_capture_includes(j.object_id,new.student_id))
  or (new.reviewed_student_id is not null and not private.facial_capture_includes(j.object_id,new.reviewed_student_id))
 ) then raise exception 'approved_participant_required';end if;
 return new;
end $$;
create trigger check_facial_candidate_scope before insert or update on public.recognition_candidates
 for each row execute function private.check_facial_candidate_scope();

create function private.expire_facial_reference_photo() returns trigger
language plpgsql security definer set search_path='' as $$
begin
 update public.stored_objects set expires_at=least(expires_at,now())
 where id=new.photo_id and purpose='face_reference';
 return null;
end $$;
create trigger expire_facial_reference_photo after update of status on public.face_references
 for each row when (new.status in ('ready','delete_pending','deleted') and new.status is distinct from old.status)
 execute function private.expire_facial_reference_photo();

create function public.expire_facial_capture_artifacts() returns void
language sql security definer set search_path='' as $$
 with cancelled as (
  update public.recognition_jobs j set status='cancelled',finished_at=now(),locked_at=null,error_code=private.recognition_job_error(j)
  where j.provider='rekognition' and j.status in ('queued','processing','needs_review')
   and private.recognition_job_error(j) is not null returning id
 ) delete from public.recognition_candidates where job_id in(select id from cancelled);
 update public.stored_objects o set expires_at=now()
 from private.facial_capture_checks c where c.object_id=o.id and o.purpose='face_reference'
 and o.expires_at>now() and (not private.facial_capture_valid(o.id,c.kind,false) or
 (c.kind='class' and not private.facial_pilot_open()) or
 (c.kind='class' and exists(select 1 from public.recognition_jobs j where j.object_id=o.id and j.status in ('completed','failed','cancelled'))));
$$;

alter table public.recognition_jobs
 add column reviewed_by uuid references auth.users(id) on delete set null,
 add column analysis_operations integer not null default 0,
 add column corrected_suggestions integer,
 add column unresolved_faces integer;

create function public.consume_facial_job_operation(p_job uuid,p_attempt integer) returns boolean
language plpgsql security definer set search_path='' as $$
declare j public.recognition_jobs;
begin
 select * into j from public.recognition_jobs where id=p_job for update;
 if j.provider is distinct from 'rekognition' or j.status is distinct from 'processing'
  or j.attempts is distinct from p_attempt or j.locked_at is null or j.locked_at<=now()-interval '5 minutes'
  or private.recognition_job_error(j) is not null then return false;end if;
 if not public.consume_recognition_operation(j.location_id) then return false;end if;
 update public.recognition_jobs set analysis_operations=analysis_operations+1 where id=p_job;
 return true;
end $$;

-- Legacy fixture reviews remain available for isolated tests. The real path
-- uses explicit per-face decisions and a lock shared with the manual register.
alter function public.review_recognition_faces(uuid,jsonb) rename to review_recognition_faces_v1;
alter function public.review_recognition_faces_v1(uuid,jsonb) set schema private;
revoke all on function private.review_recognition_faces_v1(uuid,jsonb) from public,anon,authenticated,service_role;

create function public.review_recognition_faces(p_job uuid,p_assignments jsonb) returns void
language plpgsql security definer set search_path='' as $$
declare j public.recognition_jobs; corrected integer; unresolved integer;
begin
 select * into j from public.recognition_jobs where id=p_job;
 perform private.assert_access(j.organization_id,j.location_id,'attendance');
 perform pg_advisory_xact_lock(hashtextextended(j.organization_id::text,6));
 select * into j from public.recognition_jobs where id=p_job for update;
 perform 1 from public.class_sessions where id=j.session_id for update;
 if j.status='needs_review' and jsonb_typeof(p_assignments)='array' and exists(
  select 1 from jsonb_array_elements(p_assignments) a
  join public.attendance_records r on r.session_id=j.session_id and r.student_id::text=a->>'student_id'
  where not r.present
 ) then raise exception 'attendance_changed';end if;
 perform private.review_recognition_faces_v1(p_job,p_assignments);
 if j.status='completed' then return;end if;
 select count(*) filter(where decision='assigned' and student_id is distinct from reviewed_student_id),
        count(*) filter(where decision='ignored')
 into corrected,unresolved from public.recognition_candidates where job_id=p_job;
 update public.recognition_jobs set reviewed_by=auth.uid(),corrected_suggestions=corrected,unresolved_faces=unresolved where id=p_job;
 update public.class_sessions set attendance_revision=attendance_revision+1,attendance_confirmation_key=null,
  attendance_confirmed_at=now(),attendance_confirmed_by=auth.uid(),attendance_method='photo',
  status='completed',schedule_exception=true,
  attendance_duration_seconds=least(7200,greatest(0,extract(epoch from now()-j.created_at)::integer))
 where id=j.session_id;
 if j.provider='rekognition' then
  delete from public.recognition_candidates where job_id=p_job;
  update public.stored_objects set expires_at=least(expires_at,now()) where id=j.object_id and purpose='face_reference';
 end if;
end $$;
revoke all on function public.review_recognition_faces(uuid,jsonb) from public,anon,authenticated,service_role;
grant execute on function public.review_recognition_faces(uuid,jsonb) to authenticated;

alter function public.review_recognition(uuid,uuid[]) rename to review_recognition_v1;
alter function public.review_recognition_v1(uuid,uuid[]) set schema private;
revoke all on function private.review_recognition_v1(uuid,uuid[]) from public,anon,authenticated,service_role;
create function public.review_recognition(p_job uuid,p_students uuid[]) returns void
language plpgsql security definer set search_path='' as $$
declare j public.recognition_jobs;
begin
 select * into j from public.recognition_jobs where id=p_job;
 perform private.assert_access(j.organization_id,j.location_id,'attendance');
 if j.provider is distinct from 'fixture' then raise exception 'review_every_face';end if;
 perform private.review_recognition_v1(p_job,p_students);
end $$;
revoke all on function public.review_recognition(uuid,uuid[]) from public,anon,authenticated,service_role;
grant execute on function public.review_recognition(uuid,uuid[]) to authenticated;

revoke all on function private.eligible_facial_student(uuid,uuid,uuid),private.facial_capture_valid(uuid,text,boolean),
 private.facial_capture_includes(uuid,uuid),private.facial_pilot_open(),private.check_facial_candidate_scope(),
 private.expire_facial_reference_photo(),public.approved_facial_captures(uuid),public.expire_facial_capture_artifacts(),
 public.consume_facial_job_operation(uuid,integer),public.facial_capture_roster(uuid,text),
 private.read_facial_class_capture(uuid),private.read_facial_candidates(uuid)
 from public,anon,authenticated,service_role;
grant execute on function public.approved_facial_captures(uuid),public.facial_capture_roster(uuid,text),
 private.read_facial_class_capture(uuid),private.read_facial_candidates(uuid) to authenticated;
grant execute on function public.expire_facial_capture_artifacts(),public.consume_facial_job_operation(uuid,integer) to service_role;
