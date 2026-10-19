-- A class has one identity and several weekly time slots. Existing sessions are untouched.
create table public.class_programs (
 id uuid primary key default gen_random_uuid(), organization_id uuid not null, location_id uuid not null,
 title text not null check(length(trim(title)) between 2 and 120), discipline text not null check(length(discipline) between 1 and 60),
 color text not null default 'blue' check(color in('blue','green','violet','amber','rose','slate')),
 revision integer not null default 0, last_request_id uuid, last_request_hash text,
 unique(organization_id,location_id,id),
 foreign key(organization_id,location_id) references public.locations(organization_id,id) on delete cascade
);
create unique index class_program_name on public.class_programs(location_id,lower(trim(title)),discipline);
alter table public.class_programs enable row level security;
create policy class_programs_read on public.class_programs for select to authenticated using(private.can_access(organization_id,location_id));
grant select on public.class_programs to authenticated;
alter table public.class_schedules add column program_id uuid;
insert into public.class_programs(id,organization_id,location_id,title,discipline)
 select (array_agg(id order by id))[1],organization_id,location_id,min(trim(title)),discipline
 from public.class_schedules group by organization_id,location_id,lower(trim(title)),discipline;
update public.class_schedules s set program_id=p.id from public.class_programs p
 where p.location_id=s.location_id and p.organization_id=s.organization_id and lower(trim(p.title))=lower(trim(s.title)) and p.discipline=s.discipline;
alter table public.class_schedules alter column program_id set not null;
alter table public.class_schedules add constraint schedule_program_fk foreign key(organization_id,location_id,program_id) references public.class_programs(organization_id,location_id,id);
create index schedules_program_idx on public.class_schedules(program_id);
create or replace function public.save_class_schedule(p_org uuid,p_location uuid,p_id uuid,p_title text,p_discipline text,p_weekdays integer[],p_start text,p_duration integer,p_reminder integer default 10,p_active boolean default true) returns uuid
language plpgsql security definer set search_path='' as $$
declare program uuid; previous_program uuid;
begin
 perform private.assert_access(p_org,p_location,'attendance');
 if private.member_role(p_org)='instructor' then raise exception 'access_denied' using errcode='42501';end if;
 perform 1 from public.locations where id=p_location and organization_id=p_org and active for update;
 if not found then raise exception 'invalid_location';end if;
 if exists(select 1 from public.class_schedules where id=p_id and (organization_id<>p_org or location_id<>p_location)) then raise exception 'access_denied' using errcode='42501';end if;
 if p_start is null or p_start !~ '^([01][0-9]|2[0-3]):[0-5][0-9]$' then raise exception 'invalid_input';end if;
 if array_position(p_weekdays,null) is not null then raise exception 'invalid_input';end if;
 if not exists(select 1 from public.class_schedules where id=p_id) and (select count(*) from public.class_schedules where location_id=p_location)>=100 then raise exception 'schedule_limit';end if;
 select program_id into previous_program from public.class_schedules where id=p_id;
 select id into program from public.class_programs where location_id=p_location and lower(trim(title))=lower(trim(p_title)) and discipline=p_discipline;
 if program is null then
  insert into public.class_programs(organization_id,location_id,title,discipline) values(p_org,p_location,trim(p_title),p_discipline) returning id into program;
 end if;
 if p_active and exists(select 1 from public.class_schedules where location_id=p_location and program_id=program and id<>p_id and active and start_time=p_start::time and weekdays && p_weekdays) then raise exception 'duplicate_schedule';end if;
 update public.class_programs set revision=revision+1,last_request_id=null where id in(program,previous_program);
 insert into public.class_schedules(id,organization_id,location_id,title,discipline,weekdays,start_time,duration_minutes,reminder_minutes,active,program_id)
  values(p_id,p_org,p_location,trim(p_title),p_discipline,p_weekdays,p_start::time,p_duration,p_reminder,p_active,program)
  on conflict(id) do update set title=excluded.title,discipline=excluded.discipline,weekdays=excluded.weekdays,start_time=excluded.start_time,
   duration_minutes=excluded.duration_minutes,reminder_minutes=excluded.reminder_minutes,active=excluded.active,program_id=excluded.program_id;
 perform private.materialize_schedule(p_id,true);
 perform private.audit(p_org,'schedule.saved',p_id::text);
 return p_id;
end $$;


create function public.save_class_program(p_org uuid,p_location uuid,p_id uuid,p_title text,p_discipline text,p_color text,p_slots jsonb,p_revision integer,p_request uuid) returns uuid
language plpgsql security definer set search_path='' as $$
declare existing public.class_programs; slot record; rule record; ids uuid[]; payload_hash text;
begin
 perform private.assert_access(p_org,p_location,'attendance');
 if private.member_role(p_org)='instructor' then raise exception 'access_denied' using errcode='42501';end if;
 perform 1 from public.locations where id=p_location and organization_id=p_org and active for update;
 if not found then raise exception 'invalid_location';end if;
 select * into existing from public.class_programs where id=p_id;
 if existing.id is not null and (existing.organization_id<>p_org or existing.location_id<>p_location) then raise exception 'access_denied' using errcode='42501';end if;
 if p_request is null or p_revision is null then raise exception 'invalid_input';end if;
 payload_hash:=md5(jsonb_build_array(trim(p_title),p_discipline,p_color,p_slots)::text);
 if existing.last_request_id=p_request then
  if existing.last_request_hash is distinct from payload_hash then raise exception 'schedule_changed';end if;
  return p_id;
 end if;
 if coalesce(existing.revision,0)<>p_revision then raise exception 'schedule_changed';end if;
 if p_title is null or p_discipline is null or p_color is null or p_slots is null or jsonb_typeof(p_slots)<>'array' then raise exception 'invalid_input';end if;
 if jsonb_array_length(p_slots) not between 1 and 100 then raise exception 'invalid_slots';end if;
 if exists(select 1 from public.class_programs where location_id=p_location and id<>p_id and lower(trim(title))=lower(trim(p_title)) and discipline=p_discipline) then raise exception 'class_exists';end if;
 select array_agg(x.id) into ids from jsonb_to_recordset(p_slots) x(id uuid);
 if array_position(ids,null) is not null or cardinality(ids)<>(select count(distinct x) from unnest(ids) x) then raise exception 'invalid_slots';end if;
 if exists(select 1 from public.class_schedules where id=any(ids) and (organization_id<>p_org or location_id<>p_location or program_id<>p_id)) then raise exception 'access_denied' using errcode='42501';end if;
 for slot in select * from jsonb_to_recordset(p_slots) x(id uuid,weekdays integer[],start_time text,duration_minutes integer,reminder_minutes integer,active boolean) loop
  if slot.active is null or slot.start_time is null or slot.start_time !~ '^([01][0-9]|2[0-3]):[0-5][0-9]$' or slot.weekdays is null or cardinality(slot.weekdays) not between 1 and 7 or not slot.weekdays <@ array[1,2,3,4,5,6,7] or array_position(slot.weekdays,null) is not null or slot.duration_minutes is null or slot.duration_minutes not between 15 and 360 or slot.reminder_minutes is null or slot.reminder_minutes not between 0 and 60 or slot.reminder_minutes>=slot.duration_minutes then raise exception 'invalid_slots';end if;
 end loop;
 if exists(select 1 from jsonb_to_recordset(p_slots) a(id uuid,weekdays integer[],start_time text,active boolean) join jsonb_to_recordset(p_slots) b(id uuid,weekdays integer[],start_time text,active boolean) on a.id<b.id and a.active and b.active and a.start_time=b.start_time and a.weekdays && b.weekdays) then raise exception 'duplicate_schedule';end if;
 if (select count(*) from public.class_schedules where location_id=p_location)+(select count(*) from unnest(ids) x where not exists(select 1 from public.class_schedules s where s.id=x))>100 then raise exception 'schedule_limit';end if;
 insert into public.class_programs(id,organization_id,location_id,title,discipline,color,revision,last_request_id,last_request_hash)
 values(p_id,p_org,p_location,trim(p_title),p_discipline,p_color,1,p_request,payload_hash)
 on conflict(id) do update set title=excluded.title,discipline=excluded.discipline,color=excluded.color,revision=class_programs.revision+1,last_request_id=p_request,last_request_hash=payload_hash;
 update public.class_schedules set active=false where program_id=p_id and not(id=any(ids));
 for slot in select * from jsonb_to_recordset(p_slots) x(id uuid,weekdays integer[],start_time text,duration_minutes integer,reminder_minutes integer,active boolean) loop
  insert into public.class_schedules(id,organization_id,location_id,program_id,title,discipline,weekdays,start_time,duration_minutes,reminder_minutes,active)
  values(slot.id,p_org,p_location,p_id,trim(p_title),p_discipline,slot.weekdays,slot.start_time::time,slot.duration_minutes,slot.reminder_minutes,slot.active)
  on conflict(id) do update set title=excluded.title,discipline=excluded.discipline,weekdays=excluded.weekdays,start_time=excluded.start_time,duration_minutes=excluded.duration_minutes,reminder_minutes=excluded.reminder_minutes,active=excluded.active;
 end loop;
 for rule in select id from public.class_schedules where program_id=p_id loop perform private.materialize_schedule(rule.id,true);end loop;
 perform private.audit(p_org,'class_program.saved',p_id::text);
 return p_id;
end $$;
revoke all on function public.save_class_program(uuid,uuid,uuid,text,text,text,jsonb,integer,uuid) from public,anon;
grant execute on function public.save_class_program(uuid,uuid,uuid,text,text,text,jsonb,integer,uuid) to authenticated;

alter function public.export_organization_page(uuid,text,integer) rename to export_organization_before_programs;
alter function public.export_organization_before_programs(uuid,text,integer) set schema private;
revoke all on function private.export_organization_before_programs(uuid,text,integer) from public,anon,authenticated,service_role;
create function public.export_organization_page(p_org uuid,p_table text default null,p_offset integer default 0) returns jsonb language plpgsql security definer set search_path='' as $$
declare result jsonb;
begin
 if not private.can_access(p_org,null,'billing') then raise exception 'access_denied';end if;
 if p_table is null then result=private.export_organization_before_programs(p_org,p_table,p_offset);return jsonb_set(result,'{tables}',(result->'tables')||'["class_programs"]'::jsonb);end if;
 if p_table not in('class_programs','class_schedules') then return private.export_organization_before_programs(p_org,p_table,p_offset);end if;
 if p_offset is null or p_offset<0 then raise exception 'invalid_export';end if;
 if p_table='class_programs' then select coalesce(jsonb_agg(to_jsonb(r)-'last_request_id'-'last_request_hash'),'[]'::jsonb) into result from(select * from public.class_programs where organization_id=p_org order by id limit 500 offset p_offset) r;
 else select coalesce(jsonb_agg(to_jsonb(r)),'[]'::jsonb) into result from(select * from public.class_schedules where organization_id=p_org order by id limit 500 offset p_offset) r;end if;
 return result;
end $$;
revoke all on function public.export_organization_page(uuid,text,integer) from public,anon;
grant execute on function public.export_organization_page(uuid,text,integer) to authenticated;
