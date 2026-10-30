alter table public.locations add column responsible_name text not null default '' check(length(btrim(responsible_name))<=120);

-- A contact label does not grant membership or change location permissions.
create function public.save_location_details(p_org uuid,p_id uuid,p_name text,p_timezone text,p_responsible text default '') returns uuid
language plpgsql security definer set search_path='' as $$
begin
 if length(btrim(coalesce(p_responsible,'')))>120 then raise exception 'invalid_location_contact';end if;
 perform public.save_location(p_org,p_id,p_name,p_timezone);
 update public.locations set responsible_name=btrim(coalesce(p_responsible,'')) where id=p_id and organization_id=p_org;
 return p_id;
end $$;

create or replace function public.save_student_details(p_org uuid,p_location uuid,p_id uuid,p_name text,p_discipline text,p_grade text,p_active boolean,p_birth_date date,p_identity text,p_color text default null,p_degrees integer default null) returns uuid
language plpgsql security definer set search_path='' as $$
declare pupil public.students; is_new boolean; sport uuid;
begin
 perform private.assert_access(p_org,p_location,'students');
 if p_birth_date is not null and (p_birth_date>(now() at time zone (select timezone from public.locations where id=p_location))::date or p_birth_date<date '1900-01-01') then raise exception 'invalid_birth_date';end if;
 perform 1 from public.locations where id=p_location and organization_id=p_org and active for update;
 if not found then raise exception 'invalid_location';end if;
 select * into pupil from public.students where id=p_id for update;
 is_new=not found;
 if not is_new then
  if pupil.organization_id<>p_org or pupil.location_id<>p_location then raise exception 'access_denied' using errcode='42501';end if;
  p_discipline=pupil.discipline;p_grade=pupil.grade;
 end if;
 perform public.save_student(p_org,p_location,p_id,p_name,p_discipline,p_grade,p_active);
 insert into public.student_profiles(student_id,organization_id,location_id,birth_date,identity_number)
 values(p_id,p_org,p_location,p_birth_date,upper(btrim(coalesce(p_identity,''))))
 on conflict(student_id) do update set birth_date=excluded.birth_date,identity_number=excluded.identity_number,updated_at=now();
 if is_new then
  update public.student_disciplines set grade_color=nullif(lower(p_color),''),degrees=coalesce(p_degrees,degrees) where student_id=p_id and discipline=p_discipline returning id into sport;
  -- Enrollment is one baseline, not a fictitious promotion from zero degrees.
  -- This brand-new, locked student cannot yet have links or signed attestations.
  delete from public.student_grade_history where discipline_id=sport and id<>(select max(id) from public.student_grade_history where discipline_id=sport);
 end if;
 return p_id;
end $$;

-- Sorting happens before pagination and uses only rows visible through RLS.
create function public.student_directory(p_org uuid,p_location uuid default null,p_query text default '',p_status text default '',p_discipline text default '',p_sort text default 'name',p_desc boolean default false,p_page integer default 0) returns jsonb
language sql stable security invoker set search_path='' as $$
 with scope as materialized (
  select s.*,lower(l.name) as _location,
   (select string_agg(lower(d.discipline)||':'||lpad(coalesce(array_position(array['white','grey','yellow','orange','green','blue','purple','brown','black','red-black','red-white','red'],public.belt_key(d.grade)),99)::text,2,'0')||':'||lpad(d.degrees::text,2,'0')||':'||lower(d.grade),'|' order by lower(d.discipline))
    from public.student_disciplines d where d.student_id=s.id and d.active) as _sports
  from public.students s join public.locations l on l.id=s.location_id and l.organization_id=s.organization_id
  where s.organization_id=p_org and (p_location is null or s.location_id=p_location)
   and strpos(lower(s.name),lower(left(coalesce(p_query,''),80)))>0
   and (coalesce(p_status,'') not in ('active','inactive') or s.active=(p_status='active'))
   and (coalesce(p_discipline,'')='' or exists(select 1 from public.student_disciplines d where d.student_id=s.id and d.active and d.discipline=p_discipline))
 ), ranked as (
  select scope.*,row_number() over(order by
   case when p_sort='name' and not p_desc then lower(name) end asc nulls last,
   case when p_sort='name' and p_desc then lower(name) end desc nulls last,
   case when p_sort='sports' and not p_desc then _sports end asc nulls last,
   case when p_sort='sports' and p_desc then _sports end desc nulls last,
   case when p_sort='location' and not p_desc then _location end asc nulls last,
   case when p_sort='location' and p_desc then _location end desc nulls last,
   case when p_sort='status' and not p_desc then active end desc nulls last,
   case when p_sort='status' and p_desc then active end asc nulls last,
   lower(name),id) as _position from scope
 )
 select jsonb_build_object('total',(select count(*) from scope),'students',coalesce((
  select jsonb_agg(to_jsonb(r)-'_location'-'_sports'-'_position' order by _position) from ranked r
  where _position>greatest(0,least(10000,coalesce(p_page,0)))*25 and _position<=greatest(0,least(10000,coalesce(p_page,0)))*25+25
 ),'[]'::jsonb));
$$;

-- Removing a discipline from current practice retains its promotions and attendance.
create function public.remove_student_discipline(p_student uuid,p_discipline uuid,p_revision integer) returns void
language plpgsql security definer set search_path='' as $$
declare pupil public.students; sport public.student_disciplines; replacement public.student_disciplines;
begin
 select * into pupil from public.students where id=p_student;
 perform private.assert_access(pupil.organization_id,pupil.location_id,'students');
 select * into pupil from public.students where id=p_student for update;
 select * into sport from public.student_disciplines where id=p_discipline and student_id=p_student for update;
 if sport.id is null then raise exception 'invalid_student_discipline';end if;
 if not sport.active then return;end if;
 if sport.revision is distinct from p_revision then raise exception 'stale_student_discipline';end if;
 update public.student_disciplines set active=false,revision=revision+1,updated_at=now() where id=sport.id;
 if pupil.discipline=sport.discipline then
  select * into replacement from public.student_disciplines where student_id=p_student and active order by discipline,id limit 1;
  -- Preserve the legacy primary value when there are no current disciplines.
  if replacement.id is not null then update public.students set discipline=replacement.discipline,grade=replacement.grade where id=p_student;end if;
 end if;
 perform private.audit(pupil.organization_id,'student.discipline_removed',sport.id::text);
end $$;

create function private.restore_active_primary_discipline() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if new.active and exists(select 1 from public.students s where s.id=new.student_id and not exists(select 1 from public.student_disciplines d where d.student_id=s.id and d.discipline=s.discipline and d.active)) then
  update public.students set discipline=new.discipline,grade=new.grade where id=new.student_id;
 end if;
 return null;
end $$;
create trigger restore_active_primary_discipline after insert or update of active on public.student_disciplines for each row execute function private.restore_active_primary_discipline();
revoke all on function private.restore_active_primary_discipline() from public,anon,authenticated;

create function public.delete_student(p_student uuid,p_confirmation text) returns void
language plpgsql security definer set search_path='' as $$
declare pupil public.students;
begin
 select * into pupil from public.students where id=p_student;
 perform private.assert_access(pupil.organization_id,pupil.location_id,'students');
 -- Match student creation/import lock order; FK checks also serialize new dependants.
 perform 1 from public.locations where id=pupil.location_id for update;
 select * into pupil from public.students where id=p_student for update;
 if pupil.id is null then raise exception 'student_not_found';end if;
 if btrim(p_confirmation) is distinct from pupil.name then raise exception 'student_confirmation_required';end if;
 if exists(select 1 from public.student_contracts where student_id=p_student)
  or exists(select 1 from public.dues where student_id=p_student)
  or exists(select 1 from public.stock_orders where student_id=p_student)
  or exists(select 1 from public.student_opening_positions where student_id=p_student) then raise exception 'student_financial_history';end if;
 if exists(select 1 from public.biometric_consents where student_id=p_student)
  or exists(select 1 from public.biometric_consent_requests where student_id=p_student and signed_at is not null)
  then raise exception 'student_consent_history';end if;
 if exists(select 1 from public.face_references where student_id=p_student and status<>'deleted') then raise exception 'student_face_cleanup';end if;
 -- Freeze the student's independent archive before discipline/history cascades.
 delete from public.student_account_links where student_id=p_student;
 update public.recognition_candidates set student_id=null,confidence=null where student_id=p_student;
 update public.recognition_candidates set reviewed_student_id=null,decision='ignored' where reviewed_student_id=p_student;
 delete from public.face_references where student_id=p_student;
 delete from public.recognition_permissions where student_id=p_student;
 delete from public.attendance_access_checks where student_id=p_student;
 delete from public.attendance_records where student_id=p_student;
 delete from public.billing_incidents where student_id=p_student;
 delete from public.access_exceptions where student_id=p_student;
 delete from public.student_import_rows where student_id=p_student;
 delete from public.students where id=p_student;
 perform private.audit(pupil.organization_id,'student.deleted',p_student::text);
end $$;

revoke all on function public.save_location_details(uuid,uuid,text,text,text),public.student_directory(uuid,uuid,text,text,text,text,boolean,integer),public.remove_student_discipline(uuid,uuid,integer),public.delete_student(uuid,text) from public,anon;
grant execute on function public.save_location_details(uuid,uuid,text,text,text),public.student_directory(uuid,uuid,text,text,text,text,boolean,integer),public.remove_student_discipline(uuid,uuid,integer),public.delete_student(uuid,text) to authenticated;
