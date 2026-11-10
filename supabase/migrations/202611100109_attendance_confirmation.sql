alter table public.class_sessions
 add column attendance_revision integer not null default 0,
 add column attendance_confirmed_at timestamptz,
 add column attendance_confirmed_by uuid references auth.users(id) on delete set null,
 add column attendance_method text check(attendance_method in ('manual','photo')),
 add column attendance_duration_seconds integer check(attendance_duration_seconds between 0 and 7200),
 add column attendance_confirmation_key text;

-- The existing before trigger serializes writes on the class row. Only an
-- actual write increments the revision, including writes by older clients.
create function private.bump_attendance_revision() returns trigger
language plpgsql security definer set search_path='' as $$
begin
 update public.class_sessions
 set attendance_revision=attendance_revision+1,attendance_confirmation_key=null
 where id=coalesce(new.session_id,old.session_id);
 return null;
end $$;
revoke all on function private.bump_attendance_revision() from public,anon,authenticated,service_role;
create trigger bump_attendance_revision after insert or update or delete on public.attendance_records
 for each row execute function private.bump_attendance_revision();

create function public.confirm_attendance_register(
 p_session uuid,p_revision integer,p_changes jsonb,p_elapsed_seconds integer default null
) returns void language plpgsql security definer set search_path='' as $$
declare session public.class_sessions; item record; confirmation text;
begin
 select * into session from public.class_sessions where id=p_session for update;
 perform private.assert_access(session.organization_id,session.location_id,'attendance');
 if session.status='cancelled' then raise exception 'session_cancelled';end if;
 if p_revision is null or p_revision<0 or p_changes is null or jsonb_typeof(p_changes)<>'array'
  then raise exception 'invalid_attendance';end if;
 if jsonb_array_length(p_changes)>1000 or exists(
  select 1 from jsonb_array_elements(p_changes) c
  where jsonb_typeof(c->'present') is distinct from 'boolean'
   or coalesce(c->>'student_id','') !~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
 ) then raise exception 'invalid_attendance';end if;
 if exists(select 1 from jsonb_array_elements(p_changes) c group by c->>'student_id' having count(*)>1)
  then raise exception 'invalid_attendance';end if;

 confirmation=encode(sha256(convert_to(p_revision::text||':'||p_changes::text,'UTF8')),'hex');
 if session.attendance_confirmation_key=confirmation and session.attendance_confirmed_by=auth.uid() then return;end if;
 if session.attendance_revision<>p_revision then raise exception 'attendance_changed';end if;
 for item in select * from jsonb_to_recordset(p_changes) as c(student_id uuid,present boolean) order by student_id loop
  perform public.record_attendance(p_session,item.student_id,item.present);
 end loop;
 if session.status='scheduled' then perform public.resolve_session_photo(p_session,'manual');end if;
 update public.class_sessions set attendance_revision=attendance_revision+1,
  attendance_confirmed_at=now(),attendance_confirmed_by=auth.uid(),attendance_method='manual',
  attendance_duration_seconds=case when p_elapsed_seconds between 0 and 7200 then p_elapsed_seconds end,
  attendance_confirmation_key=confirmation where id=p_session;
 perform private.audit(session.organization_id,'attendance.confirmed',p_session::text);
end $$;
revoke all on function public.confirm_attendance_register(uuid,integer,jsonb,integer) from public,anon,authenticated,service_role;
grant execute on function public.confirm_attendance_register(uuid,integer,jsonb,integer) to authenticated;
