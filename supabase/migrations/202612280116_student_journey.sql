-- Compatible with previous clients and signed evidence. Only new decisions
-- record the current terms. Do not edit historical acceptances in place.
alter table public.student_accounts
 drop constraint student_accounts_accepted_version_check,
 add constraint student_accounts_accepted_version_check
 check (accepted_version in ('2026-10-19','2026-12-28-r2'));
alter table public.student_sports_archives
 drop constraint student_sports_archives_accepted_version_check,
 add constraint student_sports_archives_accepted_version_check
 check (accepted_version in ('2026-10-19.2','2026-12-28-r2'));

create or replace function public.retain_student_history(p_student uuid,p_version text,p_locale text) returns void language plpgsql security definer set search_path='' as $$
declare s public.students;
begin
 if not private.verified() or p_version is null or p_version not in ('2026-10-19.2','2026-12-28-r2') or p_locale is null or p_locale not in ('es','en','pt') then raise exception 'access_denied';end if;
 select * into s from public.students where id=p_student for update;
 perform 1 from public.student_account_links where student_id=p_student and user_id=auth.uid() for update;
 if not found or not private.student_is_adult(p_student) then raise exception 'access_denied';end if;
 insert into public.student_sports_archives(user_id,student_id,organization_id,academy,location,accepted_version,accepted_locale)
 select auth.uid(),s.id,s.organization_id,o.name,l.name,p_version,p_locale from public.organizations o,public.locations l where o.id=s.organization_id and l.id=s.location_id
 on conflict(user_id,student_id) do update set frozen_at=null,accepted_at=case when student_sports_archives.frozen_at is not null then now() else student_sports_archives.accepted_at end,
 accepted_version=case when student_sports_archives.frozen_at is not null then excluded.accepted_version else student_sports_archives.accepted_version end,
 accepted_locale=case when student_sports_archives.frozen_at is not null then excluded.accepted_locale else student_sports_archives.accepted_locale end,
 academy=excluded.academy,location=excluded.location;
 if p_version='2026-12-28-r2' then
  insert into public.account_terms_acceptances(user_id,version,scope,locale)
  values(auth.uid(),p_version,'student',p_locale) on conflict do nothing;
 end if;
 perform private.sync_personal_sports(p_student);
 perform private.audit(null,'student_history.retained',p_student::text);
end $$;

-- Keep validation, row locking and the accepted-invitation short circuit in
-- the same transaction as the copy. Older clients may still link without a copy.
create or replace function public.accept_student_account(p_token text,p_version text,p_locale text default 'es') returns uuid language plpgsql security definer set search_path='' as $$
declare i public.student_account_invitations; current_email text; s public.students;
begin
 if not private.verified() or p_token is null or length(p_token)<>64 or p_version is null or p_version not in ('2026-10-19','2026-10-19.2','2026-12-28-r2') or p_locale is null or p_locale not in ('es','en','pt') then raise exception 'student_invitation_invalid';end if;
 select * into i from public.student_account_invitations where token_hash=encode(extensions.digest(p_token,'sha256'),'hex');
 select lower(email) into current_email from auth.users where id=auth.uid();
 if i.id is null or current_email is distinct from i.email then raise exception 'student_invitation_invalid';end if;
 select * into s from public.students where id=i.student_id for update;
 select * into i from public.student_account_invitations where id=i.id for update;
 if i.status='accepted' and i.accepted_by=auth.uid() and exists(select 1 from public.student_account_links where student_id=i.student_id and user_id=auth.uid()) then return i.student_id;end if;
 if not private.student_invitation_valid(i.id) then raise exception 'student_invitation_invalid';end if;
 insert into public.student_accounts(user_id,accepted_version,accepted_locale) values(auth.uid(),case when p_version='2026-10-19.2' then '2026-10-19' else p_version end,p_locale) on conflict(user_id) do nothing;
 insert into public.student_account_links(student_id,user_id) values(i.student_id,auth.uid());
 update public.student_account_invitations set status='accepted',accepted_by=auth.uid() where id=i.id;
 update public.email_outbox set payload='{}',status=case when status='sent' then status else 'cancelled' end where dedupe_key=i.id::text;
 -- A retry exits above. It must not recreate a copy the student later removed.
 if p_version in ('2026-10-19.2','2026-12-28-r2') then
  perform public.retain_student_history(i.student_id,p_version,p_locale);
 end if;
 perform private.audit(s.organization_id,'student_account.accepted',i.student_id::text);return i.student_id;
end $$;

-- Retrying a grant cannot silently reset its 30-day expiry.
create or replace function public.share_student_history(p_source uuid,p_target uuid,p_revoke boolean default false) returns void language plpgsql security definer set search_path='' as $$
declare source_org uuid;target_org uuid;
begin
 if not private.verified() then raise exception 'access_denied';end if;
 perform 1 from public.student_account_links where student_id in(p_source,p_target) order by student_id for update;
 perform 1 from public.student_sports_archives where student_id=p_source and user_id=auth.uid() for update;
 if p_revoke is null then raise exception 'invalid_history_share';end if;
 if p_revoke then delete from public.student_history_shares where source_student=p_source and target_student=p_target and user_id=auth.uid();
 else
  select organization_id into source_org from public.student_sports_archives where student_id=p_source and user_id=auth.uid();
  if source_org is null then select s.organization_id into source_org from public.students s join public.student_account_links a on a.student_id=s.id where s.id=p_source and a.user_id=auth.uid() and private.student_is_adult(s.id);end if;
  select s.organization_id into target_org from public.students s join public.student_account_links a on a.student_id=s.id where s.id=p_target and a.user_id=auth.uid();
  if source_org is null or target_org is null or source_org=target_org or not private.student_is_adult(p_target) then raise exception 'invalid_history_share';end if;
  insert into public.student_history_shares(source_student,target_student,user_id,expires_at) values(p_source,p_target,auth.uid(),now()+interval '30 days')
  on conflict(source_student,target_student) do update set granted_at=now(),expires_at=now()+interval '30 days'
  where student_history_shares.user_id=auth.uid() and student_history_shares.expires_at<=now();
  if not found then return;end if;
 end if;
 perform private.audit(null,case when p_revoke then 'student_history.revoked' else 'student_history.shared' end,p_source::text||':'||p_target::text);
end $$;

-- Keep cancelled classes visible in the timeline but neutral in the totals.
create or replace function public.student_attendance(p_academy uuid default null,p_page integer default 0)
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
  'total',(select count(*) from records),'present',(select count(*) from records where present and session_status<>'cancelled'),
  'absent',(select count(*) from records where not present and session_status<>'cancelled'),
  'cancelled',(select count(*) from records where session_status='cancelled'),
  'items',(select coalesce(jsonb_agg(to_jsonb(page) order by starts_at desc,session_id,student_id),'[]'::jsonb) from page)
 ) into result;
 return result;
end $$;
