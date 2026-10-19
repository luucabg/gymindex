-- Student-requested copies are owned by the personal account, not by a tenant.
-- No backfill: existing students must explicitly request independent retention.
create table public.student_sports_archives (
 user_id uuid not null references public.student_accounts(user_id) on delete cascade,
 student_id uuid not null, organization_id uuid not null, academy text not null, location text not null,
 accepted_version text not null check(accepted_version='2026-10-19.2'),
 accepted_locale text not null check(accepted_locale in ('es','en','pt')),
 accepted_at timestamptz not null default now(), frozen_at timestamptz,
 primary key(user_id,student_id)
);
create index student_sports_archives_source on public.student_sports_archives(student_id);
create table public.student_sports_records (
 user_id uuid not null, student_id uuid not null, id bigint not null,
 academy text not null, location text not null, discipline text not null,
 grade text not null, degrees integer not null, color text, effective_on date, recorded_at timestamptz not null,
 professor text, confirmed_at timestamptz, withdrawn_at timestamptz,
 captured_at timestamptz not null default now(),
 primary key(user_id,student_id,id),
 foreign key(user_id,student_id) references public.student_sports_archives(user_id,student_id) on delete cascade
);
create index student_sports_records_history on public.student_sports_records(user_id,recorded_at desc,id desc);
alter table public.student_sports_archives enable row level security;
alter table public.student_sports_records enable row level security;
revoke all on public.student_sports_archives,public.student_sports_records from public,anon,authenticated;
-- All reads use the limited RPC projection; no tenant gets access to these tables.
alter table public.student_history_shares drop constraint student_history_shares_source_student_fkey;

create function private.sync_personal_sports(p_student uuid) returns void language plpgsql security definer set search_path='' as $$
declare actor uuid;
begin
 select user_id into actor from public.student_account_links where student_id=p_student for update;
 if actor is null or not private.student_is_adult(p_student) then return;end if;
 perform 1 from public.student_sports_archives where user_id=actor and student_id=p_student and frozen_at is null for update;
 if not found then return;end if;
 insert into public.student_sports_records(user_id,student_id,id,academy,location,discipline,grade,degrees,color,effective_on,recorded_at,professor,confirmed_at)
 select actor,s.id,h.id,o.name,l.name,d.discipline,h.grade,h.degrees,h.grade_color,h.effective_on,h.recorded_at,a.professor_name,a.confirmed_at
 from public.students s join public.organizations o on o.id=s.organization_id join public.locations l on l.id=s.location_id
 join public.student_disciplines d on d.student_id=s.id join public.student_grade_history h on h.discipline_id=d.id
 left join public.student_grade_attestations a on a.history_id=h.id and a.revoked_at is null where s.id=p_student
 on conflict(user_id,student_id,id) do update set academy=excluded.academy,location=excluded.location,discipline=excluded.discipline,
 grade=excluded.grade,degrees=excluded.degrees,color=excluded.color,effective_on=excluded.effective_on,professor=excluded.professor,confirmed_at=excluded.confirmed_at,
 withdrawn_at=null,captured_at=now()
 where (student_sports_records.academy,student_sports_records.location,student_sports_records.discipline,student_sports_records.grade,student_sports_records.degrees,student_sports_records.color,student_sports_records.effective_on,student_sports_records.professor,student_sports_records.confirmed_at,student_sports_records.withdrawn_at)
 is distinct from (excluded.academy,excluded.location,excluded.discipline,excluded.grade,excluded.degrees,excluded.color,excluded.effective_on,excluded.professor,excluded.confirmed_at,null::timestamptz);
end $$;

create function public.retain_student_history(p_student uuid,p_version text,p_locale text) returns void language plpgsql security definer set search_path='' as $$
declare s public.students;
begin
 if not private.verified() or p_version is distinct from '2026-10-19.2' or p_locale is null or p_locale not in ('es','en','pt') then raise exception 'access_denied';end if;
 select * into s from public.students where id=p_student for update;
 perform 1 from public.student_account_links where student_id=p_student and user_id=auth.uid() for update;
 if not found or not private.student_is_adult(p_student) then raise exception 'access_denied';end if;
 insert into public.student_sports_archives(user_id,student_id,organization_id,academy,location,accepted_version,accepted_locale)
 select auth.uid(),s.id,s.organization_id,o.name,l.name,p_version,p_locale from public.organizations o,public.locations l where o.id=s.organization_id and l.id=s.location_id
 on conflict(user_id,student_id) do update set frozen_at=null,accepted_at=case when student_sports_archives.frozen_at is not null then now() else student_sports_archives.accepted_at end,
 academy=excluded.academy,location=excluded.location;
 perform private.sync_personal_sports(p_student);
 perform private.audit(null,'student_history.retained',p_student::text);
end $$;

-- Keep old clients compatible without treating their old acceptance as permission to copy.
alter function public.accept_student_account(text,text,text) set schema private;
alter function private.accept_student_account(text,text,text) rename to accept_student_account_v74;
revoke all on function private.accept_student_account_v74(text,text,text) from public,anon,authenticated;
create function public.accept_student_account(p_token text,p_version text,p_locale text default 'es') returns uuid language plpgsql security definer set search_path='' as $$
declare student uuid;
begin
 if p_version not in ('2026-10-19','2026-10-19.2') or p_version is null then raise exception 'student_invitation_invalid';end if;
 student:=private.accept_student_account_v74(p_token,'2026-10-19',p_locale);
 if p_version='2026-10-19.2' then perform public.retain_student_history(student,p_version,p_locale);end if;
 return student;
end $$;

create function private.freeze_personal_sports() returns trigger language plpgsql security definer set search_path='' as $$
begin
 update public.student_sports_archives set frozen_at=coalesce(frozen_at,now()) where student_id=old.student_id and user_id=old.user_id;
 delete from public.student_history_shares where user_id=old.user_id and (source_student=old.student_id or target_student=old.student_id);
 return old;
end $$;
create trigger student_history_freeze before delete on public.student_account_links for each row execute function private.freeze_personal_sports();

create function private.capture_personal_sports() returns trigger language plpgsql security definer set search_path='' as $$
declare student uuid; history bigint;
begin
 if tg_table_name='student_grade_history' then
  if tg_op='DELETE' then
   -- A deliberately removed individual entry is marked withdrawn. Tenant or
   -- discipline cascades retain the last snapshot without false withdrawals.
   update public.student_sports_records r set withdrawn_at=now(),professor=null,confirmed_at=null,captured_at=now()
   where r.id=old.id and exists(select 1 from public.student_sports_archives ar where ar.user_id=r.user_id and ar.student_id=r.student_id and ar.frozen_at is null) and exists(select 1 from public.student_grade_history h join public.student_disciplines d on d.id=h.discipline_id
    join public.students s on s.id=d.student_id join public.organizations o on o.id=s.organization_id
    join public.student_account_links a on a.student_id=s.id and a.user_id=r.user_id where h.id=old.id);
   return old;
  end if;
  if tg_op='UPDATE' and (old.grade,old.degrees,old.grade_color,old.effective_on) is distinct from (new.grade,new.degrees,new.grade_color,new.effective_on) then
   update public.student_grade_attestations set revoked_at=now(),revoked_by=auth.uid() where history_id=new.id and revoked_at is null;
  end if;
  select student_id into student from public.student_disciplines where id=new.discipline_id;
 else
  history:=case when tg_op='DELETE' then old.history_id else new.history_id end;
  select d.student_id into student from public.student_grade_history h join public.student_disciplines d on d.id=h.discipline_id where h.id=history;
 end if;
 if student is not null then perform private.sync_personal_sports(student);end if;
 return null;
end $$;
create trigger personal_history_capture after insert or update on public.student_grade_history for each row execute function private.capture_personal_sports();
create trigger personal_history_withdraw before delete on public.student_grade_history for each row execute function private.capture_personal_sports();
create trigger personal_attestation_capture after insert or update or delete on public.student_grade_attestations for each row execute function private.capture_personal_sports();

create or replace function private.check_student_account_age() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if not private.student_is_adult(new.student_id) then
  delete from public.student_account_links where student_id=new.student_id;
  delete from public.student_sports_archives where student_id=new.student_id;
 end if;return new;
end $$;

create function public.forget_student_history(p_student uuid) returns void language plpgsql security definer set search_path='' as $$
begin
 if not private.verified() then raise exception 'access_denied';end if;
 perform 1 from public.student_account_links where student_id=p_student and user_id=auth.uid() for update;
 perform 1 from public.student_sports_archives where student_id=p_student and user_id=auth.uid() for update;
 if not found then raise exception 'access_denied';end if;
 delete from public.student_history_shares where source_student=p_student and user_id=auth.uid();
 delete from public.student_sports_archives where student_id=p_student and user_id=auth.uid();
 perform private.audit(null,'student_history.forgotten',p_student::text);
end $$;

create or replace function public.share_student_history(p_source uuid,p_target uuid,p_revoke boolean default false) returns void language plpgsql security definer set search_path='' as $$
declare source_org uuid;target_org uuid;
begin
 if not private.verified() then raise exception 'access_denied';end if;
 perform 1 from public.student_account_links where student_id in(p_source,p_target) order by student_id for update;
 perform 1 from public.student_sports_archives where student_id=p_source and user_id=auth.uid() for update;
 if p_revoke then delete from public.student_history_shares where source_student=p_source and target_student=p_target and user_id=auth.uid();
 else
  select organization_id into source_org from public.student_sports_archives where student_id=p_source and user_id=auth.uid();
  if source_org is null then select s.organization_id into source_org from public.students s join public.student_account_links a on a.student_id=s.id where s.id=p_source and a.user_id=auth.uid() and private.student_is_adult(s.id);end if;
  select s.organization_id into target_org from public.students s join public.student_account_links a on a.student_id=s.id where s.id=p_target and a.user_id=auth.uid();
  if source_org is null or target_org is null or source_org=target_org or not private.student_is_adult(p_target) then raise exception 'invalid_history_share';end if;
  insert into public.student_history_shares(source_student,target_student,user_id,expires_at) values(p_source,p_target,auth.uid(),now()+interval '30 days')
  on conflict(source_student,target_student) do update set granted_at=now(),expires_at=now()+interval '30 days';
 end if;
 perform private.audit(null,case when p_revoke then 'student_history.revoked' else 'student_history.shared' end,p_source::text||':'||p_target::text);
end $$;

alter function public.student_account_home() set schema private;
alter function private.student_account_home() rename to student_account_home_v74;
revoke all on function private.student_account_home_v74() from public,anon,authenticated;
create function public.student_account_home() returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
 return private.student_account_home_v74()||jsonb_build_object('archives',coalesce((select jsonb_agg(jsonb_build_object(
 'student_id',a.student_id,'organization_id',a.organization_id,'academy',a.academy,'location',a.location,'frozen_at',a.frozen_at,'accepted_at',a.accepted_at,
 'records',(select count(*) from public.student_sports_records r where r.user_id=a.user_id and r.student_id=a.student_id)) order by a.accepted_at,a.student_id)
 from public.student_sports_archives a where a.user_id=auth.uid()),'[]'::jsonb));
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
  select r.id,r.student_id,r.academy,r.location,r.discipline,r.grade,r.degrees,r.color,r.effective_on,r.recorded_at,r.professor,r.confirmed_at,r.withdrawn_at,r.captured_at,a.frozen_at
  from permitted p join public.student_sports_archives a on a.student_id=p.student_id and a.user_id=actor
  join public.student_sports_records r on r.student_id=a.student_id and r.user_id=a.user_id
  union all
  select h.id,s.id,o.name,l.name,d.discipline,h.grade,h.degrees,h.grade_color,h.effective_on,h.recorded_at,att.professor_name,att.confirmed_at,null::timestamptz,null::timestamptz,null::timestamptz
  from permitted p join public.students s on s.id=p.student_id join public.student_disciplines d on d.student_id=s.id
  join public.student_grade_history h on h.discipline_id=d.id join public.organizations o on o.id=s.organization_id join public.locations l on l.id=s.location_id
  left join public.student_grade_attestations att on att.history_id=h.id and att.revoked_at is null
  where not exists(select 1 from public.student_sports_archives a where a.student_id=s.id and a.user_id=actor)
 ) select jsonb_build_object('total',(select count(*) from history),'items',coalesce((select jsonb_agg(to_jsonb(r) order by r.recorded_at desc,r.id desc) from(select * from history order by recorded_at desc,id desc limit 30 offset p_page*30) r),'[]'::jsonb)) into result;
 return result;
end $$;

revoke all on function private.sync_personal_sports(uuid),private.freeze_personal_sports(),private.capture_personal_sports() from public,anon,authenticated;
revoke all on function public.retain_student_history(uuid,text,text),public.forget_student_history(uuid),public.accept_student_account(text,text,text),public.student_account_home() from public,anon;
grant execute on function public.retain_student_history(uuid,text,text),public.forget_student_history(uuid),public.accept_student_account(text,text,text),public.student_account_home() to authenticated;
