-- No site is enabled by this migration. Pilot approval is location-specific.
create table public.recognition_locations (
 location_id uuid primary key,organization_id uuid not null,enabled boolean not null default false,
 match_threshold numeric check(match_threshold between 0 and 100),reviewed_at timestamptz,
 foreign key(organization_id,location_id) references public.locations(organization_id,id) on delete cascade,
 check(not enabled or (match_threshold is not null and reviewed_at is not null))
);
alter table public.recognition_locations enable row level security;
create policy recognition_locations_read on public.recognition_locations for select to authenticated using(private.can_access(organization_id,location_id,'read'));
grant select on public.recognition_locations to authenticated;
create table public.face_references (
 id uuid primary key default gen_random_uuid(),organization_id uuid not null,location_id uuid not null,student_id uuid not null,
 photo_id uuid not null,consent_id uuid references public.biometric_consents(id) on delete set null,
 status text not null default 'queued' check(status in ('queued','indexing','ready','delete_pending','deleting','deleted')),
 collection_id text,region text,provider_face_id text,model_version text,
 requested_by uuid not null references auth.users(id),created_at timestamptz not null default now(),finished_at timestamptz,
 lease uuid,locked_at timestamptz,attempts integer not null default 0,error_code text,
 foreign key(organization_id,location_id,student_id) references public.students(organization_id,location_id,id),
 foreign key(organization_id,photo_id) references public.stored_objects(organization_id,id),
 unique(student_id,photo_id,consent_id)
);
create index face_references_pending on public.face_references(status,created_at);
alter table public.face_references enable row level security;
create policy face_references_read on public.face_references for select to authenticated using(private.can_access(organization_id,location_id,'attendance'));
grant select(id,organization_id,location_id,student_id,photo_id,consent_id,status,created_at,finished_at,error_code) on public.face_references to authenticated;

create function private.face_reference_allowed(r public.face_references) returns boolean
language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.students s join public.stored_objects o on o.id=s.photo_id
 join public.biometric_consents c on c.id=r.consent_id join public.biometric_policies p on p.id=c.policy_id
 join public.recognition_permissions rp on rp.student_id=s.id
 join public.recognition_settings rs on rs.organization_id=s.organization_id
 join public.recognition_locations rl on rl.location_id=s.location_id
 where s.id=r.student_id and s.organization_id=r.organization_id and s.location_id=r.location_id and s.active
 and o.id=r.photo_id and o.student_id=s.id and o.status='ready' and o.expires_at>now()
 and c.student_id=s.id and c.revoked_at is null and c.expires_at>now() and p.active and p.country_code is not null and rp.state='granted'
 and rs.enabled and rs.provider='rekognition' and rs.reviewed_at is not null and rl.enabled and rl.reviewed_at is not null
 and private.actor_can_access(r.requested_by,r.organization_id,r.location_id,'students'));
$$;
create function public.request_face_enrollment(p_student uuid) returns uuid
language plpgsql security definer set search_path='' as $$
declare s public.students;c uuid;r uuid;
begin
 select * into s from public.students where id=p_student;
 perform private.assert_access(s.organization_id,s.location_id,'students');
 perform pg_advisory_xact_lock(hashtextextended(s.organization_id::text,6));
 if not s.active or not exists(select 1 from public.recognition_locations where location_id=s.location_id and enabled and reviewed_at is not null) then raise exception 'recognition_disabled';end if;
 select bc.id into c from public.biometric_consents bc join public.biometric_policies bp on bp.id=bc.policy_id where bc.student_id=s.id and bc.revoked_at is null and bc.expires_at>now() and bp.active;
 if c is null then raise exception 'signed_consent_required';end if;
 if not exists(select 1 from public.stored_objects where id=s.photo_id and student_id=s.id and purpose='student_photo' and status='ready' and expires_at>now()) then raise exception 'student_photo_required';end if;
 perform public.set_recognition_permission(s.id,'granted',c::text);
 select id into r from public.face_references where student_id=s.id and photo_id=s.photo_id and consent_id=c;
 if r is not null then
  update public.face_references set status='queued',lease=null,locked_at=null,finished_at=null,error_code=null,requested_by=auth.uid() where id=r and status='deleted' and error_code is not null;
  return r;end if;
 insert into public.face_references(organization_id,location_id,student_id,photo_id,consent_id,requested_by) values(s.organization_id,s.location_id,s.id,s.photo_id,c,auth.uid()) returning id into r;
 perform private.audit(s.organization_id,'recognition.enrollment_requested',r::text);return r;
end $$;

-- A worker must check eligibility again before every external operation and before exposing a match.
create function public.claim_face_reference(p_namespace text,p_region text) returns setof public.face_references
language plpgsql security definer set search_path='' as $$
begin
 if p_namespace !~ '^gymindex-(local|staging|production)$' or p_region !~ '^[a-z]{2}-[a-z]+-[0-9]$' then raise exception 'invalid_provider_context';end if;
 update public.face_references r set status=case when collection_id is null then 'deleted' else 'delete_pending' end,finished_at=now()
 where status in ('queued','ready') and not private.face_reference_allowed(r);
 -- A lost indexing response may have created a provider vector. It must be cleaned by ExternalImageId.
 update public.face_references set status='delete_pending',error_code='indexing_interrupted' where status='indexing' and locked_at<=now()-interval '2 minutes';
 return query update public.face_references set status=case when status in ('delete_pending','deleting') then 'deleting' else 'indexing' end,
 collection_id=coalesce(collection_id,p_namespace||'-'||location_id::text),region=coalesce(region,p_region),lease=gen_random_uuid(),locked_at=now(),attempts=attempts+1
 where id=(select id from public.face_references where status='queued' or (status='delete_pending' and (locked_at is null or locked_at<=now()-interval '15 minutes')) or (status='deleting' and locked_at<=now()-interval '2 minutes') order by (status='queued'),created_at,id for update skip locked limit 1) returning *;
end $$;
create function public.finish_face_reference(p_id uuid,p_lease uuid,p_face text,p_model text,p_error text,p_deleted boolean) returns void
language plpgsql security definer set search_path='' as $$
declare r public.face_references;
begin
 select * into r from public.face_references where id=p_id for update;
 if r.id is null or r.lease is distinct from p_lease or r.status not in ('indexing','deleting') then raise exception 'stale_job';end if;
 if r.status='deleting' then
  update public.face_references set status=case when p_deleted then 'deleted' else 'delete_pending' end,locked_at=case when p_deleted then null else now() end,finished_at=case when p_deleted then now() else null end,error_code=coalesce(p_error,error_code),provider_face_id=case when p_deleted then null else provider_face_id end where id=p_id;
 else
  if p_face is not null and p_face !~ '^[a-f0-9-]{36}$' then raise exception 'invalid_provider_face';end if;
  update public.face_references set provider_face_id=p_face,model_version=left(p_model,40),status=case when p_face is not null and p_error is null and private.face_reference_allowed(r) then 'ready' else 'delete_pending' end,error_code=p_error,locked_at=null,finished_at=now() where id=p_id;
 end if;
end $$;
create function public.face_reference_input(p_id uuid,p_lease uuid) returns jsonb
language plpgsql security definer set search_path='' as $$
declare r public.face_references;
begin
 select * into r from public.face_references where id=p_id;
 if r.status is distinct from 'indexing' or r.lease is distinct from p_lease or r.locked_at<=now()-interval '2 minutes' or not private.face_reference_allowed(r) then raise exception 'reference_unavailable';end if;
 return (select jsonb_build_object('key',final_key) from public.stored_objects where id=r.photo_id);
end $$;

alter table public.recognition_candidates add column box jsonb check(box is null or (jsonb_typeof(box)='array' and jsonb_array_length(box)=4));
alter table public.recognition_candidates add column reviewed_student_id uuid references public.students(id);
alter table public.recognition_candidates add column reviewed_at timestamptz;
alter table public.recognition_candidates add column decision text check(decision in ('assigned','ignored'));
alter table public.recognition_jobs add column review_fingerprint text;
alter table public.recognition_jobs add column group_consent_confirmed_at timestamptz;
alter table public.recognition_jobs add column model_version text;
alter table public.recognition_jobs add column content_hash text;
create index recognition_image_lookup on public.recognition_jobs(organization_id,location_id,session_id,content_hash) where content_hash is not null;
create function public.claim_recognition_image(p_job uuid,p_attempt integer,p_hash text) returns boolean
language plpgsql security definer set search_path='' as $$
declare j public.recognition_jobs;
begin
 select * into j from public.recognition_jobs where id=p_job;
 if j.id is null or p_hash is null or p_hash !~ '^[a-f0-9]{64}$' then raise exception 'invalid_image';end if;
 perform pg_advisory_xact_lock(hashtextextended(j.organization_id::text,6));
 select * into j from public.recognition_jobs where id=p_job for update;
 if j.status is distinct from 'processing' or j.attempts is distinct from p_attempt then raise exception 'stale_job';end if;
 if exists(select 1 from public.recognition_jobs other where other.id<>j.id and other.organization_id=j.organization_id and other.location_id=j.location_id and other.session_id=j.session_id and other.content_hash=p_hash and other.status in ('processing','needs_review','completed')) then
  update public.recognition_jobs set status='cancelled',error_code='duplicate_photo',finished_at=now(),locked_at=null where id=p_job;return false;
 end if;
 update public.recognition_jobs set content_hash=p_hash where id=p_job;return true;
end $$;

create function public.queue_class_recognition(p_object uuid,p_confirmed boolean) returns uuid
language plpgsql security definer set search_path='' as $$
declare o public.stored_objects;r uuid;
begin
 select * into o from public.stored_objects where id=p_object;
 perform private.assert_access(o.organization_id,o.location_id,'attendance');
 if p_confirmed is distinct from true then raise exception 'group_consent_required';end if;
 if not exists(select 1 from public.recognition_locations where location_id=o.location_id and enabled and reviewed_at is not null) then raise exception 'recognition_disabled';end if;
 if not exists(select 1 from public.face_references f where f.location_id=o.location_id and f.status='ready' and private.face_reference_allowed(f)) then raise exception 'no_references';end if;
 r=public.queue_recognition(p_object);
 update public.recognition_jobs set group_consent_confirmed_at=coalesce(group_consent_confirmed_at,now()) where id=r;
 return r;
end $$;

-- Extend the shared guard used by queue processing, result submission and human review.
do $m$ declare definition text;begin
 select pg_get_functiondef('private.recognition_job_error(public.recognition_jobs)'::regprocedure) into definition;
 if position('return null;' in definition)=0 then raise exception 'recognition_definition_changed';end if;
 execute replace(definition,'return null;', $guard$
 if p_job.provider='rekognition' and (p_job.group_consent_confirmed_at is null or not exists(select 1 from public.recognition_locations where location_id=p_job.location_id and enabled and reviewed_at is not null)) then return 'recognition_disabled';end if;
 return null;$guard$);
end $m$;

create function public.recognition_input(p_job uuid,p_attempt integer) returns jsonb
language plpgsql security definer set search_path='' as $$
declare j public.recognition_jobs;problem text;
begin
 select * into j from public.recognition_jobs where id=p_job;
 if j.status is distinct from 'processing' or j.attempts is distinct from p_attempt or j.locked_at<=now()-interval '5 minutes' then raise exception 'stale_job';end if;
 problem=private.recognition_job_error(j);if problem is not null then raise exception '%',problem;end if;
 return jsonb_build_object('key',(select final_key from public.stored_objects where id=j.object_id),'threshold',(select match_threshold from public.recognition_locations where location_id=j.location_id),'references',coalesce((select jsonb_agg(jsonb_build_object('face',f.provider_face_id,'student',f.student_id,'collection',f.collection_id,'region',f.region)) from public.face_references f where f.location_id=j.location_id and f.status='ready' and private.face_reference_allowed(f)),'[]'::jsonb));
end $$;
create function public.finish_recognition_faces(p_job uuid,p_attempt integer,p_candidates jsonb,p_model text) returns void
language plpgsql security definer set search_path='' as $$
declare c jsonb;b jsonb;v numeric;
begin
 perform public.finish_recognition(p_job,p_attempt,p_candidates);
 for c in select value from jsonb_array_elements(p_candidates) loop
  if nullif(c->>'student_id','') is not null and not exists(select 1 from public.face_references f join public.recognition_jobs j on j.id=p_job where f.student_id=(c->>'student_id')::uuid and f.location_id=j.location_id and f.status='ready' and private.face_reference_allowed(f)) then raise exception 'reference_unavailable';end if;
  b=c->'box';if jsonb_typeof(b) is distinct from 'array' or jsonb_array_length(b)<>4 then raise exception 'invalid_face_box';end if;
  if exists(select 1 from jsonb_array_elements(b) where jsonb_typeof(value)<>'number') then raise exception 'invalid_face_box';end if;
  for v in select value::text::numeric from jsonb_array_elements(b) loop if v is null or v<0 or v>1 then raise exception 'invalid_face_box';end if;end loop;
  if (b->>2)::numeric<=0 or (b->>3)::numeric<=0 or (b->>0)::numeric+(b->>2)::numeric>1.000001 or (b->>1)::numeric+(b->>3)::numeric>1.000001 then raise exception 'invalid_face_box';end if;
  update public.recognition_candidates set box=b where job_id=p_job and face_index=(c->>'face_index')::integer;
 end loop;
 update public.recognition_jobs set model_version=left(p_model,40) where id=p_job;
end $$;
create function public.fail_recognition(p_job uuid,p_attempt integer,p_code text) returns void
language plpgsql security definer set search_path='' as $$
begin
 if p_code not in ('provider_unavailable','no_references','no_faces','too_many_faces','invalid_photo','access_changed') then p_code='provider_unavailable';end if;
 update public.recognition_jobs set status='failed',error_code=p_code,locked_at=null,finished_at=now() where id=p_job and status='processing' and attempts=p_attempt;
end $$;

create function public.review_recognition_faces(p_job uuid,p_assignments jsonb) returns void
language plpgsql security definer set search_path='' as $$
declare j public.recognition_jobs;a jsonb;s uuid;seen uuid[]:='{}';indices integer[]:='{}';idx integer;problem text;fingerprint text;
begin
 select * into j from public.recognition_jobs where id=p_job;
 perform private.assert_access(j.organization_id,j.location_id,'attendance');
 perform pg_advisory_xact_lock(hashtextextended(j.organization_id::text,6));
 select * into j from public.recognition_jobs where id=p_job for update;
 fingerprint=encode(extensions.digest(p_assignments::text,'sha256'),'hex');
 if j.status='completed' then if j.review_fingerprint is distinct from fingerprint then raise exception 'retry_conflict';end if;return;end if;
 if j.status<>'needs_review' then raise exception 'review_unavailable';end if;
 problem=private.recognition_job_error(j);if problem is not null then raise exception '%',problem;end if;
 if jsonb_typeof(p_assignments) is distinct from 'array' or jsonb_array_length(p_assignments)>200 or jsonb_array_length(p_assignments)<>(select count(*) from public.recognition_candidates where job_id=p_job) then raise exception 'review_every_face';end if;
 for a in select value from jsonb_array_elements(p_assignments) loop
  idx=(a->>'face_index')::integer;s=nullif(a->>'student_id','')::uuid;
  if idx is null or idx=any(indices) or not exists(select 1 from public.recognition_candidates where job_id=p_job and face_index=idx) or a->>'decision' is null or (a->>'decision') not in ('assigned','ignored') or (a->>'decision'='assigned') is distinct from (s is not null) then raise exception 'invalid_assignment';end if;
  indices=array_append(indices,idx);
  if s is not null then
   if s=any(seen) then raise exception 'duplicate_student';end if;
   if not exists(select 1 from public.students st left join public.recognition_permissions rp on rp.student_id=st.id where st.id=s and st.organization_id=j.organization_id and st.location_id=j.location_id and st.active and ((j.provider='fixture' and rp.state='granted') or (j.provider='rekognition' and private.has_current_biometric_consent(s)))) then raise exception 'signed_consent_required';end if;
   seen=array_append(seen,s);perform public.record_attendance(j.session_id,s,true);
   update public.attendance_records set method='reviewed' where session_id=j.session_id and student_id=s;
  end if;
  update public.recognition_candidates set reviewed_student_id=s,decision=a->>'decision',reviewed_at=now() where job_id=p_job and face_index=idx;
 end loop;
 update public.recognition_jobs set status='completed',review_fingerprint=fingerprint,finished_at=now() where id=p_job;
 perform private.audit(j.organization_id,'recognition.faces_reviewed',p_job::text);
end $$;
revoke all on function private.face_reference_allowed(public.face_references),public.request_face_enrollment(uuid),public.queue_class_recognition(uuid,boolean),public.review_recognition_faces(uuid,jsonb),public.claim_face_reference(text,text),public.finish_face_reference(uuid,uuid,text,text,text,boolean),public.face_reference_input(uuid,uuid),public.recognition_input(uuid,integer),public.finish_recognition_faces(uuid,integer,jsonb,text),public.fail_recognition(uuid,integer,text) from public,anon,authenticated;
grant execute on function public.request_face_enrollment(uuid),public.queue_class_recognition(uuid,boolean),public.review_recognition_faces(uuid,jsonb) to authenticated;
grant execute on function public.claim_face_reference(text,text),public.finish_face_reference(uuid,uuid,text,text,text,boolean),public.face_reference_input(uuid,uuid),public.recognition_input(uuid,integer),public.finish_recognition_faces(uuid,integer,jsonb,text),public.fail_recognition(uuid,integer,text) to service_role;

create function public.recognition_roster(p_location uuid,p_search text default '') returns table(id uuid,name text,photo_id uuid,permitted boolean)
language plpgsql stable security definer set search_path='' as $$
declare org uuid;
begin
 select organization_id into org from public.locations where locations.id=p_location;
 if not private.can_access(org,p_location,'attendance') then raise exception 'access_denied';end if;
 return query select s.id,s.name,s.photo_id,private.has_current_biometric_consent(s.id) or exists(select 1 from public.recognition_settings rs join public.recognition_permissions rp on rp.organization_id=rs.organization_id where rs.organization_id=org and rs.provider='fixture' and rp.student_id=s.id and rp.state='granted')
 from public.students s where s.location_id=p_location and s.organization_id=org and s.active and (p_search='' or position(lower(left(p_search,80)) in lower(s.name))>0) order by s.name,s.id limit 20;
end $$;
revoke all on function public.recognition_roster(uuid,text),public.claim_recognition_image(uuid,integer,text) from public,anon,authenticated;
grant execute on function public.recognition_roster(uuid,text) to authenticated;
grant execute on function public.claim_recognition_image(uuid,integer,text) to service_role;

-- Retention cannot erase the deletion queue before external vectors have been removed.
do $m$ declare definition text;begin
 select pg_get_functiondef('public.purge_closed_trials()'::regprocedure) into definition;
 if position('foreach tab in array' in definition)=0 then raise exception 'purge_definition_changed';end if;
 definition=replace(definition,'foreach tab in array', $guard$if exists(select 1 from public.face_references where organization_id=target and status<>'deleted') then continue;end if;
 foreach tab in array$guard$);
 definition=replace(definition,'''recognition_permissions'',','''face_references'',''recognition_locations'',''recognition_permissions'',');execute definition;
 select pg_get_functiondef('public.export_organization_page(uuid,text,integer)'::regprocedure) into definition;
 definition=replace(definition,'"stored_objects":["id",','"face_references":["id","organization_id","location_id","student_id","photo_id","consent_id","status","created_at","finished_at","error_code"],"stored_objects":["student_id","id",');
 execute definition;
end $m$;

-- Existing operations monitoring also reports facial work and pending external deletion.
alter table public.operation_runs drop constraint operation_runs_task_check;
alter table public.operation_runs add constraint operation_runs_task_check check(task in ('files','mail','billing','recognition'));
do $m$ declare definition text;begin
 select pg_get_functiondef('public.operation_backlog(text)'::regprocedure) into definition;
 if position('else raise exception' in definition)=0 then raise exception 'operations_definition_changed';end if;
 execute replace(definition,'else raise exception', $branch$elsif p_task='recognition' then
 select jsonb_build_object('pending',count(*),'failed',count(*) filter(where error_code is not null),'oldest_at',min(created_at)) into result from (
 select created_at,error_code from public.face_references f where status not in ('ready','deleted') or (status='ready' and not private.face_reference_allowed(f))
 union all select created_at,error_code from public.recognition_jobs where status in ('queued','processing','failed')) work;
 else raise exception$branch$);
 select pg_get_functiondef('public.platform_operations()'::regprocedure) into definition;
 execute replace(definition,'(''billing'')) t(task)','(''billing''),(''recognition'')) t(task)');
end $m$;
