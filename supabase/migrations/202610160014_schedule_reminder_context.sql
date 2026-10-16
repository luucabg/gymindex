-- The reminder must identify the exact class in its location's time zone.
drop function public.session_photo_tasks(uuid);
create function public.session_photo_tasks(p_org uuid) returns table(id uuid,title text,location_name text,timezone text,starts_at timestamptz,ends_at timestamptz,remind_at timestamptz)
language sql stable security invoker set search_path='' as $$
 select s.id,s.title,l.name,l.timezone,s.starts_at,s.starts_at+make_interval(mins=>s.duration_minutes),
  s.starts_at+make_interval(mins=>greatest(0,s.duration_minutes-s.reminder_minutes))
 from public.class_sessions s join public.locations l on l.id=s.location_id
 where s.organization_id=p_org and s.status='scheduled' and s.photo_status='pending'
  and s.starts_at>=now()-interval '7 days' and s.starts_at<now()+interval '1 day'
 order by s.starts_at limit 100;
$$;
revoke all on function public.session_photo_tasks(uuid) from public,anon;
grant execute on function public.session_photo_tasks(uuid) to authenticated;
do $$ begin
 if exists(select 1 from pg_extension where extname='pg_cron') then
  execute $job$select cron.schedule('gymindex-schedule-history-cleanup','35 3 * * *',
   $command$delete from cron.job_run_details where jobid in(select jobid from cron.job where jobname in ('gymindex-class-schedules','gymindex-schedule-history-cleanup')) and end_time<now()-interval '7 days'$command$)$job$;
 end if;
end $$;
