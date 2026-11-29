alter table public.student_disciplines add column grade_federation text;
alter table public.student_grade_history add column grade_federation text;
alter table public.student_sports_records add column grade_federation text;

create function private.tenth_degree_federation(p_discipline text,p_grade text,p_degrees integer,p_federation text) returns text
language sql immutable set search_path='' as $$
 select case when public.is_bjj(p_discipline) and public.belt_key(p_grade)='red' and p_degrees=10
  then nullif(regexp_replace(p_federation,'^[[:space:]]+|[[:space:]]+$','','g'),'') end
$$;
revoke all on function private.tenth_degree_federation(text,text,integer,text) from public,anon,authenticated;

create or replace function private.check_belt_degrees() returns trigger language plpgsql set search_path='' as $$
declare key text; low integer=0; high integer=20;
begin
 key=public.belt_key(new.grade);
 new.grade_federation=private.tenth_degree_federation(new.discipline,new.grade,new.degrees,new.grade_federation);
 if public.is_bjj(new.discipline) and key='red' and new.degrees=10 then
  if char_length(new.grade_federation)>120 then raise exception 'invalid_belt_federation';end if;
  if new.grade_federation is null and (tg_op='INSERT' or
    (old.discipline,old.grade,old.degrees,old.grade_since,old.grade_color,old.grade_federation) is distinct from
    (new.discipline,new.grade,new.degrees,new.grade_since,new.grade_color,new.grade_federation)) then
   raise exception 'bjj_tenth_federation_required';
  end if;
 end if;
 if tg_op='UPDATE' and new.grade is not distinct from old.grade and new.degrees=old.degrees and new.discipline=old.discipline then return new;end if;
 if btrim(new.grade)='' then high=0;
 elsif public.is_bjj(new.discipline) then
  if key in ('white','blue','purple','brown') then high=4;
  elsif key='black' then high=6;
  elsif key='red-black' then low=7;high=7;
  elsif key='red-white' then low=8;high=8;
  elsif key='red' then low=9;high=10;
  elsif key is not null then high=11;end if;
 end if;
 if new.degrees is null or new.degrees<low or new.degrees>high then raise exception 'invalid_belt_degrees';end if;
 return new;
end $$;

create or replace function private.log_student_grade() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if tg_op='INSERT' or (old.grade,old.degrees,old.grade_since,old.grade_color,old.grade_federation)
   is distinct from (new.grade,new.degrees,new.grade_since,new.grade_color,new.grade_federation) then
  insert into public.student_grade_history(organization_id,location_id,discipline_id,grade,degrees,effective_on,recorded_by,grade_color,grade_federation)
  values(new.organization_id,new.location_id,new.id,new.grade,new.degrees,new.grade_since,auth.uid(),new.grade_color,new.grade_federation);
 end if;
 return new;
end $$;

drop function public.save_student_discipline(uuid,text,text,integer,date,boolean,integer,text);
create function public.save_student_discipline(p_student uuid,p_discipline text,p_grade text,p_degrees integer,p_since date,p_active boolean,p_revision integer,p_color text default null,p_federation text default null) returns uuid
language plpgsql security definer set search_path='' as $$
declare pupil public.students; sport public.student_disciplines; result uuid; federation text;
begin
 select * into pupil from public.students where id=p_student;
 perform private.assert_access(pupil.organization_id,pupil.location_id,'students');
 select * into pupil from public.students where id=p_student for update;
 if not exists(select 1 from public.organizations where id=pupil.organization_id and btrim(p_discipline)=any(disciplines)) then raise exception 'invalid_discipline';end if;
 if p_since is not null and (p_since>(now() at time zone (select timezone from public.locations where id=pupil.location_id))::date or p_since<date '1900-01-01') then raise exception 'invalid_grade_date';end if;
 select * into sport from public.student_disciplines where student_id=p_student and discipline=btrim(p_discipline) for update;
 federation:=private.tenth_degree_federation(p_discipline,p_grade,p_degrees,coalesce(p_federation,sport.grade_federation));
 if sport.id is not null then
  if (sport.grade,sport.degrees,sport.grade_since,sport.active,sport.grade_color,sport.grade_federation) is not distinct from
   (btrim(p_grade),p_degrees,p_since,p_active,nullif(lower(p_color),''),federation) then return sport.id;end if;
  if sport.revision is distinct from p_revision then raise exception 'stale_student_discipline';end if;
  if sport.discipline=pupil.discipline and not p_active then raise exception 'primary_discipline_required';end if;
  update public.student_disciplines set grade_color=nullif(lower(p_color),''),grade=btrim(p_grade),degrees=p_degrees,grade_since=p_since,
   active=p_active,grade_federation=federation,revision=revision+1,updated_at=now() where id=sport.id returning id into result;
 else
  if p_revision is distinct from 0 then raise exception 'stale_student_discipline';end if;
  insert into public.student_disciplines(organization_id,location_id,student_id,discipline,grade,degrees,grade_since,active,grade_color,grade_federation)
  values(pupil.organization_id,pupil.location_id,p_student,btrim(p_discipline),btrim(p_grade),p_degrees,p_since,p_active,nullif(lower(p_color),''),federation) returning id into result;
 end if;
 if pupil.discipline=btrim(p_discipline) then update public.students set grade=btrim(p_grade) where id=p_student and grade is distinct from btrim(p_grade);end if;
 perform private.audit(pupil.organization_id,'student.discipline_saved',result::text);
 return result;
end $$;

drop function public.create_student_with_invitation(uuid,uuid,uuid,text,text,text,date,text,text,integer,text,text);
drop function public.save_student_details(uuid,uuid,uuid,text,text,text,boolean,date,text,text,integer);
create function public.save_student_details(p_org uuid,p_location uuid,p_id uuid,p_name text,p_discipline text,p_grade text,p_active boolean,p_birth_date date,p_identity text,p_color text default null,p_degrees integer default null,p_federation text default null) returns uuid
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
  update public.student_disciplines set grade_color=nullif(lower(p_color),''),degrees=coalesce(p_degrees,degrees),grade_federation=p_federation
   where student_id=p_id and discipline=p_discipline returning id into sport;
  -- Keep the final baseline for a new student.
  delete from public.student_grade_history where discipline_id=sport and id<>(select max(id) from public.student_grade_history where discipline_id=sport);
 end if;
 return p_id;
end $$;

create function public.create_student_with_invitation(
 p_org uuid,p_location uuid,p_id uuid,p_name text,p_discipline text,p_grade text,
 p_birth_date date default null,p_identity text default '',p_color text default null,
 p_degrees integer default 0,p_email text default '',p_locale text default 'es',p_federation text default null
) returns jsonb language plpgsql security definer set search_path='' as $$
declare pupil public.students; invitation public.student_account_invitations; invitation_id uuid; recipient text=lower(btrim(coalesce(p_email,'')));
begin
 perform private.assert_access(p_org,p_location,'students');
 if p_locale is null or p_locale not in ('es','en','pt') then raise exception 'invalid_locale';end if;
 perform 1 from public.locations where id=p_location and organization_id=p_org and active for update;
 if not found then raise exception 'invalid_location';end if;
 select * into pupil from public.students where id=p_id for update;
 if found then
  if pupil.organization_id<>p_org or pupil.location_id<>p_location then raise exception 'access_denied' using errcode='42501';end if;
  if recipient<>'' then
   select * into invitation from public.student_account_invitations i where i.student_id=p_id
    and i.invited_by=auth.uid() and i.email=recipient
    and ((i.status='pending' and private.student_invitation_valid(i.id))
     or (i.status='accepted' and exists(select 1 from public.student_account_links a where a.student_id=p_id and a.user_id=i.accepted_by)))
    order by i.created_at desc limit 1;
   if not found then raise exception 'student_creation_conflict';end if;
  end if;
 else
  perform public.save_student_details(p_org,p_location,p_id,p_name,p_discipline,p_grade,true,p_birth_date,p_identity,p_color,p_degrees,p_federation);
  if recipient<>'' then
   invitation_id=public.invite_student_account(p_id,recipient,p_locale);
   select * into invitation from public.student_account_invitations where id=invitation_id;
  end if;
 end if;
 return jsonb_build_object('student_id',p_id,'invitation_id',invitation.id,'invitation_status',invitation.status,
  'invitation_sent',exists(select 1 from public.email_outbox where dedupe_key=invitation.id::text and status='sent'));
end $$;

revoke all on function public.save_student_discipline(uuid,text,text,integer,date,boolean,integer,text,text),
 public.save_student_details(uuid,uuid,uuid,text,text,text,boolean,date,text,text,integer,text),
 public.create_student_with_invitation(uuid,uuid,uuid,text,text,text,date,text,text,integer,text,text,text) from public,anon;
grant execute on function public.save_student_discipline(uuid,text,text,integer,date,boolean,integer,text,text),
 public.save_student_details(uuid,uuid,uuid,text,text,text,boolean,date,text,text,integer,text),
 public.create_student_with_invitation(uuid,uuid,uuid,text,text,text,date,text,text,integer,text,text,text) to authenticated;

create or replace function private.sync_personal_sports(p_student uuid) returns void language plpgsql security definer set search_path='' as $$
declare actor uuid;
begin
 select user_id into actor from public.student_account_links where student_id=p_student for update;
 if actor is null or not private.student_is_adult(p_student) then return;end if;
 perform 1 from public.student_sports_archives where user_id=actor and student_id=p_student and frozen_at is null for update;
 if not found then return;end if;
 insert into public.student_sports_records(user_id,student_id,id,academy,location,discipline,grade,degrees,color,effective_on,recorded_at,professor,confirmed_at,grade_federation)
 select actor,s.id,h.id,o.name,l.name,d.discipline,h.grade,h.degrees,h.grade_color,h.effective_on,h.recorded_at,a.professor_name,a.confirmed_at,h.grade_federation
 from public.students s join public.organizations o on o.id=s.organization_id join public.locations l on l.id=s.location_id
 join public.student_disciplines d on d.student_id=s.id join public.student_grade_history h on h.discipline_id=d.id
 left join public.student_grade_attestations a on a.history_id=h.id and a.revoked_at is null where s.id=p_student
 on conflict(user_id,student_id,id) do update set academy=excluded.academy,location=excluded.location,discipline=excluded.discipline,
 grade=excluded.grade,degrees=excluded.degrees,color=excluded.color,effective_on=excluded.effective_on,professor=excluded.professor,confirmed_at=excluded.confirmed_at,
 grade_federation=excluded.grade_federation,withdrawn_at=null,captured_at=now()
 where (student_sports_records.academy,student_sports_records.location,student_sports_records.discipline,student_sports_records.grade,student_sports_records.degrees,student_sports_records.color,student_sports_records.effective_on,student_sports_records.professor,student_sports_records.confirmed_at,student_sports_records.grade_federation,student_sports_records.withdrawn_at)
 is distinct from (excluded.academy,excluded.location,excluded.discipline,excluded.grade,excluded.degrees,excluded.color,excluded.effective_on,excluded.professor,excluded.confirmed_at,excluded.grade_federation,null::timestamptz);
end $$;

create or replace function public.student_sports_history(p_target uuid default null,p_page integer default 0) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare recipient public.students;result jsonb;actor uuid;
begin
 if not private.verified() or p_page is null or p_page<0 or p_page>10000 then raise exception 'access_denied';end if;
 actor:=auth.uid();
 if p_target is not null then
  select * into recipient from public.students where id=p_target;
  perform private.assert_access(recipient.organization_id,recipient.location_id,'read',false);
  select user_id into actor from public.student_account_links where student_id=p_target;
 end if;
 with sources as (
  select student_id from public.student_account_links where user_id=actor and private.student_is_adult(student_id)
  union select student_id from public.student_sports_archives where user_id=actor
 ), permitted as (
  select student_id from sources where p_target is null or (private.student_is_adult(p_target) and exists(select 1 from public.student_history_shares sh where sh.source_student=sources.student_id and sh.target_student=p_target and sh.user_id=actor and sh.expires_at>now()))
 ), history as (
  select r.id,r.student_id,r.academy,r.location,r.discipline,r.grade,r.degrees,r.color,r.effective_on,r.recorded_at,r.professor,r.confirmed_at,r.withdrawn_at,r.captured_at,a.frozen_at,r.grade_federation
  from permitted p join public.student_sports_archives a on a.student_id=p.student_id and a.user_id=actor
  join public.student_sports_records r on r.student_id=a.student_id and r.user_id=a.user_id
  union all
  select h.id,s.id,o.name,l.name,d.discipline,h.grade,h.degrees,h.grade_color,h.effective_on,h.recorded_at,att.professor_name,att.confirmed_at,null::timestamptz,null::timestamptz,null::timestamptz,h.grade_federation
  from permitted p join public.students s on s.id=p.student_id join public.student_disciplines d on d.student_id=s.id
  join public.student_grade_history h on h.discipline_id=d.id join public.organizations o on o.id=s.organization_id join public.locations l on l.id=s.location_id
  left join public.student_grade_attestations att on att.history_id=h.id and att.revoked_at is null
  where not exists(select 1 from public.student_sports_archives a where a.student_id=s.id and a.user_id=actor)
 ) select jsonb_build_object('total',(select count(*) from history),'items',coalesce((select jsonb_agg(to_jsonb(r) order by r.recorded_at desc,r.id desc) from(select * from history order by recorded_at desc,id desc limit 30 offset p_page*30) r),'[]'::jsonb)) into result;
 return result;
end $$;

do $$
declare definition text:=pg_get_functiondef('private.export_organization_before_students(uuid,text,integer)'::regprocedure);
begin
 if strpos(definition,'"grade","grade_color","degrees"')=0 then raise exception 'belt_export_definition_changed';end if;
 execute replace(definition,'"grade","grade_color","degrees"','"grade","grade_color","grade_federation","degrees"');
end $$;
