-- Old unresolved classes must not crowd today's reminder out of the bounded response.
create or replace function public.session_photo_tasks(p_org uuid) returns table(id uuid,title text,location_name text,timezone text,starts_at timestamptz,ends_at timestamptz,remind_at timestamptz)
language sql stable security invoker set search_path='' as $$
 select s.id,s.title,l.name,l.timezone,s.starts_at,s.starts_at+make_interval(mins=>s.duration_minutes),
  s.starts_at+make_interval(mins=>greatest(0,s.duration_minutes-s.reminder_minutes))
 from public.class_sessions s join public.locations l on l.id=s.location_id
 where s.organization_id=p_org and s.status='scheduled' and s.photo_status='pending'
  and s.starts_at>=now()-interval '7 days' and s.starts_at<now()+interval '1 day'
 order by abs(extract(epoch from(s.starts_at+make_interval(mins=>greatest(0,s.duration_minutes-s.reminder_minutes))-now()))),s.id
 limit 100;
$$;
