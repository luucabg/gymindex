-- A personal login never becomes an administrative membership. Only explicit,
-- short-lived sharing grants allow a projected sports history across tenants.
create table public.student_accounts (
 user_id uuid primary key references auth.users(id) on delete cascade,
 accepted_version text not null check(accepted_version='2026-10-19'),
 accepted_locale text not null check(accepted_locale in ('es','en','pt')),
 accepted_at timestamptz not null default now()
);
create table public.student_account_links (
 student_id uuid primary key references public.students(id) on delete cascade,
 user_id uuid not null references public.student_accounts(user_id) on delete cascade,
 linked_at timestamptz not null default now()
);
create index student_account_links_user on public.student_account_links(user_id,student_id);
create table public.student_account_invitations (
 id uuid primary key default gen_random_uuid(),
 student_id uuid not null references public.students(id) on delete cascade,
 email text not null, token_hash text not null unique,
 invited_by uuid not null references auth.users(id),
 status text not null default 'pending' check(status in ('pending','accepted','revoked')),
 accepted_by uuid references auth.users(id),
 created_at timestamptz not null default now(), expires_at timestamptz not null default now()+interval '7 days'
);
create index student_account_invites_student on public.student_account_invitations(student_id,created_at desc);
create table public.student_history_shares (
 source_student uuid not null references public.student_account_links(student_id) on delete cascade,
 target_student uuid not null references public.student_account_links(student_id) on delete cascade,
 user_id uuid not null references public.student_accounts(user_id) on delete cascade,
 granted_at timestamptz not null default now(), expires_at timestamptz not null,
 primary key(source_student,target_student), check(source_student<>target_student)
);
create index student_history_shares_target on public.student_history_shares(target_student,expires_at);
create index student_history_shares_user on public.student_history_shares(user_id);
create table public.student_grade_attestations (
 id uuid primary key default gen_random_uuid(), history_id bigint not null references public.student_grade_history(id) on delete cascade,
 professor_name text not null check(length(btrim(professor_name)) between 2 and 120),
 confirmed_by uuid not null references auth.users(id), confirmed_at timestamptz not null default now(),
 revoked_at timestamptz, revoked_by uuid references auth.users(id)
);
create unique index student_grade_attestation_current on public.student_grade_attestations(history_id) where revoked_at is null;
alter table public.student_accounts enable row level security;
alter table public.student_account_links enable row level security;
alter table public.student_account_invitations enable row level security;
alter table public.student_history_shares enable row level security;
alter table public.student_grade_attestations enable row level security;
revoke all on public.student_accounts,public.student_account_links,public.student_account_invitations,public.student_history_shares,public.student_grade_attestations from anon,authenticated;
grant select on public.student_accounts,public.student_account_links to authenticated;
create policy student_account_self on public.student_accounts for select to authenticated using(user_id=(select auth.uid()) and private.verified());
create policy student_links_self on public.student_account_links for select to authenticated using(user_id=(select auth.uid()) and private.verified());

create function private.student_is_adult(p_student uuid) returns boolean language sql stable security definer set search_path='' as $$
 select coalesce((select p.birth_date<=((now() at time zone l.timezone)::date-interval '18 years')::date
 from public.student_profiles p join public.students s on s.id=p.student_id join public.locations l on l.id=s.location_id where s.id=p_student),false);
$$;
create function private.student_invitation_valid(p_id uuid) returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.student_account_invitations i join public.students s on s.id=i.student_id
 where i.id=p_id and i.status='pending' and i.expires_at>now() and private.student_is_adult(s.id)
 and private.actor_can_access(i.invited_by,s.organization_id,s.location_id,'students')
 and not exists(select 1 from public.student_account_links where student_id=s.id));
$$;

create function public.invite_student_account(p_student uuid,p_email text,p_locale text) returns uuid language plpgsql security definer set search_path='' as $$
declare s public.students; token text; invitation uuid; academy text;
begin
 select * into s from public.students where id=p_student for update;
 perform private.assert_access(s.organization_id,s.location_id,'students');
 if not private.student_is_adult(s.id) then raise exception 'adult_birth_date_required';end if;
 if exists(select 1 from public.student_account_links where student_id=s.id) then raise exception 'student_already_linked';end if;
 if p_locale not in ('es','en','pt') or p_locale is null or p_email is null or length(p_email)>254 or p_email !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' then raise exception 'invalid_email';end if;
 perform pg_advisory_xact_lock(927031);
 if (select count(*) from public.student_account_invitations where invited_by=auth.uid() and created_at>now()-interval '1 hour')>=10
 or exists(select 1 from public.student_account_invitations where student_id=s.id and created_at>now()-interval '1 minute')
 or (select count(*) from public.email_outbox where recipient not like '%.test' and created_at>now()-interval '1 day')>=80 then raise exception 'rate_limited';end if;
 update public.email_outbox set payload='{}',status='cancelled' where dedupe_key in(select id::text from public.student_account_invitations where student_id=s.id and status='pending') and status<>'sent';
 update public.student_account_invitations set status='revoked' where student_id=s.id and status='pending';
 token:=encode(extensions.gen_random_bytes(32),'hex');
 insert into public.student_account_invitations(student_id,email,token_hash,invited_by) values(s.id,lower(btrim(p_email)),encode(extensions.digest(token,'sha256'),'hex'),auth.uid()) returning id into invitation;
 select name into academy from public.organizations where id=s.organization_id;
 insert into public.email_outbox(organization_id,recipient,template,payload,dedupe_key)
 values(s.organization_id,lower(btrim(p_email)),'student_invitation',jsonb_build_object('token',token,'invitation_id',invitation,'locale',p_locale,'academy',academy,'expires',now()+interval '7 days'),invitation::text);
 perform private.audit(s.organization_id,'student_account.invited',s.id::text);return invitation;
end $$;

create function public.student_invitation_preview(p_token text) returns table(student_name text,academy_name text,location_name text) language sql stable security definer set search_path='' as $$
 select s.name,o.name,l.name from public.student_account_invitations i join public.students s on s.id=i.student_id
 join public.organizations o on o.id=s.organization_id join public.locations l on l.id=s.location_id join auth.users u on u.id=auth.uid()
 where private.verified() and length(p_token)=64 and i.token_hash=encode(extensions.digest(p_token,'sha256'),'hex')
 and lower(u.email)=i.email and private.student_invitation_valid(i.id);
$$;
create function public.accept_student_account(p_token text,p_version text,p_locale text default 'es') returns uuid language plpgsql security definer set search_path='' as $$
declare i public.student_account_invitations; current_email text; s public.students;
begin
 if not private.verified() or p_token is null or length(p_token)<>64 or p_version is distinct from '2026-10-19' or p_locale is null or p_locale not in ('es','en','pt') then raise exception 'student_invitation_invalid';end if;
 select * into i from public.student_account_invitations where token_hash=encode(extensions.digest(p_token,'sha256'),'hex');
 select lower(email) into current_email from auth.users where id=auth.uid();
 if i.id is null or current_email is distinct from i.email then raise exception 'student_invitation_invalid';end if;
 select * into s from public.students where id=i.student_id for update;
 select * into i from public.student_account_invitations where id=i.id for update;
 if i.status='accepted' and i.accepted_by=auth.uid() and exists(select 1 from public.student_account_links where student_id=i.student_id and user_id=auth.uid()) then return i.student_id;end if;
 if not private.student_invitation_valid(i.id) then raise exception 'student_invitation_invalid';end if;
 insert into public.student_accounts(user_id,accepted_version,accepted_locale) values(auth.uid(),p_version,p_locale) on conflict(user_id) do nothing;
 insert into public.student_account_links(student_id,user_id) values(i.student_id,auth.uid());
 update public.student_account_invitations set status='accepted',accepted_by=auth.uid() where id=i.id;
 update public.email_outbox set payload='{}',status=case when status='sent' then status else 'cancelled' end where dedupe_key=i.id::text;
 perform private.audit(s.organization_id,'student_account.accepted',i.student_id::text);return i.student_id;
end $$;

create function public.revoke_student_invitation(p_id uuid) returns void language plpgsql security definer set search_path='' as $$
declare i public.student_account_invitations;s public.students;
begin
 select * into i from public.student_account_invitations where id=p_id for update;select * into s from public.students where id=i.student_id;
 perform private.assert_access(s.organization_id,s.location_id,'students',false);
 update public.student_account_invitations set status='revoked' where id=p_id and status='pending';
 update public.email_outbox set payload='{}',status=case when status='sent' then status else 'cancelled' end where dedupe_key=p_id::text;
 perform private.audit(s.organization_id,'student_account.invitation_revoked',s.id::text);
end $$;
create function public.disconnect_student_account(p_student uuid) returns void language plpgsql security definer set search_path='' as $$
declare s public.students;
begin
 if not private.verified() then raise exception 'access_denied';end if;
 select * into s from public.students where id=p_student for update;
 if not exists(select 1 from public.student_account_links where student_id=p_student and user_id=auth.uid()) then perform private.assert_access(s.organization_id,s.location_id,'students',false);end if;
 delete from public.student_account_links where student_id=p_student;
 perform private.audit(s.organization_id,'student_account.disconnected',p_student::text);
end $$;
create function public.close_student_account() returns void language plpgsql security definer set search_path='' as $$
begin
 if not private.verified() then raise exception 'access_denied';end if;
 delete from public.student_accounts where user_id=auth.uid();
 perform private.audit(null,'student_account.closed',auth.uid()::text);
end $$;

create function public.share_student_history(p_source uuid,p_target uuid,p_revoke boolean default false) returns void language plpgsql security definer set search_path='' as $$
declare source_org uuid;target_org uuid;
begin
 if not private.verified() then raise exception 'access_denied';end if;
 -- Serialize share/disconnect so revocation cannot race with a new grant.
 perform 1 from public.student_account_links where student_id in(p_source,p_target) order by student_id for update;
 if p_revoke then delete from public.student_history_shares where source_student=p_source and target_student=p_target and user_id=auth.uid();
 else
  select s.organization_id into source_org from public.students s join public.student_account_links l on l.student_id=s.id where s.id=p_source and l.user_id=auth.uid();
  select s.organization_id into target_org from public.students s join public.student_account_links l on l.student_id=s.id where s.id=p_target and l.user_id=auth.uid();
  if source_org is null or target_org is null or source_org=target_org or not private.student_is_adult(p_source) or not private.student_is_adult(p_target) then raise exception 'invalid_history_share';end if;
  insert into public.student_history_shares(source_student,target_student,user_id,expires_at) values(p_source,p_target,auth.uid(),now()+interval '30 days')
  on conflict(source_student,target_student) do update set granted_at=now(),expires_at=now()+interval '30 days';
 end if;
 perform private.audit(null,case when p_revoke then 'student_history.revoked' else 'student_history.shared' end,p_source::text||':'||p_target::text);
end $$;

create function public.student_account_home() returns jsonb language plpgsql stable security definer set search_path='' as $$
declare result jsonb;
begin
 if not private.verified() then raise exception 'access_denied';end if;
 select jsonb_build_object('enabled',exists(select 1 from public.student_accounts where user_id=auth.uid()),
 'academies',coalesce((select jsonb_agg(jsonb_build_object('student_id',s.id,'organization_id',o.id,'academy',o.name,'location',l.name,'name',s.name,'active',s.active,'linked_at',a.linked_at,
 'sports',coalesce((select jsonb_agg(jsonb_build_object('discipline',d.discipline,'grade',d.grade,'degrees',d.degrees,'color',d.grade_color,'since',d.grade_since,'active',d.active) order by d.discipline) from public.student_disciplines d where d.student_id=s.id),'[]'::jsonb)) order by o.name,l.name,s.id)
 from public.student_account_links a join public.students s on s.id=a.student_id join public.organizations o on o.id=s.organization_id join public.locations l on l.id=s.location_id where a.user_id=auth.uid() and private.student_is_adult(s.id)),'[]'::jsonb),
 'shares',coalesce((select jsonb_agg(jsonb_build_object('source',source_student,'target',target_student,'expires',expires_at)) from public.student_history_shares where user_id=auth.uid() and expires_at>now()),'[]'::jsonb)) into result;
 return result;
end $$;

-- Deliberately projected: no student names, DOB, identity, contact, billing,
-- notes, staff account IDs, photos or biometrics cross an academy boundary.
create function public.student_sports_history(p_target uuid default null,p_page integer default 0) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare recipient public.students;result jsonb; actor uuid;
begin
 if not private.verified() or p_page is null or p_page<0 or p_page>10000 then raise exception 'access_denied';end if;
 actor:=auth.uid();
 if p_target is not null then
  select * into recipient from public.students where id=p_target;
  perform private.assert_access(recipient.organization_id,recipient.location_id,'read',false);
  select user_id into actor from public.student_account_links where student_id=p_target;
 end if;
 with permitted as (
  select a.student_id from public.student_account_links a where a.user_id=actor and private.student_is_adult(a.student_id)
  and (p_target is null or (private.student_is_adult(p_target) and exists(select 1 from public.student_history_shares sh where sh.source_student=a.student_id and sh.target_student=p_target and sh.user_id=actor and sh.expires_at>now())))
 ), history as (
  select h.id,s.id student_id,o.name academy,l.name location,d.discipline,h.grade,h.degrees,h.grade_color color,h.effective_on,h.recorded_at,
  att.professor_name professor,att.confirmed_at
  from permitted p join public.students s on s.id=p.student_id join public.student_disciplines d on d.student_id=s.id
  join public.student_grade_history h on h.discipline_id=d.id join public.organizations o on o.id=s.organization_id join public.locations l on l.id=s.location_id
  left join public.student_grade_attestations att on att.history_id=h.id and att.revoked_at is null
 ) select jsonb_build_object('total',(select count(*) from history),'items',coalesce((select jsonb_agg(to_jsonb(r) order by r.recorded_at desc,r.id desc) from(select * from history order by recorded_at desc,id desc limit 30 offset p_page*30) r),'[]'::jsonb)) into result;
 return result;
end $$;

create function public.student_account_status(p_student uuid) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare s public.students;
begin
 select * into s from public.students where id=p_student;perform private.assert_access(s.organization_id,s.location_id,'students',false);
 return jsonb_build_object('adult',private.student_is_adult(s.id),'linked',exists(select 1 from public.student_account_links where student_id=s.id),
 'invitations',coalesce((select jsonb_agg(jsonb_build_object('id',id,'email',email,'status',status,'expires',expires_at) order by created_at desc) from(select * from public.student_account_invitations where student_id=s.id order by created_at desc limit 5) i),'[]'::jsonb));
end $$;

create function public.attest_student_grade(p_history bigint,p_professor text,p_revoke boolean default false) returns void language plpgsql security definer set search_path='' as $$
declare h public.student_grade_history;
begin
 select * into h from public.student_grade_history where id=p_history for update;
 perform private.assert_access(h.organization_id,h.location_id,'settings',not p_revoke);
 if p_revoke then update public.student_grade_attestations set revoked_at=now(),revoked_by=auth.uid() where history_id=h.id and revoked_at is null;
 else
  if h.effective_on is null or h.grade='' or p_professor is null or length(btrim(p_professor)) not between 2 and 120 then raise exception 'promotion_details_required';end if;
  if exists(select 1 from public.student_grade_attestations where history_id=h.id and revoked_at is null and professor_name=btrim(p_professor)) then return;end if;
  if exists(select 1 from public.student_grade_attestations where history_id=h.id and revoked_at is null) then raise exception 'withdraw_attestation_first';end if;
  insert into public.student_grade_attestations(history_id,professor_name,confirmed_by) values(h.id,btrim(p_professor),auth.uid());
 end if;
 perform private.audit(h.organization_id,case when p_revoke then 'student_grade.attestation_revoked' else 'student_grade.attested' end,h.id::text);
end $$;
create function public.student_grade_confirmation(p_student uuid) returns table(history_id bigint,professor text,confirmed_at timestamptz) language plpgsql stable security definer set search_path='' as $$
declare s public.students;
begin
 select * into s from public.students where id=p_student;perform private.assert_access(s.organization_id,s.location_id,'read',false);
 return query select a.history_id,a.professor_name,a.confirmed_at from public.student_grade_attestations a join public.student_grade_history h on h.id=a.history_id join public.student_disciplines d on d.id=h.discipline_id where d.student_id=s.id and a.revoked_at is null;
end $$;

-- A corrected birth date immediately removes links and all their sharing grants.
create function private.check_student_account_age() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if not private.student_is_adult(new.student_id) then delete from public.student_account_links where student_id=new.student_id;end if;
 return new;
end $$;
create trigger student_account_age after insert or update of birth_date on public.student_profiles for each row execute function private.check_student_account_age();

alter table public.email_outbox drop constraint email_outbox_template_check;
alter table public.email_outbox add constraint email_outbox_template_check check(template in ('invitation','receipt','payer_code','cancellation_receipt','billing_digest','trial_notice','saas_notice','student_invitation'));
alter function public.email_job_context(uuid,integer) rename to email_job_context_before_students;
alter function public.email_job_context_before_students(uuid,integer) set schema private;
revoke all on function private.email_job_context_before_students(uuid,integer) from public,anon,authenticated,service_role;
create function public.email_job_context(p_id uuid,p_attempt integer) returns table(valid boolean,locale text) language plpgsql stable security definer set search_path='' as $$
declare e public.email_outbox;
begin
 select * into e from public.email_outbox where id=p_id and status='processing' and attempts=p_attempt and locked_at>now()-interval '5 minutes';
 if e.id is null then return;end if;
 if e.template<>'student_invitation' then return query select * from private.email_job_context_before_students(p_id,p_attempt);return;end if;
 return query select private.student_invitation_valid((e.payload->>'invitation_id')::uuid),e.payload->>'locale';
end $$;
revoke all on function public.email_job_context(uuid,integer) from public,anon,authenticated;
grant execute on function public.email_job_context(uuid,integer) to service_role;
revoke all on function private.student_is_adult(uuid),private.student_invitation_valid(uuid),private.check_student_account_age() from public,anon,authenticated;
revoke all on function public.invite_student_account(uuid,text,text),public.student_invitation_preview(text),public.accept_student_account(text,text,text),public.revoke_student_invitation(uuid),public.disconnect_student_account(uuid),public.close_student_account(),public.share_student_history(uuid,uuid,boolean),public.student_account_home(),public.student_sports_history(uuid,integer),public.student_account_status(uuid),public.attest_student_grade(bigint,text,boolean),public.student_grade_confirmation(uuid) from public,anon;
grant execute on function public.invite_student_account(uuid,text,text),public.student_invitation_preview(text),public.accept_student_account(text,text,text),public.revoke_student_invitation(uuid),public.disconnect_student_account(uuid),public.close_student_account(),public.share_student_history(uuid,uuid,boolean),public.student_account_home(),public.student_sports_history(uuid,integer),public.student_account_status(uuid),public.attest_student_grade(bigint,text,boolean),public.student_grade_confirmation(uuid) to authenticated;

-- Academy exports include their own attestations, never another academy's shared
-- history, personal accounts, invitation capabilities or the sharing graph.
alter function public.export_organization_page(uuid,text,integer) rename to export_organization_before_students;
alter function public.export_organization_before_students(uuid,text,integer) set schema private;
revoke all on function private.export_organization_before_students(uuid,text,integer) from public,anon,authenticated,service_role;
create function public.export_organization_page(p_org uuid,p_table text default null,p_offset integer default 0) returns jsonb language plpgsql security definer set search_path='' as $$
declare result jsonb;
begin
 if not private.can_access(p_org,null,'billing') then raise exception 'access_denied';end if;
 if p_table is null then
  result:=private.export_organization_before_students(p_org,p_table,p_offset);
  return jsonb_set(result,'{tables}',(result->'tables')||'["student_grade_attestations"]'::jsonb);
 end if;
 if p_table<>'student_grade_attestations' then return private.export_organization_before_students(p_org,p_table,p_offset);end if;
 if p_offset is null or p_offset<0 then raise exception 'invalid_export';end if;
 select coalesce(jsonb_agg(to_jsonb(r)),'[]'::jsonb) into result from(
  select a.id,a.history_id,a.professor_name,a.confirmed_at,a.revoked_at from public.student_grade_attestations a join public.student_grade_history h on h.id=a.history_id
  where h.organization_id=p_org order by a.id limit 500 offset p_offset
 ) r;
 return result;
end $$;
revoke all on function public.export_organization_page(uuid,text,integer) from public,anon;
grant execute on function public.export_organization_page(uuid,text,integer) to authenticated;
