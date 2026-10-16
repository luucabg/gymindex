-- Real biometric processing remains disabled. Fixtures exercise the queue and review only.
create table public.recognition_permissions (
 organization_id uuid not null,location_id uuid not null,student_id uuid primary key,
 state text not null check(state in ('granted','revoked')),evidence_ref text not null check(length(evidence_ref) between 3 and 200),
 updated_at timestamptz not null default now(),updated_by uuid not null references auth.users(id),
 foreign key(organization_id,location_id,student_id) references public.students(organization_id,location_id,id)
);
create table public.recognition_jobs (
 id uuid primary key default gen_random_uuid(),organization_id uuid not null,location_id uuid not null,session_id uuid not null,object_id uuid not null unique,
 requested_by uuid not null references auth.users(id),provider text not null check(provider in ('fixture','rekognition')),
 status text not null default 'queued' check(status in ('queued','processing','needs_review','completed','failed','cancelled')),
 attempts integer not null default 0,locked_at timestamptz,created_at timestamptz not null default now(),finished_at timestamptz,error_code text,
 unique(organization_id,id),foreign key(organization_id,location_id,session_id) references public.class_sessions(organization_id,location_id,id),
 foreign key(organization_id,object_id) references public.stored_objects(organization_id,id)
);
create table public.recognition_candidates (
 job_id uuid not null references public.recognition_jobs(id),organization_id uuid not null,location_id uuid not null,
 face_index integer not null check(face_index between 0 and 199),student_id uuid,confidence numeric check(confidence between 0 and 100),
 primary key(job_id,face_index),foreign key(organization_id,location_id,student_id) references public.students(organization_id,location_id,id)
);
create index recognition_jobs_pending_idx on public.recognition_jobs(status,created_at);
create index recognition_jobs_scope_idx on public.recognition_jobs(organization_id,location_id,session_id);
alter table public.recognition_permissions enable row level security;
alter table public.recognition_jobs enable row level security;
alter table public.recognition_candidates enable row level security;
create policy recognition_permissions_read on public.recognition_permissions for select to authenticated using(private.can_access(organization_id,location_id,'students'));
create policy recognition_jobs_read on public.recognition_jobs for select to authenticated using(private.can_access(organization_id,location_id,'attendance'));
create policy recognition_candidates_read on public.recognition_candidates for select to authenticated using(private.can_access(organization_id,location_id,'attendance'));
grant select on public.recognition_permissions,public.recognition_jobs,public.recognition_candidates to authenticated;

create function public.set_recognition_permission(p_student uuid,p_state text,p_evidence text) returns void
language plpgsql security definer set search_path = '' as $$
declare student public.students;
begin
 select * into student from public.students where id=p_student;
 perform private.assert_access(student.organization_id,student.location_id,'students');
 if p_state='granted' and not exists(select 1 from public.recognition_settings where organization_id=student.organization_id and enabled and reviewed_at is not null) then raise exception 'recognition_disabled';end if;
 insert into public.recognition_permissions(organization_id,location_id,student_id,state,evidence_ref,updated_by)
 values(student.organization_id,student.location_id,p_student,p_state,p_evidence,auth.uid())
 on conflict(student_id) do update set state=excluded.state,evidence_ref=excluded.evidence_ref,updated_by=auth.uid(),updated_at=now();
 if p_state='revoked' then
  -- Cancel pending work for this location. Retrying requires a new authorized submission.
  update public.recognition_jobs set status='cancelled',finished_at=now(),error_code='permission_revoked'
   where organization_id=student.organization_id and location_id=student.location_id and status in ('queued','processing','needs_review');
  delete from public.recognition_candidates where student_id=p_student;
 end if;
 perform private.audit(student.organization_id,'recognition.permission_'||p_state,p_student::text);
end $$;
create function public.queue_recognition(p_object uuid) returns uuid
language plpgsql security definer set search_path = '' as $$
declare object public.stored_objects;settings public.recognition_settings;result uuid;
begin
 select * into object from public.stored_objects where id=p_object;
 perform private.assert_access(object.organization_id,object.location_id,'attendance');
 select * into settings from public.recognition_settings where organization_id=object.organization_id;
 if settings.enabled is distinct from true or settings.reviewed_at is null or settings.provider='disabled' then raise exception 'recognition_disabled';end if;
 if object.status<>'ready' or object.purpose<>'class_photo' or object.expires_at<=now() then raise exception 'invalid_file';end if;
 if exists(select 1 from public.class_sessions where id=object.session_id and status='cancelled') then raise exception 'invalid_session';end if;
 perform pg_advisory_xact_lock(hashtextextended(object.organization_id::text,6));
 select id into result from public.recognition_jobs where object_id=p_object;
 if result is not null then return result;end if;
 if (select count(*) from public.recognition_jobs where organization_id=object.organization_id and created_at>now()-interval '1 day')>=100 then raise exception 'recognition_quota';end if;
 insert into public.recognition_jobs(organization_id,location_id,session_id,object_id,requested_by,provider)
 values(object.organization_id,object.location_id,object.session_id,p_object,auth.uid(),settings.provider) returning id into result;
 perform private.audit(object.organization_id,'recognition.queued',result::text);return result;
end $$;
create function public.claim_recognition(p_provider text) returns setof public.recognition_jobs
language plpgsql security definer set search_path = '' as $$
begin
 update public.recognition_jobs j set status='cancelled',finished_at=now(),error_code='access_changed'
 where status in ('queued','processing') and (not private.actor_can_access(requested_by,organization_id,location_id,'attendance')
 or not exists(select 1 from public.recognition_settings s where s.organization_id=j.organization_id and s.enabled and s.provider=j.provider)
 or not exists(select 1 from public.stored_objects o where o.id=j.object_id and o.status='ready' and o.expires_at>now()));
 return query update public.recognition_jobs set status='processing',attempts=attempts+1,locked_at=now()
 where id=(select id from public.recognition_jobs where provider=p_provider and attempts<3 and
 (status='queued' or (status='processing' and locked_at<now()-interval '5 minutes')) order by created_at for update skip locked limit 1) returning *;
end $$;
create function public.finish_recognition(p_job uuid,p_attempt integer,p_candidates jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare job public.recognition_jobs;c jsonb;student uuid;
begin
 select * into job from public.recognition_jobs where id=p_job for update;
 if job.status<>'processing' or job.attempts<>p_attempt then raise exception 'stale_job';end if;
 if not private.actor_can_access(job.requested_by,job.organization_id,job.location_id,'attendance') then raise exception 'access_denied';end if;
 if not exists(select 1 from public.recognition_settings where organization_id=job.organization_id and enabled and provider=job.provider) then raise exception 'recognition_disabled';end if;
 if jsonb_typeof(p_candidates)<>'array' or jsonb_array_length(p_candidates)>200 then raise exception 'invalid_candidates';end if;
 for c in select value from jsonb_array_elements(p_candidates) loop
  student=nullif(c->>'student_id','')::uuid;
  if student is not null and not exists(select 1 from public.recognition_permissions p join public.students s on s.id=p.student_id
   where p.student_id=student and p.organization_id=job.organization_id and p.location_id=job.location_id and p.state='granted' and s.active) then raise exception 'invalid_candidate';end if;
  insert into public.recognition_candidates(job_id,organization_id,location_id,face_index,student_id,confidence)
   values(job.id,job.organization_id,job.location_id,(c->>'face_index')::integer,student,case when job.provider='fixture' then null else (c->>'confidence')::numeric end);
 end loop;
 update public.recognition_jobs set status='needs_review',locked_at=null where id=job.id;
end $$;
create function public.review_recognition(p_job uuid,p_students uuid[]) returns void
language plpgsql security definer set search_path = '' as $$
declare job public.recognition_jobs;student uuid;
begin
 select * into job from public.recognition_jobs where id=p_job for update;
 perform private.assert_access(job.organization_id,job.location_id,'attendance');
 if job.status='completed' then return;end if;
 if job.status<>'needs_review' then raise exception 'review_unavailable';end if;
 if not exists(select 1 from public.recognition_settings where organization_id=job.organization_id and enabled) then raise exception 'recognition_disabled';end if;
 foreach student in array coalesce(p_students,'{}'::uuid[]) loop
  if not exists(select 1 from public.recognition_candidates c join public.recognition_permissions p on p.student_id=c.student_id
   where c.job_id=p_job and c.student_id=student and p.state='granted') then raise exception 'invalid_candidate';end if;
  perform public.record_attendance(job.session_id,student,true);
 end loop;
 update public.recognition_jobs set status='completed',finished_at=now() where id=p_job;
 perform private.audit(job.organization_id,'recognition.reviewed',p_job::text);
end $$;
revoke all on function public.set_recognition_permission(uuid,text,text),public.queue_recognition(uuid),public.review_recognition(uuid,uuid[]),public.claim_recognition(text),public.finish_recognition(uuid,integer,jsonb) from public,anon,authenticated;
grant execute on function public.set_recognition_permission(uuid,text,text),public.queue_recognition(uuid),public.review_recognition(uuid,uuid[]) to authenticated;
grant execute on function public.claim_recognition(text),public.finish_recognition(uuid,integer,jsonb) to service_role;
