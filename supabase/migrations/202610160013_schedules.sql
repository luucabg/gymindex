-- Weekly rules are local wall-clock times. Occurrences and reminders are UTC instants.
create table public.class_schedules (
 id uuid primary key default gen_random_uuid(), organization_id uuid not null, location_id uuid not null,
 title text not null check(length(trim(title)) between 2 and 120),
 discipline text not null check(length(discipline) between 1 and 60),
 weekdays integer[] not null check(cardinality(weekdays) between 1 and 7 and weekdays <@ array[1,2,3,4,5,6,7]),
 start_time time not null, duration_minutes integer not null check(duration_minutes between 15 and 360),
 reminder_minutes integer not null default 10 check(reminder_minutes between 0 and 60 and reminder_minutes<duration_minutes),
 active boolean not null default true, generated_through date,
 unique(organization_id,location_id,id),
 foreign key(organization_id,location_id) references public.locations(organization_id,id)
);
create index schedules_location_idx on public.class_schedules(organization_id,location_id);
alter table public.class_schedules enable row level security;
create policy schedules_read on public.class_schedules for select to authenticated using(private.can_access(organization_id,location_id));
grant select on public.class_schedules to authenticated;

alter table public.class_sessions
 add column schedule_id uuid,
 add column scheduled_date date,
 add column schedule_exception boolean not null default false,
 add column schedule_removed boolean not null default false,
 add column reminder_minutes integer not null default 10 check(reminder_minutes between 0 and 60),
 add column photo_status text not null default 'pending' check(photo_status in ('pending','uploaded','skipped','manual')),
 add constraint session_schedule_fk foreign key(organization_id,location_id,schedule_id) references public.class_schedules(organization_id,location_id,id),
 add constraint session_occurrence_unique unique(schedule_id,scheduled_date);
create index session_photo_tasks_idx on public.class_sessions(organization_id,starts_at) where status='scheduled' and photo_status='pending';
create index objects_session_idx on public.stored_objects(session_id) where session_id is not null;
-- Existing validated uploads must not become new photo requests.
update public.class_sessions s set photo_status='uploaded' where exists(
 select 1 from public.stored_objects o where o.session_id=s.id and o.purpose='class_photo' and o.final_key is not null);

create function private.materialize_schedule(p_id uuid,p_refresh boolean default false) returns void
language plpgsql security definer set search_path='' as $$
declare rule public.class_schedules; zone text; day date; first_day date; last_day date; instant timestamptz;
begin
 select * into rule from public.class_schedules where id=p_id for update;
 if not found then return;end if;
 select timezone into zone from public.locations where id=rule.location_id and active;
 if zone is null then return;end if;
 first_day:=(now() at time zone zone)::date; last_day:=first_day+35;
 if not p_refresh and rule.generated_through>=last_day then return;end if;
 if p_refresh then
  -- Cancel removed future occurrences without deleting their identities or history.
  update public.class_sessions s set status='cancelled',schedule_removed=true
   where schedule_id=p_id and starts_at>now() and not schedule_exception
   and not exists(select 1 from public.attendance_records a where a.session_id=s.id)
   and not exists(select 1 from public.stored_objects o where o.session_id=s.id);
 end if;
 if rule.active then
  for day in select generate_series(first_day::timestamp,last_day::timestamp,interval '1 day')::date loop
   if extract(isodow from day)::integer=any(rule.weekdays) then
    instant:=(day+rule.start_time) at time zone zone;
    -- Do not silently move a class into another wall-clock hour at the DST gap.
    if instant at time zone zone<>day+rule.start_time then continue;end if;
    if instant+make_interval(mins=>rule.duration_minutes)<=now() then continue;end if;
    insert into public.class_sessions(organization_id,location_id,title,discipline,starts_at,duration_minutes,schedule_id,scheduled_date,reminder_minutes)
     values(rule.organization_id,rule.location_id,rule.title,rule.discipline,instant,rule.duration_minutes,rule.id,day,rule.reminder_minutes)
     on conflict(schedule_id,scheduled_date) do update set title=excluded.title,discipline=excluded.discipline,starts_at=excluded.starts_at,
      duration_minutes=excluded.duration_minutes,reminder_minutes=excluded.reminder_minutes,status='scheduled',schedule_removed=false
     where p_refresh and class_sessions.starts_at>now() and not class_sessions.schedule_exception
      and not exists(select 1 from public.attendance_records a where a.session_id=class_sessions.id)
      and not exists(select 1 from public.stored_objects o where o.session_id=class_sessions.id);
   end if;
  end loop;
 end if;
 update public.class_schedules set generated_through=last_day where id=p_id;
end $$;

create function public.save_class_schedule(p_org uuid,p_location uuid,p_id uuid,p_title text,p_discipline text,p_weekdays integer[],p_start text,p_duration integer,p_reminder integer default 10,p_active boolean default true) returns uuid
language plpgsql security definer set search_path='' as $$
begin
 perform private.assert_access(p_org,p_location,'attendance');
 if private.member_role(p_org)='instructor' then raise exception 'access_denied' using errcode='42501';end if;
 perform 1 from public.locations where id=p_location and organization_id=p_org and active for update;
 if not found then raise exception 'invalid_location';end if;
 if exists(select 1 from public.class_schedules where id=p_id and (organization_id<>p_org or location_id<>p_location)) then raise exception 'access_denied' using errcode='42501';end if;
 if p_start is null or p_start !~ '^([01][0-9]|2[0-3]):[0-5][0-9]$' then raise exception 'invalid_input';end if;
 if array_position(p_weekdays,null) is not null then raise exception 'invalid_input';end if;
 if not exists(select 1 from public.class_schedules where id=p_id) and (select count(*) from public.class_schedules where location_id=p_location)>=100 then raise exception 'schedule_limit';end if;
 insert into public.class_schedules(id,organization_id,location_id,title,discipline,weekdays,start_time,duration_minutes,reminder_minutes,active)
  values(p_id,p_org,p_location,trim(p_title),p_discipline,p_weekdays,p_start::time,p_duration,p_reminder,p_active)
  on conflict(id) do update set title=excluded.title,discipline=excluded.discipline,weekdays=excluded.weekdays,start_time=excluded.start_time,
   duration_minutes=excluded.duration_minutes,reminder_minutes=excluded.reminder_minutes,active=excluded.active;
 perform private.materialize_schedule(p_id,true);
 perform private.audit(p_org,'schedule.saved',p_id::text);
 return p_id;
end $$;

create function private.refresh_class_schedules() returns integer
language plpgsql security definer set search_path='' as $$
declare item record; total integer:=0;
begin
 for item in select s.id from public.class_schedules s join public.locations l on l.id=s.location_id
  join public.saas_accounts a on a.organization_id=s.organization_id where s.active and l.active
  and (s.generated_through is null or s.generated_through<(now() at time zone l.timezone)::date+35)
  and ((a.status='trialing' and a.trial_ends_at>now()) or (a.status='active' and a.current_period_end>now()) or (a.status='pilot' and a.pilot_ends_at>now()))
  order by s.generated_through nulls first,s.id limit 500
 loop perform private.materialize_schedule(item.id);total:=total+1;end loop;
 return total;
end $$;

-- Reuse the established session editor; edits to a date become protected exceptions.
create or replace function public.save_session(p_org uuid,p_location uuid,p_id uuid,p_title text,p_discipline text,p_local_start text,p_duration integer,p_status text default 'scheduled') returns uuid
language plpgsql security definer set search_path='' as $$
declare zone text; start_time timestamptz;
begin
 perform private.assert_access(p_org,p_location,'attendance');
 select timezone into zone from public.locations where organization_id=p_org and id=p_location and active;
 if zone is null then raise exception 'invalid_location';end if;
 if p_local_start !~ '^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$' then raise exception 'invalid_date';end if;
 start_time:=p_local_start::timestamp at time zone zone;
 if to_char(start_time at time zone zone,'YYYY-MM-DD"T"HH24:MI')<>p_local_start then raise exception 'invalid_dst_time';end if;
 if exists(select 1 from public.class_sessions where id=p_id and (organization_id<>p_org or location_id<>p_location)) then raise exception 'access_denied';end if;
 insert into public.class_sessions(id,organization_id,location_id,title,discipline,starts_at,duration_minutes,status,instructor_id)
  values(p_id,p_org,p_location,trim(p_title),p_discipline,start_time,p_duration,p_status,auth.uid())
  on conflict(id) do update set title=excluded.title,discipline=excluded.discipline,starts_at=excluded.starts_at,
   duration_minutes=excluded.duration_minutes,status=excluded.status,schedule_exception=true;
 perform private.audit(p_org,'session.saved',p_id::text);return p_id;
end $$;

create function public.resolve_session_photo(p_session uuid,p_resolution text) returns void
language plpgsql security definer set search_path='' as $$
declare session public.class_sessions;
begin
 select * into session from public.class_sessions where id=p_session for update;
 perform private.assert_access(session.organization_id,session.location_id,'attendance');
 if session.status='cancelled' then raise exception 'session_cancelled';end if;
 if p_resolution not in ('skipped','manual','pending') or p_resolution is null then raise exception 'invalid_input';end if;
 if session.photo_status='uploaded' and p_resolution<>'manual' then raise exception 'photo_already_uploaded';end if;
 update public.class_sessions set photo_status=case when photo_status='uploaded' then 'uploaded' else p_resolution end,
  status=case when p_resolution='manual' then 'completed' when p_resolution='pending' then 'scheduled' else status end,
  schedule_exception=true where id=p_session;
 perform private.audit(session.organization_id,'session.photo.'||p_resolution,p_session::text);
end $$;

create function private.preserve_attendance_session() returns trigger language plpgsql security definer set search_path='' as $$
begin
 perform 1 from public.class_sessions where id=new.session_id for update;
 if exists(select 1 from public.class_sessions where id=new.session_id and status='cancelled') then raise exception 'session_cancelled';end if;
 update public.class_sessions set schedule_exception=true where id=new.session_id and schedule_id is not null;
 return new;
end $$;
create trigger preserve_attendance_session before insert or update on public.attendance_records for each row execute function private.preserve_attendance_session();

create function private.reschedule_location() returns trigger language plpgsql security definer set search_path='' as $$
declare item record;
begin
 for item in select id from public.class_schedules where location_id=new.id loop perform private.materialize_schedule(item.id,true);end loop;
 return new;
end $$;
create trigger reschedule_location after update of timezone on public.locations for each row when(old.timezone is distinct from new.timezone) execute function private.reschedule_location();

create function private.note_class_photo() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if new.purpose='class_photo' and new.session_id is not null then
  -- Lock the class before a photo reservation can race a timetable change.
  perform 1 from public.class_sessions where id=new.session_id for update;
  if exists(select 1 from public.class_sessions where id=new.session_id and status='cancelled') then raise exception 'session_cancelled';end if;
  update public.class_sessions set schedule_exception=true,
   photo_status=case when new.status='ready' then 'uploaded' else photo_status end where id=new.session_id;
 end if;
 return new;
end $$;
create trigger class_photo_received before insert or update of status on public.stored_objects
 for each row when(new.purpose='class_photo' and new.status in ('reserved','ready')) execute function private.note_class_photo();

create function public.session_photo_tasks(p_org uuid) returns table(id uuid,title text,location_name text,starts_at timestamptz,ends_at timestamptz,remind_at timestamptz)
language sql stable security invoker set search_path='' as $$
 select s.id,s.title,l.name,s.starts_at,s.starts_at+make_interval(mins=>s.duration_minutes),
  s.starts_at+make_interval(mins=>greatest(0,s.duration_minutes-s.reminder_minutes))
 from public.class_sessions s join public.locations l on l.id=s.location_id
 where s.organization_id=p_org and s.status='scheduled' and s.photo_status='pending'
  and s.starts_at>=now()-interval '7 days' and s.starts_at<now()+interval '1 day'
 order by s.starts_at limit 100;
$$;
revoke all on function private.materialize_schedule(uuid,boolean),private.refresh_class_schedules(),private.note_class_photo(),private.preserve_attendance_session(),private.reschedule_location() from public,anon,authenticated,service_role;
revoke all on function public.save_class_schedule(uuid,uuid,uuid,text,text,integer[],text,integer,integer,boolean),public.resolve_session_photo(uuid,text),public.session_photo_tasks(uuid) from public,anon;
grant execute on function public.save_class_schedule(uuid,uuid,uuid,text,text,integer[],text,integer,integer,boolean),public.resolve_session_photo(uuid,text),public.session_photo_tasks(uuid) to authenticated;

-- Supabase already has pg_cron. The local PostgreSQL harness has no scheduler.
do $$ begin
 if exists(select 1 from pg_extension where extname='pg_cron') then
  execute $job$select cron.schedule('gymindex-class-schedules','7 * * * *','select private.refresh_class_schedules()')$job$;
 end if;
end $$;
