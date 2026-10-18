-- Compatible extension: existing student IDs, contracts and primary discipline remain intact.
create table public.student_profiles (
 student_id uuid primary key, organization_id uuid not null, location_id uuid not null,
 birth_date date, identity_number text not null default '' check(length(identity_number)<=32),
 updated_at timestamptz not null default now(),
 foreign key(organization_id,location_id,student_id) references public.students(organization_id,location_id,id) on delete cascade
);
create table public.student_disciplines (
 id uuid primary key default gen_random_uuid(), organization_id uuid not null, location_id uuid not null, student_id uuid not null,
 discipline text not null check(length(btrim(discipline)) between 1 and 60),
 grade text not null default '' check(length(grade)<=60), degrees integer not null default 0 check(degrees between 0 and 20),
 grade_since date, active boolean not null default true, revision integer not null default 1,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
 unique(student_id,discipline), unique(organization_id,location_id,id),
 foreign key(organization_id,location_id,student_id) references public.students(organization_id,location_id,id) on delete cascade
);
create index student_disciplines_scope on public.student_disciplines(organization_id,location_id,discipline) where active;
create table public.student_grade_history (
 id bigint generated always as identity primary key, organization_id uuid not null, location_id uuid not null,
 discipline_id uuid not null, grade text not null, degrees integer not null, effective_on date,
 recorded_at timestamptz not null default now(), recorded_by uuid references auth.users(id),
 foreign key(organization_id,location_id,discipline_id) references public.student_disciplines(organization_id,location_id,id) on delete cascade
);
create index student_grade_history_discipline on public.student_grade_history(discipline_id,recorded_at desc,id desc);
create index attendance_progress_student on public.attendance_records(student_id,session_id) where present;
alter table public.student_profiles enable row level security;
alter table public.student_disciplines enable row level security;
alter table public.student_grade_history enable row level security;
create policy student_profiles_read on public.student_profiles for select to authenticated using(private.can_access(organization_id,location_id,'students'));
create policy student_disciplines_read on public.student_disciplines for select to authenticated using(private.can_access(organization_id,location_id));
create policy student_grade_history_read on public.student_grade_history for select to authenticated using(private.can_access(organization_id,location_id));
grant select on public.student_profiles,public.student_disciplines,public.student_grade_history to authenticated;

-- Legacy saves and CSV imports also create/update the primary enrollment. No inferred graduation date.
create function private.sync_student_primary_discipline() returns trigger language plpgsql security definer set search_path='' as $$
begin
 insert into public.student_disciplines(organization_id,location_id,student_id,discipline,grade)
 values(new.organization_id,new.location_id,new.id,new.discipline,new.grade)
 on conflict(student_id,discipline) do update set grade=excluded.grade,grade_since=null,degrees=0,
  revision=student_disciplines.revision+1,updated_at=now()
 where student_disciplines.grade is distinct from excluded.grade;
 return new;
end $$;
create function private.log_student_grade() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if tg_op='INSERT' or old.grade is distinct from new.grade or old.degrees is distinct from new.degrees or old.grade_since is distinct from new.grade_since then
  insert into public.student_grade_history(organization_id,location_id,discipline_id,grade,degrees,effective_on,recorded_by)
  values(new.organization_id,new.location_id,new.id,new.grade,new.degrees,new.grade_since,auth.uid());
 end if;
 return new;
end $$;
create trigger student_grade_log after insert or update on public.student_disciplines for each row execute function private.log_student_grade();
insert into public.student_disciplines(organization_id,location_id,student_id,discipline,grade)
 select organization_id,location_id,id,discipline,grade from public.students;
create trigger student_primary_discipline after insert or update of discipline,grade on public.students for each row execute function private.sync_student_primary_discipline();

create function public.save_student_details(p_org uuid,p_location uuid,p_id uuid,p_name text,p_discipline text,p_grade text,p_active boolean,p_birth_date date,p_identity text) returns uuid
language plpgsql security definer set search_path='' as $$
declare pupil public.students;
begin
 perform private.assert_access(p_org,p_location,'students');
 if p_birth_date is not null and (p_birth_date> (now() at time zone (select timezone from public.locations where id=p_location))::date or p_birth_date<date '1900-01-01') then raise exception 'invalid_birth_date';end if;
 -- Match the existing import lock order. A stale personal-details form must not undo a promotion.
 perform 1 from public.locations where id=p_location and organization_id=p_org and active for update;
 if not found then raise exception 'invalid_location';end if;
 select * into pupil from public.students where id=p_id for update;
 if found then
  if pupil.organization_id<>p_org or pupil.location_id<>p_location then raise exception 'access_denied' using errcode='42501';end if;
  p_discipline=pupil.discipline;p_grade=pupil.grade;
 end if;
 perform public.save_student(p_org,p_location,p_id,p_name,p_discipline,p_grade,p_active);
 insert into public.student_profiles(student_id,organization_id,location_id,birth_date,identity_number)
 values(p_id,p_org,p_location,p_birth_date,upper(btrim(coalesce(p_identity,''))))
 on conflict(student_id) do update set birth_date=excluded.birth_date,identity_number=excluded.identity_number,updated_at=now();
 return p_id;
end $$;

create function public.save_student_discipline(p_student uuid,p_discipline text,p_grade text,p_degrees integer,p_since date,p_active boolean,p_revision integer) returns uuid
language plpgsql security definer set search_path='' as $$
declare pupil public.students; sport public.student_disciplines; result uuid;
begin
 select * into pupil from public.students where id=p_student;
 perform private.assert_access(pupil.organization_id,pupil.location_id,'students');
 select * into pupil from public.students where id=p_student for update;
 if not exists(select 1 from public.organizations where id=pupil.organization_id and btrim(p_discipline)=any(disciplines)) then raise exception 'invalid_discipline';end if;
 if p_since is not null and (p_since>(now() at time zone (select timezone from public.locations where id=pupil.location_id))::date or p_since<date '1900-01-01') then raise exception 'invalid_grade_date';end if;
 select * into sport from public.student_disciplines where student_id=p_student and discipline=btrim(p_discipline) for update;
 if sport.id is not null then
  if sport.grade=btrim(p_grade) and sport.degrees=p_degrees and sport.grade_since is not distinct from p_since and sport.active=p_active then return sport.id;end if;
  if sport.revision is distinct from p_revision then raise exception 'stale_student_discipline';end if;
  if sport.discipline=pupil.discipline and not p_active then raise exception 'primary_discipline_required';end if;
  update public.student_disciplines set grade=btrim(p_grade),degrees=p_degrees,grade_since=p_since,active=p_active,revision=revision+1,updated_at=now() where id=sport.id returning id into result;
 else
  if p_revision is distinct from 0 then raise exception 'stale_student_discipline';end if;
  insert into public.student_disciplines(organization_id,location_id,student_id,discipline,grade,degrees,grade_since,active)
  values(pupil.organization_id,pupil.location_id,p_student,btrim(p_discipline),btrim(p_grade),p_degrees,p_since,p_active) returning id into result;
 end if;
 -- Keep old consumers and exports compatible without undoing the new date/degrees.
 if pupil.discipline=btrim(p_discipline) then update public.students set grade=btrim(p_grade) where id=p_student and grade is distinct from btrim(p_grade);end if;
 perform private.audit(pupil.organization_id,'student.discipline_saved',result::text);
 return result;
end $$;

create function public.student_progress(p_student uuid)
returns table(id uuid,discipline text,grade text,degrees integer,grade_since date,active boolean,revision integer,classes bigint,minutes bigint,grade_classes bigint,grade_minutes bigint)
language sql stable security invoker set search_path='' as $$
 select d.id,d.discipline,d.grade,d.degrees,d.grade_since,d.active,d.revision,
 count(c.id),coalesce(sum(c.duration_minutes),0),
 case when d.grade_since is not null then count(c.id) filter(where (c.starts_at at time zone l.timezone)::date>=d.grade_since) end,
 case when d.grade_since is not null then coalesce(sum(c.duration_minutes) filter(where (c.starts_at at time zone l.timezone)::date>=d.grade_since),0) end
 from public.student_disciplines d join public.locations l on l.id=d.location_id
 left join public.attendance_records a on a.student_id=d.student_id and a.present
 left join public.class_sessions c on c.id=a.session_id and c.discipline=d.discipline and c.status<>'cancelled' and c.starts_at<=now()
 where d.student_id=p_student group by d.id,l.timezone order by d.active desc,d.discipline;
$$;

-- A recorded date of birth must not allow a child's signature as an adult.
create function private.check_consent_signer_age() returns trigger language plpgsql security definer set search_path='' as $$
declare birth date; today date;
begin
 select birth_date into birth from public.student_profiles where student_id=new.student_id;
 select (now() at time zone timezone)::date into today from public.locations where id=new.location_id;
 if new.signer_role='adult' and birth is not null and birth>(today-interval '18 years')::date then raise exception 'guardian_required';end if;
 new.snapshot=new.snapshot||jsonb_build_object('student_birth_date',birth);
 return new;
end $$;
create trigger biometric_signer_age before insert on public.biometric_consents for each row execute function private.check_consent_signer_age();

create function private.invalidate_changed_student_birth() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if tg_op='INSERT' or new.birth_date is distinct from old.birth_date then
  if exists(select 1 from public.biometric_consents where student_id=new.student_id and revoked_at is null) then
   update public.biometric_consents set revoked_at=now(),revoked_by=auth.uid() where student_id=new.student_id and revoked_at is null;
   perform private.invalidate_biometric_permission(new.organization_id,new.location_id,new.student_id);
   perform private.audit(new.organization_id,'biometric.student_details_changed',new.student_id::text);
  end if;
 end if;
 return new;
end $$;
create trigger student_birth_consent after insert or update of birth_date on public.student_profiles for each row execute function private.invalidate_changed_student_birth();

revoke all on function private.sync_student_primary_discipline(),private.log_student_grade(),private.check_consent_signer_age(),private.invalidate_changed_student_birth() from public,anon,authenticated;
revoke all on function public.save_student_details(uuid,uuid,uuid,text,text,text,boolean,date,text),public.save_student_discipline(uuid,text,text,integer,date,boolean,integer),public.student_progress(uuid) from public,anon;
grant execute on function public.save_student_details(uuid,uuid,uuid,text,text,text,boolean,date,text),public.save_student_discipline(uuid,text,text,integer,date,boolean,integer),public.student_progress(uuid) to authenticated;

-- Extend the existing, owner-only allowlist, retaining its rate limit and pagination.
do $$declare definition text;
begin
 select pg_get_functiondef('public.export_organization_page(uuid,text,integer)'::regprocedure) into definition;
 definition=replace(definition,'{"organizations":','{"student_profiles":["student_id","organization_id","location_id","birth_date","identity_number","updated_at"],"student_disciplines":["id","organization_id","location_id","student_id","discipline","grade","degrees","grade_since","active","revision","created_at","updated_at"],"student_grade_history":["id","organization_id","location_id","discipline_id","grade","degrees","effective_on","recorded_at","recorded_by"],"organizations":');
 execute definition;
end $$;
