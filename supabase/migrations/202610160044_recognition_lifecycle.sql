-- Harden the existing queue without enabling a provider or changing attendance.
-- All three transitions share the same checks; processing is still unavailable.
create function private.recognition_job_error(p_job public.recognition_jobs) returns text
language plpgsql stable security definer set search_path='' as $$
begin
 if not private.actor_can_access(p_job.requested_by,p_job.organization_id,p_job.location_id,'attendance') then return 'access_denied';end if;
 if not exists(select 1 from public.recognition_settings where organization_id=p_job.organization_id
  and enabled and reviewed_at is not null and provider=p_job.provider) then return 'recognition_disabled';end if;
 if not exists(select 1 from public.stored_objects where id=p_job.object_id and organization_id=p_job.organization_id
  and location_id=p_job.location_id and session_id=p_job.session_id and purpose='class_photo' and status='ready' and expires_at>now()) then return 'invalid_file';end if;
 if not exists(select 1 from public.class_sessions where id=p_job.session_id and organization_id=p_job.organization_id
  and location_id=p_job.location_id and status<>'cancelled') then return 'invalid_session';end if;
 return null;
end $$;
revoke all on function private.recognition_job_error(public.recognition_jobs) from public,anon,authenticated,service_role;

create or replace function public.set_recognition_permission(p_student uuid,p_state text,p_evidence text) returns void
language plpgsql security definer set search_path='' as $$
declare student public.students;
begin
 select * into student from public.students where id=p_student;
 perform private.assert_access(student.organization_id,student.location_id,'students');
 -- Same organization lock as queue, result submission and human review, before row locks.
 perform pg_advisory_xact_lock(hashtextextended(student.organization_id::text,6));
 if p_state='granted' and not exists(select 1 from public.recognition_settings where organization_id=student.organization_id
  and enabled and reviewed_at is not null and provider<>'disabled') then raise exception 'recognition_disabled';end if;
 insert into public.recognition_permissions(organization_id,location_id,student_id,state,evidence_ref,updated_by)
 values(student.organization_id,student.location_id,p_student,p_state,p_evidence,auth.uid())
 on conflict(student_id) do update set state=excluded.state,evidence_ref=excluded.evidence_ref,updated_by=auth.uid(),updated_at=now();
 if p_state='revoked' then
  with cancelled as (
   update public.recognition_jobs set status='cancelled',finished_at=now(),locked_at=null,error_code='permission_revoked'
   where organization_id=student.organization_id and location_id=student.location_id and status in ('queued','processing','needs_review') returning id
  ) delete from public.recognition_candidates where job_id in(select id from cancelled);
  delete from public.recognition_candidates where student_id=p_student;
 end if;
 perform private.audit(student.organization_id,'recognition.permission_'||p_state,p_student::text);
end $$;

create or replace function public.claim_recognition(p_provider text) returns setof public.recognition_jobs
language plpgsql security definer set search_path='' as $$
begin
 if p_provider is null or p_provider not in ('fixture','rekognition') then raise exception 'invalid_provider';end if;
 with cancelled as (
  update public.recognition_jobs j set status='cancelled',finished_at=now(),locked_at=null,error_code=private.recognition_job_error(j)
  where provider=p_provider and status in ('queued','processing','needs_review') and private.recognition_job_error(j) is not null returning id
 ) delete from public.recognition_candidates where job_id in(select id from cancelled);
 update public.recognition_jobs set status='failed',finished_at=now(),locked_at=null,error_code='retry_exhausted'
 where provider=p_provider and attempts>=3 and (status='queued' or (status='processing' and (locked_at is null or locked_at<=now()-interval '5 minutes')));
 return query update public.recognition_jobs set status='processing',attempts=attempts+1,locked_at=now()
 where id=(select id from public.recognition_jobs where provider=p_provider and attempts<3 and
  (status='queued' or (status='processing' and (locked_at is null or locked_at<=now()-interval '5 minutes')))
  order by created_at,id for update skip locked limit 1) returning *;
end $$;

create or replace function public.finish_recognition(p_job uuid,p_attempt integer,p_candidates jsonb) returns void
language plpgsql security definer set search_path='' as $$
declare job public.recognition_jobs;c jsonb;student uuid;problem text;
begin
 select * into job from public.recognition_jobs where id=p_job;
 if job.id is null then raise exception 'stale_job';end if;
 perform pg_advisory_xact_lock(hashtextextended(job.organization_id::text,6));
 select * into job from public.recognition_jobs where id=p_job for update;
 if job.status<>'processing' or p_attempt is null or job.attempts<>p_attempt
  or job.locked_at is null or job.locked_at<=now()-interval '5 minutes' then raise exception 'stale_job';end if;
 problem=private.recognition_job_error(job);
 if problem is not null then raise exception '%',problem;end if;
 if jsonb_typeof(p_candidates) is distinct from 'array' then raise exception 'invalid_candidates';end if;
 if jsonb_array_length(p_candidates)>200 then raise exception 'invalid_candidates';end if;
 for c in select value from jsonb_array_elements(p_candidates) loop
  if jsonb_typeof(c) is distinct from 'object' or jsonb_typeof(c->'face_index') is distinct from 'number'
   or (c->>'face_index') !~ '^[0-9]{1,3}$' or (c->>'face_index')::integer>199 then raise exception 'invalid_candidates';end if;
  student=nullif(c->>'student_id','')::uuid;
  if student is not null and (not exists(select 1 from public.recognition_permissions p join public.students s on s.id=p.student_id
   where p.student_id=student and p.organization_id=job.organization_id and p.location_id=job.location_id and p.state='granted' and s.active)
   or exists(select 1 from public.recognition_candidates where job_id=p_job and student_id=student)) then raise exception 'invalid_candidate';end if;
  insert into public.recognition_candidates(job_id,organization_id,location_id,face_index,student_id,confidence)
   values(job.id,job.organization_id,job.location_id,(c->>'face_index')::integer,student,case when job.provider='fixture' then null else (c->>'confidence')::numeric end);
 end loop;
 update public.recognition_jobs set status='needs_review',locked_at=null where id=job.id;
end $$;

create or replace function public.review_recognition(p_job uuid,p_students uuid[]) returns void
language plpgsql security definer set search_path='' as $$
declare job public.recognition_jobs;student uuid;problem text;
begin
 select * into job from public.recognition_jobs where id=p_job;
 perform private.assert_access(job.organization_id,job.location_id,'attendance');
 perform pg_advisory_xact_lock(hashtextextended(job.organization_id::text,6));
 select * into job from public.recognition_jobs where id=p_job for update;
 if job.status='completed' then return;end if;
 if job.status<>'needs_review' then raise exception 'review_unavailable';end if;
 problem=private.recognition_job_error(job);
 if problem is not null then raise exception '%',problem;end if;
 if cardinality(p_students)>200 then raise exception 'invalid_candidates';end if;
 foreach student in array coalesce(p_students,'{}'::uuid[]) loop
  if not exists(select 1 from public.recognition_candidates c join public.recognition_permissions p on p.student_id=c.student_id
   join public.students s on s.id=c.student_id
   where c.job_id=p_job and c.student_id=student and p.state='granted' and p.organization_id=job.organization_id
   and p.location_id=job.location_id and s.organization_id=job.organization_id and s.location_id=job.location_id and s.active) then raise exception 'invalid_candidate';end if;
  perform public.record_attendance(job.session_id,student,true);
 end loop;
 update public.recognition_jobs set status='completed',finished_at=now() where id=p_job;
 perform private.audit(job.organization_id,'recognition.reviewed',p_job::text);
end $$;

-- Keep browser and worker privileges separate, including after replacement.
revoke all on function public.set_recognition_permission(uuid,text,text),public.review_recognition(uuid,uuid[]),public.claim_recognition(text),public.finish_recognition(uuid,integer,jsonb) from public,anon,authenticated;
grant execute on function public.set_recognition_permission(uuid,text,text),public.review_recognition(uuid,uuid[]) to authenticated;
grant execute on function public.claim_recognition(text),public.finish_recognition(uuid,integer,jsonb) to service_role;
