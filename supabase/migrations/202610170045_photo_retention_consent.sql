-- Short-lived class photographs. Existing files keep their previously agreed expiry.
create function private.class_photo_retention() returns trigger
language plpgsql set search_path='' as $$
begin
 if new.purpose='class_photo' and new.status='ready' and old.status<>'ready' then
  new.expires_at=now()+interval '72 hours';
 end if;
 return new;
end $$;
create trigger class_photo_retention before update on public.stored_objects
for each row execute function private.class_photo_retention();

create function public.remove_class_photo(p_photo uuid) returns void
language plpgsql security definer set search_path='' as $$
declare photo public.stored_objects;
begin
 select * into photo from public.stored_objects where id=p_photo;
 if photo.purpose is distinct from 'class_photo' then raise exception 'invalid_photo';end if;
 perform private.assert_access(photo.organization_id,photo.location_id,'attendance',false);
 perform pg_advisory_xact_lock(hashtextextended(photo.organization_id::text,6));
 update public.stored_objects set expires_at=least(expires_at,now()) where id=p_photo;
 update public.recognition_jobs set status='cancelled',finished_at=now(),error_code='photo_removed'
 where object_id=p_photo and status in ('queued','processing','needs_review');
 delete from public.recognition_candidates where job_id in(select id from public.recognition_jobs where object_id=p_photo);
 perform private.audit(photo.organization_id,'class_photo.removed',p_photo::text);
end $$;

-- Policy versions are immutable to clients. Publication is an owner's attestation,
-- never approval by gymindex or activation of a biometric provider.
create table public.biometric_policies (
 id uuid primary key, organization_id uuid not null, location_id uuid not null,
 version integer not null check(version>0), active boolean not null default true,
 locale text not null check(locale in ('es','en','pt')),
 controller_name text not null check(length(controller_name) between 2 and 160),
 controller_address text not null check(length(controller_address) between 5 and 400),
 contact_email text not null check(length(contact_email) between 5 and 254 and position('@' in contact_email)>1),
 terms text not null check(length(terms) between 100 and 16000),
 evidence_months integer not null check(evidence_months between 1 and 120),
 created_at timestamptz not null default now(), created_by uuid not null references auth.users(id),
 unique(organization_id,location_id,id),unique(location_id,version),
 foreign key(organization_id,location_id) references public.locations(organization_id,id)
);
create unique index biometric_policy_active on public.biometric_policies(location_id) where active;
create table public.biometric_consents (
 id uuid primary key, organization_id uuid not null, location_id uuid not null, student_id uuid not null,
 policy_id uuid not null, snapshot jsonb not null,
 signer_name text not null check(length(signer_name) between 2 and 160),
 signer_role text not null check(signer_role in ('adult','guardian')),
 identity_last4 text not null check(identity_last4 ~ '^[A-Za-z0-9]{4}$'),
 witness_name text not null check(length(witness_name) between 2 and 160),
 witnessed_by uuid not null references auth.users(id), signed_at timestamptz not null default now(),
 signature text not null check(length(signature) between 80 and 22000 and signature ~ '^data:image/png;base64,[A-Za-z0-9+/=]+$'),
 record_hash text generated always as (encode(extensions.digest(snapshot::text||signature||signer_name||signer_role||identity_last4||witness_name,'sha256'),'hex')) stored,
 expires_at timestamptz not null, revoked_at timestamptz, revoked_by uuid references auth.users(id),
 foreign key(organization_id,location_id,student_id) references public.students(organization_id,location_id,id),
 foreign key(organization_id,location_id,policy_id) references public.biometric_policies(organization_id,location_id,id)
);
create unique index biometric_consent_current on public.biometric_consents(student_id) where revoked_at is null;
create index biometric_consent_expiry on public.biometric_consents(expires_at);
alter table public.biometric_policies enable row level security;
alter table public.biometric_consents enable row level security;
create policy biometric_policy_read on public.biometric_policies for select to authenticated using(private.can_access(organization_id,location_id,'students'));
create policy biometric_consent_read on public.biometric_consents for select to authenticated using(expires_at>now() and private.can_access(organization_id,location_id,'students'));
grant select on public.biometric_policies,public.biometric_consents to authenticated;

create function private.invalidate_biometric_permission(p_org uuid,p_location uuid,p_student uuid default null) returns void
language plpgsql security definer set search_path='' as $$
begin
 update public.recognition_permissions set state='revoked',updated_at=now()
 where organization_id=p_org and location_id=p_location and (p_student is null or student_id=p_student);
 update public.recognition_jobs set status='cancelled',finished_at=now(),error_code='permission_changed'
 where organization_id=p_org and location_id=p_location and status in ('queued','processing','needs_review');
 delete from public.recognition_candidates where organization_id=p_org and location_id=p_location
 and (p_student is null or student_id=p_student or job_id in(select id from public.recognition_jobs where organization_id=p_org and location_id=p_location and status='cancelled'));
end $$;
revoke all on function private.invalidate_biometric_permission(uuid,uuid,uuid) from public,anon,authenticated;

create function public.publish_biometric_policy(p_id uuid,p_location uuid,p_locale text,p_controller text,p_address text,p_email text,p_terms text,p_months integer,p_reviewed boolean) returns uuid
language plpgsql security definer set search_path='' as $$
declare loc public.locations; prior public.biometric_policies; next_version integer;
begin
 select * into loc from public.locations where id=p_location;
 perform private.assert_access(loc.organization_id,loc.id,'settings');
 if not loc.active or p_reviewed is distinct from true then raise exception 'policy_review_required';end if;
 perform pg_advisory_xact_lock(hashtextextended(loc.organization_id::text,6));
 select * into prior from public.biometric_policies where id=p_id;
 if found then
  if prior.location_id<>p_location or prior.locale<>p_locale or prior.controller_name<>btrim(p_controller) or prior.controller_address<>btrim(p_address)
   or prior.contact_email<>btrim(p_email) or prior.terms<>btrim(p_terms) or prior.evidence_months<>p_months then raise exception 'retry_conflict';end if;
  return prior.id;
 end if;
 select coalesce(max(version),0)+1 into next_version from public.biometric_policies where location_id=loc.id;
 update public.biometric_policies set active=false where location_id=loc.id and active;
 insert into public.biometric_policies(id,organization_id,location_id,version,locale,controller_name,controller_address,contact_email,terms,evidence_months,created_by)
 values(p_id,loc.organization_id,loc.id,next_version,p_locale,btrim(p_controller),btrim(p_address),btrim(p_email),btrim(p_terms),p_months,auth.uid());
 perform private.invalidate_biometric_permission(loc.organization_id,loc.id);
 perform private.audit(loc.organization_id,'biometric.policy_published',p_id::text);
 return p_id;
end $$;

create function public.sign_biometric_consent(p_id uuid,p_student uuid,p_policy uuid,p_signer text,p_role text,p_identity text,p_witness text,p_signature text,p_explicit boolean,p_checked boolean) returns uuid
language plpgsql security definer set search_path='' as $$
declare student public.students; policy public.biometric_policies; prior public.biometric_consents; document jsonb;
begin
 select * into student from public.students where id=p_student;
 perform private.assert_access(student.organization_id,student.location_id,'students');
 if not student.active or p_explicit is distinct from true or p_checked is distinct from true then raise exception 'consent_required';end if;
 perform pg_advisory_xact_lock(hashtextextended(student.organization_id::text,6));
 select * into prior from public.biometric_consents where id=p_id;
 if found then
  if prior.student_id<>p_student or prior.policy_id<>p_policy or prior.signer_name<>btrim(p_signer) or prior.signer_role<>p_role
   or prior.identity_last4<>upper(btrim(p_identity)) or prior.witness_name<>btrim(p_witness) or prior.signature<>p_signature or prior.witnessed_by<>auth.uid()
   then raise exception 'retry_conflict';end if;
  return prior.id;
 end if;
 select * into policy from public.biometric_policies where id=p_policy and organization_id=student.organization_id and location_id=student.location_id and active;
 if not found then raise exception 'policy_changed';end if;
 if p_role='adult' and btrim(p_signer)<>student.name then raise exception 'signer_mismatch';end if;
 if exists(select 1 from public.biometric_consents where student_id=p_student and policy_id=p_policy and revoked_at is null and expires_at>now()) then raise exception 'already_signed';end if;
 -- A new signature supersedes the old permission, retaining the original evidence.
 update public.biometric_consents set revoked_at=now(),revoked_by=auth.uid() where student_id=p_student and revoked_at is null;
 document=jsonb_build_object('policy',to_jsonb(policy)-'active','student_name',student.name,'signed_at',now(),'record_id',p_id,'witnessed_by',auth.uid(),
  'location_name',(select name from public.locations where id=student.location_id),
  'organization_name',(select name from public.organizations where id=student.organization_id),
  'declaration',case policy.locale
   when 'en' then 'I explicitly consent to biometric facial recognition for attendance under these conditions. This is optional. I can withdraw consent and use manual attendance without a penalty. This does not authorise publication of photographs or advertising. I have read this document and can obtain a copy.'
   when 'pt' then 'Consinto expressamente no reconhecimento facial biométrico para registar presenças nas condições deste documento. É facultativo. Posso retirar o consentimento e usar o registo manual sem penalização. Não autorizo a publicação de fotografias nem publicidade. Li este documento e posso obter uma cópia.'
   else 'Consiento expresamente el reconocimiento facial biométrico para registrar la asistencia en estas condiciones. Es opcional. Puedo retirar el consentimiento y utilizar el registro manual sin penalización. No autorizo la publicación de fotografías ni publicidad. He leído este documento y puedo obtener una copia.' end);
 insert into public.biometric_consents(id,organization_id,location_id,student_id,policy_id,snapshot,signer_name,signer_role,identity_last4,witness_name,witnessed_by,signature,expires_at)
 values(p_id,student.organization_id,student.location_id,p_student,p_policy,document,btrim(p_signer),p_role,upper(btrim(p_identity)),btrim(p_witness),auth.uid(),p_signature,now()+make_interval(months=>policy.evidence_months));
 -- Signing alone never turns on a provider or creates a granted recognition permission.
 perform private.invalidate_biometric_permission(student.organization_id,student.location_id,p_student);
 perform private.audit(student.organization_id,'biometric.consent_signed',p_id::text);
 return p_id;
end $$;

create function public.withdraw_biometric_consent(p_id uuid) returns void
language plpgsql security definer set search_path='' as $$
declare consent public.biometric_consents;
begin
 select * into consent from public.biometric_consents where id=p_id;
 perform private.assert_access(consent.organization_id,consent.location_id,'students',false);
 perform pg_advisory_xact_lock(hashtextextended(consent.organization_id::text,6));
 update public.biometric_consents set revoked_at=coalesce(revoked_at,now()),revoked_by=coalesce(revoked_by,auth.uid()) where id=p_id;
 perform private.invalidate_biometric_permission(consent.organization_id,consent.location_id,consent.student_id);
 perform private.audit(consent.organization_id,'biometric.consent_withdrawn',p_id::text);
end $$;

-- Real-provider permission cannot be granted with a free-text evidence reference.
create function private.check_signed_biometric_permission() returns trigger
language plpgsql security definer set search_path='' as $$
begin
 if new.state='granted' and exists(select 1 from public.recognition_settings where organization_id=new.organization_id and provider='rekognition')
 and not exists(select 1 from public.biometric_consents c join public.biometric_policies p on p.id=c.policy_id
 where c.student_id=new.student_id and c.organization_id=new.organization_id and c.location_id=new.location_id
 and c.revoked_at is null and c.expires_at>now() and p.active) then raise exception 'signed_consent_required';end if;
 return new;
end $$;
create trigger signed_biometric_permission before insert or update on public.recognition_permissions for each row execute function private.check_signed_biometric_permission();

create function public.purge_expired_biometric_consents() returns integer
language plpgsql security definer set search_path='' as $$
declare consent public.biometric_consents; removed integer:=0;
begin
 for consent in select * from public.biometric_consents where expires_at<=now() order by expires_at,id limit 50 loop
  perform pg_advisory_xact_lock(hashtextextended(consent.organization_id::text,6));
  -- An older expired document must not invalidate a newer permission.
  if consent.revoked_at is null then perform private.invalidate_biometric_permission(consent.organization_id,consent.location_id,consent.student_id);end if;
  delete from public.biometric_consents where id=consent.id and expires_at<=now();
  removed=removed+1;
 end loop;
 return removed;
end $$;
revoke all on function public.remove_class_photo(uuid),public.publish_biometric_policy(uuid,uuid,text,text,text,text,text,integer,boolean),public.sign_biometric_consent(uuid,uuid,uuid,text,text,text,text,text,boolean,boolean),public.withdraw_biometric_consent(uuid),public.purge_expired_biometric_consents() from public,anon,authenticated;
grant execute on function public.remove_class_photo(uuid),public.publish_biometric_policy(uuid,uuid,text,text,text,text,text,integer,boolean),public.sign_biometric_consent(uuid,uuid,uuid,text,text,text,text,text,boolean,boolean),public.withdraw_biometric_consent(uuid) to authenticated;
grant execute on function public.purge_expired_biometric_consents() to service_role;

-- Recheck evidence at both the worker result and the teacher's confirmation.
create function private.has_current_biometric_consent(p_student uuid) returns boolean
language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.biometric_consents c join public.biometric_policies p on p.id=c.policy_id
 where c.student_id=p_student and c.revoked_at is null and c.expires_at>now() and p.active);
$$;
revoke all on function private.has_current_biometric_consent(uuid) from public,anon,authenticated;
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
   where p.student_id=student and p.organization_id=job.organization_id and p.location_id=job.location_id and p.state='granted' and (job.provider='fixture' or private.has_current_biometric_consent(student)) and s.active)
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
   where c.job_id=p_job and c.student_id=student and p.state='granted' and (job.provider='fixture' or private.has_current_biometric_consent(student)) and p.organization_id=job.organization_id
   and p.location_id=job.location_id and s.organization_id=job.organization_id and s.location_id=job.location_id and s.active) then raise exception 'invalid_candidate';end if;
  perform public.record_attendance(job.session_id,student,true);
 end loop;
 update public.recognition_jobs set status='completed',finished_at=now() where id=p_job;
 perform private.audit(job.organization_id,'recognition.reviewed',p_job::text);
end $$;
