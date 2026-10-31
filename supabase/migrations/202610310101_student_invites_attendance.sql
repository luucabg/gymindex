-- A new profile and its optional invitation commit together. Replays reuse the
-- original invitation and never overwrite a profile after its initial creation.
create function public.create_student_with_invitation(
 p_org uuid,p_location uuid,p_id uuid,p_name text,p_discipline text,p_grade text,
 p_birth_date date default null,p_identity text default '',p_color text default null,
 p_degrees integer default 0,p_email text default '',p_locale text default 'es'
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
  perform public.save_student_details(p_org,p_location,p_id,p_name,p_discipline,p_grade,true,p_birth_date,p_identity,p_color,p_degrees);
  if recipient<>'' then
   invitation_id=public.invite_student_account(p_id,recipient,p_locale);
   select * into invitation from public.student_account_invitations where id=invitation_id;
  end if;
 end if;
 return jsonb_build_object('student_id',p_id,'invitation_id',invitation.id,'invitation_status',invitation.status,
  'invitation_sent',exists(select 1 from public.email_outbox where dedupe_key=invitation.id::text and status='sent'));
end $$;

-- Personal, read-only projection. A sharing grant or staff role never grants
-- access to another person's attendance, and revoking a link takes effect now.
create function public.student_attendance(p_academy uuid default null,p_page integer default 0)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare result jsonb;
begin
 if not private.verified() then raise exception 'access_denied' using errcode='42501';end if;
 with own as materialized (
  select s.id,s.organization_id from public.student_account_links a join public.students s on s.id=a.student_id
  where a.user_id=auth.uid() and private.student_is_adult(s.id)
 ), records as materialized (
  select ar.student_id,cs.id as session_id,cs.title,cs.discipline,cs.starts_at,cs.duration_minutes,
   cs.status as session_status,ar.present,o.name as academy,l.name as location,l.timezone
  from own join public.attendance_records ar on ar.student_id=own.id and ar.organization_id=own.organization_id
  join public.class_sessions cs on cs.id=ar.session_id and cs.organization_id=ar.organization_id and cs.location_id=ar.location_id
  join public.organizations o on o.id=own.organization_id
  join public.locations l on l.id=cs.location_id and l.organization_id=cs.organization_id
  where p_academy is null or own.organization_id=p_academy
 ), page as (
  select * from records order by starts_at desc,session_id,student_id
  limit 30 offset greatest(0,least(coalesce(p_page,0),10000))*30
 )
 select jsonb_build_object(
  'academies',(select coalesce(jsonb_agg(jsonb_build_object('id',o.id,'name',o.name) order by o.name,o.id),'[]'::jsonb)
   from public.organizations o where o.id in(select organization_id from own)),
  'total',(select count(*) from records),'present',(select count(*) from records where present),
  'absent',(select count(*) from records where not present),
  'items',(select coalesce(jsonb_agg(to_jsonb(page) order by starts_at desc,session_id,student_id),'[]'::jsonb) from page)
 ) into result;
 return result;
end $$;

revoke all on function public.create_student_with_invitation(uuid,uuid,uuid,text,text,text,date,text,text,integer,text,text),public.student_attendance(uuid,integer) from public,anon;
grant execute on function public.create_student_with_invitation(uuid,uuid,uuid,text,text,text,date,text,text,integer,text,text),public.student_attendance(uuid,integer) to authenticated;
