-- Development application. All ordinary operations use the authenticated role.
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
grant usage on schema private to authenticated;
create extension if not exists pgcrypto with schema extensions;
alter default privileges in schema public revoke all on tables from anon, authenticated;
alter default privileges in schema public revoke execute on functions from public;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '' check (length(display_name) <= 120),
  locale text not null default 'es' check (locale in ('es','en','pt'))
);
create table public.platform_roles (
  user_id uuid primary key references auth.users(id),
  created_at timestamptz not null default now()
);
create table public.organizations (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique default encode(extensions.gen_random_bytes(8),'hex'),
  name text not null check (length(trim(name)) between 2 and 100),
  country text not null check (country ~ '^[A-Z]{2}$'),
  locale text not null default 'es' check (locale in ('es','en','pt')),
  currency text not null default 'EUR' check (currency = 'EUR'),
  timezone text not null default 'Europe/Madrid',
  disciplines text[] not null default '{BJJ}',
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  unique(created_by)
);
create table public.saas_accounts (
  organization_id uuid primary key references public.organizations(id),
  status text not null default 'trialing' check (status in ('trialing','active','past_due','cancelled','pilot')),
  trial_ends_at timestamptz not null default now() + interval '7 days',
  pilot_ends_at timestamptz,
  stripe_customer_id text unique,
  stripe_subscription_id text unique,
  current_period_end timestamptz,
  updated_at timestamptz not null default now()
);
create table public.organization_memberships (
  organization_id uuid not null references public.organizations(id),
  user_id uuid not null references auth.users(id),
  role text not null check (role in ('owner','admin','manager','instructor')),
  status text not null default 'active' check (status in ('active','revoked')),
  primary key(organization_id,user_id)
);
create table public.locations (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id),
  name text not null check (length(trim(name)) between 2 and 100),
  timezone text not null,
  active boolean not null default true,
  unique(organization_id,id)
);
create index locations_org_idx on public.locations(organization_id);
create table public.staff_location_scopes (
  organization_id uuid not null,
  user_id uuid not null,
  location_id uuid not null,
  primary key(organization_id,user_id,location_id),
  foreign key(organization_id,user_id) references public.organization_memberships(organization_id,user_id),
  foreign key(organization_id,location_id) references public.locations(organization_id,id)
);
create table public.onboarding_progress (
  user_id uuid primary key references auth.users(id),
  organization_id uuid not null references public.organizations(id),
  step integer not null default 1 check (step between 1 and 5),
  team_size text check (team_size in ('1','2-5','6-15','16+')),
  student_range text check (student_range in ('0','1-50','51-150','151-500','500+')),
  priorities text[] not null default '{}',
  completed_at timestamptz,
  updated_at timestamptz not null default now()
);
create table public.students (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null,
  location_id uuid not null,
  name text not null check (length(trim(name)) between 2 and 120),
  discipline text not null check (length(discipline) between 1 and 60),
  grade text not null default '' check (length(grade) <= 60),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  unique(organization_id,id),
  unique(organization_id,location_id,id),
  foreign key(organization_id,location_id) references public.locations(organization_id,id)
);
create index students_location_idx on public.students(organization_id,location_id,name);
create table public.class_sessions (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null,
  location_id uuid not null,
  title text not null check (length(trim(title)) between 2 and 120),
  discipline text not null check (length(discipline) between 1 and 60),
  starts_at timestamptz not null,
  duration_minutes integer not null default 60 check (duration_minutes between 15 and 360),
  status text not null default 'scheduled' check (status in ('scheduled','completed','cancelled')),
  instructor_id uuid,
  unique(organization_id,id),
  unique(organization_id,location_id,id),
  foreign key(organization_id,location_id) references public.locations(organization_id,id),
  foreign key(organization_id,instructor_id) references public.organization_memberships(organization_id,user_id)
);
create index sessions_location_date_idx on public.class_sessions(organization_id,location_id,starts_at);
create table public.attendance_records (
  organization_id uuid not null,
  location_id uuid not null,
  session_id uuid not null,
  student_id uuid not null,
  present boolean not null,
  method text not null default 'manual' check (method in ('manual','reviewed')),
  recorded_by uuid not null references auth.users(id),
  updated_at timestamptz not null default now(),
  primary key(organization_id,session_id,student_id),
  foreign key(organization_id,location_id,session_id) references public.class_sessions(organization_id,location_id,id),
  foreign key(organization_id,location_id,student_id) references public.students(organization_id,location_id,id)
);
create index attendance_student_idx on public.attendance_records(organization_id,student_id);
create table public.organization_invitations (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id),
  email text not null check (length(email) <= 254),
  role text not null check (role in ('owner','admin','manager','instructor')),
  location_ids uuid[] not null default '{}',
  token_hash text not null unique,
  status text not null default 'pending' check (status in ('pending','accepted','revoked')),
  expires_at timestamptz not null default now() + interval '7 days',
  invited_by uuid not null references auth.users(id),
  accepted_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);
create index invitations_org_idx on public.organization_invitations(organization_id,created_at);
create table public.audit_events (
  id bigint generated always as identity primary key,
  organization_id uuid references public.organizations(id),
  actor_id uuid references auth.users(id),
  action text not null,
  resource_id text,
  created_at timestamptz not null default now()
);
create index audit_org_idx on public.audit_events(organization_id,created_at desc);

-- Definer helpers avoid recursive membership policies. They do not expose Auth rows.
create function private.verified() returns boolean language sql stable security definer set search_path = '' as $$
  select exists(select 1 from auth.users u join auth.sessions s on s.user_id=u.id
    where u.id=auth.uid() and u.email_confirmed_at is not null
    and (u.banned_until is null or u.banned_until < now())
    and s.id::text=auth.jwt()->>'session_id' and (s.not_after is null or s.not_after > now()));
$$;
create function private.member_role(org uuid) returns text language sql stable security definer set search_path = '' as $$
  select m.role from public.organization_memberships m where m.organization_id=org
    and m.user_id=auth.uid() and m.status='active' and private.verified();
$$;
create function private.can_access(org uuid, loc uuid default null, capability text default 'read') returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce(exists(select 1 from public.organization_memberships m
    where m.organization_id=org and m.user_id=auth.uid() and m.status='active' and private.verified()
    and (capability in ('read','attendance') or (capability in ('students','finance','inventory') and m.role<>'instructor')
      or (capability='settings' and m.role in ('owner','admin')) or (capability='billing' and m.role='owner'))
    and (m.role in ('owner','admin') or (loc is not null and exists(select 1 from public.staff_location_scopes s
      where s.organization_id=org and s.user_id=m.user_id and s.location_id=loc)))),false);
$$;
create function private.is_platform() returns boolean language sql stable security definer set search_path = '' as $$
  select private.verified() and auth.jwt()->>'aal'='aal2'
    and exists(select 1 from public.platform_roles where user_id=auth.uid());
$$;
create function private.assert_access(org uuid, loc uuid, capability text, require_write boolean default true)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not private.can_access(org,loc,capability) then raise exception 'access_denied' using errcode='42501'; end if;
  if require_write and not exists(select 1 from public.saas_accounts where organization_id=org and
    ((status='trialing' and trial_ends_at>now()) or (status='active' and current_period_end>now()) or (status='pilot' and pilot_ends_at>now())))
    then raise exception 'trial_expired' using errcode='P0001'; end if;
end $$;
create function private.audit(org uuid, operation text, resource text) returns void language sql security definer set search_path = '' as $$
  insert into public.audit_events(organization_id,actor_id,action,resource_id) values(org,auth.uid(),operation,resource);
$$;

alter table public.profiles enable row level security;
alter table public.platform_roles enable row level security;
alter table public.organizations enable row level security;
alter table public.saas_accounts enable row level security;
alter table public.organization_memberships enable row level security;
alter table public.locations enable row level security;
alter table public.staff_location_scopes enable row level security;
alter table public.onboarding_progress enable row level security;
alter table public.students enable row level security;
alter table public.class_sessions enable row level security;
alter table public.attendance_records enable row level security;
alter table public.organization_invitations enable row level security;
alter table public.audit_events enable row level security;

create policy profile_self on public.profiles for select to authenticated using (id=auth.uid() and private.verified());
create policy platform_self on public.platform_roles for select to authenticated using(user_id=auth.uid() and private.verified());
create policy organizations_read on public.organizations for select to authenticated using(private.member_role(id) is not null or private.is_platform());
create policy saas_read on public.saas_accounts for select to authenticated using(private.member_role(organization_id) is not null or private.is_platform());
create policy memberships_read on public.organization_memberships for select to authenticated using(
  (user_id=auth.uid() and private.verified()) or private.can_access(organization_id,null,'settings') or private.is_platform());
create policy locations_read on public.locations for select to authenticated using(private.can_access(organization_id,id) or private.is_platform());
create policy scopes_read on public.staff_location_scopes for select to authenticated using(
  (user_id=auth.uid() and private.verified()) or private.can_access(organization_id,null,'settings'));
create policy onboarding_self on public.onboarding_progress for select to authenticated using(user_id=auth.uid() and private.verified());
create policy students_read on public.students for select to authenticated using(private.can_access(organization_id,location_id));
create policy sessions_read on public.class_sessions for select to authenticated using(private.can_access(organization_id,location_id));
create policy attendance_read on public.attendance_records for select to authenticated using(private.can_access(organization_id,location_id));
create policy invitations_read on public.organization_invitations for select to authenticated using(private.can_access(organization_id,null,'settings') or private.is_platform());
create policy audit_read on public.audit_events for select to authenticated using(private.can_access(organization_id,null,'settings') or (organization_id is null and private.is_platform()));
grant select on public.profiles,public.platform_roles,public.organizations,public.saas_accounts,public.organization_memberships,
  public.locations,public.staff_location_scopes,public.onboarding_progress,public.students,public.class_sessions,public.attendance_records,public.audit_events to authenticated;
grant select(id,organization_id,email,role,location_ids,status,expires_at,invited_by,accepted_by,created_at) on public.organization_invitations to authenticated;

create function public.create_organization(p_name text,p_country text,p_timezone text,p_locale text,p_disciplines text[])
returns uuid language plpgsql security definer set search_path = '' as $$
declare org uuid;
begin
  if not private.verified() then raise exception 'access_denied' using errcode='42501'; end if;
  perform pg_advisory_xact_lock(hashtextextended(auth.uid()::text,0));
  select id into org from public.organizations where created_by=auth.uid();
  if org is not null then return org; end if;
  if not exists(select 1 from pg_timezone_names where name=p_timezone) or cardinality(p_disciplines) not between 1 and 12
    or exists(select 1 from unnest(p_disciplines) d where length(d) not between 1 and 60) then raise exception 'invalid_input'; end if;
  insert into public.organizations(name,country,timezone,locale,disciplines,created_by)
    values(trim(p_name),p_country,p_timezone,p_locale,p_disciplines,auth.uid()) returning id into org;
  insert into public.profiles(id,locale) values(auth.uid(),p_locale) on conflict(id) do nothing;
  insert into public.organization_memberships values(org,auth.uid(),'owner','active');
  insert into public.saas_accounts(organization_id) values(org);
  insert into public.onboarding_progress(user_id,organization_id) values(auth.uid(),org);
  perform private.audit(org,'organization.created',org::text);
  return org;
end $$;

create function public.save_onboarding(p_org uuid,p_step integer,p_team text default null,p_students text default null,p_priorities text[] default '{}')
returns void language plpgsql security definer set search_path = '' as $$
begin
  perform private.assert_access(p_org,null,'settings',false);
  if cardinality(p_priorities)>6 then raise exception 'invalid_input'; end if;
  if p_step=5 and not exists(select 1 from public.locations where organization_id=p_org and active) then raise exception 'location_required'; end if;
  update public.onboarding_progress set step=p_step,team_size=coalesce(p_team,team_size),student_range=coalesce(p_students,student_range),
    priorities=case when cardinality(p_priorities)>0 then p_priorities else priorities end,
    completed_at=case when p_step=5 then coalesce(completed_at,now()) else completed_at end,updated_at=now()
    where user_id=auth.uid() and organization_id=p_org;
  if not found then raise exception 'access_denied'; end if;
end $$;

create function public.save_location(p_org uuid,p_id uuid,p_name text,p_timezone text) returns uuid
language plpgsql security definer set search_path = '' as $$
begin
  perform private.assert_access(p_org,null,'settings');
  if not exists(select 1 from pg_timezone_names where name=p_timezone) then raise exception 'invalid_timezone'; end if;
  if exists(select 1 from public.locations where id=p_id and organization_id<>p_org) then raise exception 'access_denied'; end if;
  insert into public.locations(id,organization_id,name,timezone) values(p_id,p_org,trim(p_name),p_timezone)
    on conflict(id) do update set name=excluded.name,timezone=excluded.timezone;
  perform private.audit(p_org,'location.saved',p_id::text);
  return p_id;
end $$;

create function public.save_student(p_org uuid,p_location uuid,p_id uuid,p_name text,p_discipline text,p_grade text,p_active boolean default true)
returns uuid language plpgsql security definer set search_path = '' as $$
begin
  perform private.assert_access(p_org,p_location,'students');
  perform 1 from public.locations where id=p_location and organization_id=p_org and active for update;
  if not found then raise exception 'invalid_location'; end if;
  if exists(select 1 from public.students where id=p_id and (organization_id<>p_org or location_id<>p_location)) then raise exception 'access_denied'; end if;
  if p_active and not exists(select 1 from public.students where id=p_id and active)
    and (select count(*) from public.students where organization_id=p_org and location_id=p_location and active)>=500 then raise exception 'student_limit'; end if;
  insert into public.students(id,organization_id,location_id,name,discipline,grade,active)
    values(p_id,p_org,p_location,trim(p_name),p_discipline,p_grade,p_active)
    on conflict(id) do update set name=excluded.name,discipline=excluded.discipline,grade=excluded.grade,active=excluded.active;
  perform private.audit(p_org,'student.saved',p_id::text);
  return p_id;
end $$;

create function public.save_session(p_org uuid,p_location uuid,p_id uuid,p_title text,p_discipline text,p_local_start text,p_duration integer,p_status text default 'scheduled')
returns uuid language plpgsql security definer set search_path = '' as $$
declare zone text; start_time timestamptz;
begin
  perform private.assert_access(p_org,p_location,'attendance');
  select timezone into zone from public.locations where organization_id=p_org and id=p_location and active;
  if zone is null then raise exception 'invalid_location'; end if;
  if p_local_start !~ '^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$' then raise exception 'invalid_date'; end if;
  start_time:=p_local_start::timestamp at time zone zone;
  if to_char(start_time at time zone zone,'YYYY-MM-DD"T"HH24:MI')<>p_local_start then raise exception 'invalid_dst_time'; end if;
  if exists(select 1 from public.class_sessions where id=p_id and (organization_id<>p_org or location_id<>p_location)) then raise exception 'access_denied'; end if;
  insert into public.class_sessions(id,organization_id,location_id,title,discipline,starts_at,duration_minutes,status,instructor_id)
    values(p_id,p_org,p_location,trim(p_title),p_discipline,start_time,p_duration,p_status,auth.uid())
    on conflict(id) do update set title=excluded.title,discipline=excluded.discipline,starts_at=excluded.starts_at,duration_minutes=excluded.duration_minutes,status=excluded.status;
  perform private.audit(p_org,'session.saved',p_id::text);
  return p_id;
end $$;

create function public.record_attendance(p_session uuid,p_student uuid,p_present boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare session public.class_sessions;
begin
  select * into session from public.class_sessions where id=p_session;
  perform private.assert_access(session.organization_id,session.location_id,'attendance');
  if session.status='cancelled' then raise exception 'session_cancelled'; end if;
  if not exists(select 1 from public.students where id=p_student and organization_id=session.organization_id and location_id=session.location_id and active) then raise exception 'invalid_student'; end if;
  insert into public.attendance_records(organization_id,location_id,session_id,student_id,present,recorded_by)
    values(session.organization_id,session.location_id,p_session,p_student,p_present,auth.uid())
    on conflict(organization_id,session_id,student_id) do update set present=excluded.present,recorded_by=excluded.recorded_by,updated_at=now()
    where attendance_records.present is distinct from excluded.present;
  if found then perform private.audit(session.organization_id,'attendance.saved',p_session::text||'/'||p_student::text); end if;
end $$;

create function public.revoke_membership(p_org uuid,p_user uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare actor text; target text;
begin
  perform private.assert_access(p_org,null,'settings',false);
  actor:=private.member_role(p_org);
  select role into target from public.organization_memberships where organization_id=p_org and user_id=p_user for update;
  if target='owner' or (actor='admin' and target='admin') or p_user=auth.uid() then raise exception 'access_denied'; end if;
  update public.organization_memberships set status='revoked' where organization_id=p_org and user_id=p_user;
  perform private.audit(p_org,'membership.revoked',p_user::text);
end $$;

revoke all on all functions in schema private from public,anon,authenticated;
grant execute on function private.verified(),private.member_role(uuid),private.can_access(uuid,uuid,text),private.is_platform() to authenticated;
revoke all on all functions in schema public from public,anon,authenticated;
grant execute on function public.create_organization(text,text,text,text,text[]),public.save_onboarding(uuid,integer,text,text,text[]),
  public.save_location(uuid,uuid,text,text),public.save_student(uuid,uuid,uuid,text,text,text,boolean),
  public.save_session(uuid,uuid,uuid,text,text,text,integer,text),public.record_attendance(uuid,uuid,boolean),public.revoke_membership(uuid,uuid) to authenticated;
