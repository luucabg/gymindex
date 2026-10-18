-- Read-only dashboard totals. RLS and the caller's location scopes remain in force.
create function public.academy_overview(p_org uuid,p_location uuid default null)
returns table(active_students bigint,classes_total bigint,classes_today bigint,attendances_today bigint,month_received bigint,month_refunded bigint,overdue_students bigint,overdue_amount bigint)
language sql stable security invoker set search_path='' as $$
 with scope as materialized (
  select l.id,l.timezone,(now() at time zone l.timezone)::date today
  from public.locations l where l.organization_id=p_org and (p_location is null or l.id=p_location)
 ), late_dues as materialized (
  select d.* from public.dues d join scope l on l.id=d.location_id
  where d.organization_id=p_org and not d.voided and d.due_on<l.today
 ), balances as (
  select d.student_id,greatest(0,d.amount-coalesce(p.net,0)) outstanding from late_dues d
  left join lateral (
   select sum(greatest(0,p.amount-
    coalesce((select sum(r.amount) from public.refunds r where r.payment_id=p.id),0)-
    coalesce((select sum(x.amount) from public.payment_disputes x where x.payment_id=p.id and x.status in ('open','lost')),0))) net
   from public.payments p where p.due_id=d.id
  ) p on true
 ), month as (
  select r.* from public.organizations o cross join lateral public.report_summary(
   p_org,date_trunc('month',now() at time zone o.timezone)::date,(now() at time zone o.timezone)::date,p_location
  ) r where o.id=p_org
 ), finance as (
  select exists(select 1 from scope l where private.can_access(p_org,l.id,'finance')) allowed
 )
 select
  (select count(*) from public.students s join scope l on l.id=s.location_id where s.organization_id=p_org and s.active),
  (select count(*) from public.class_sessions c join scope l on l.id=c.location_id where c.organization_id=p_org and c.status<>'cancelled'),
  (select count(*) from public.class_sessions c join scope l on l.id=c.location_id where c.organization_id=p_org and c.status<>'cancelled' and c.starts_at>=l.today::timestamp at time zone l.timezone and c.starts_at<(l.today+1)::timestamp at time zone l.timezone),
  (select count(*) from public.attendance_records a join public.class_sessions c on c.id=a.session_id join scope l on l.id=c.location_id where a.organization_id=p_org and a.present and c.status<>'cancelled' and c.starts_at>=l.today::timestamp at time zone l.timezone and c.starts_at<(l.today+1)::timestamp at time zone l.timezone),
  case when (select allowed from finance) then coalesce((select paid+stock_paid from month),0) end,
  case when (select allowed from finance) then coalesce((select refunded+stock_refunded from month),0) end,
  case when (select allowed from finance) then (select count(distinct student_id) from balances where outstanding>0) end,
  case when (select allowed from finance) then (select coalesce(sum(outstanding),0) from balances) end
$$;
revoke all on function public.academy_overview(uuid,uuid) from public,anon;
grant execute on function public.academy_overview(uuid,uuid) to authenticated;

-- Apply the overdue filter before pagination, using each location's local date.
-- The default preserves existing callers and includes all non-voided fees.
drop function public.fee_balances(uuid,integer,integer,uuid);
create function public.fee_balances(p_org uuid,p_limit integer default 50,p_offset integer default 0,p_location uuid default null,p_overdue boolean default false)
returns table(id uuid,student_id uuid,student_name text,location_id uuid,concept text,amount integer,due_on date,received bigint,refunded bigint,outstanding bigint)
language sql stable security invoker set search_path='' as $$
 select d.id,d.student_id,s.name,d.location_id,d.concept,d.amount,d.due_on,coalesce(p.total,0),coalesce(r.total,0),greatest(0,d.amount-coalesce(p.net,0))
 from public.dues d join public.students s on s.id=d.student_id join public.locations l on l.id=d.location_id
 left join lateral (select sum(p.amount) total,sum(greatest(0,p.amount-(
  coalesce((select sum(amount) from public.refunds where payment_id=p.id),0)+
  coalesce((select sum(amount) from public.payment_disputes where payment_id=p.id and status in ('open','lost')),0)))) net from public.payments p where due_id=d.id) p on true
 left join lateral (select sum(r.amount) total from public.refunds r join public.payments p on p.id=r.payment_id where p.due_id=d.id) r on true
 where d.organization_id=p_org and (p_location is null or d.location_id=p_location) and not d.voided
  and (not p_overdue or (d.due_on<(now() at time zone l.timezone)::date and d.amount>coalesce(p.net,0)))
 order by d.due_on desc,d.id limit least(greatest(p_limit,1),500) offset least(greatest(p_offset,0),100000)
$$;
revoke all on function public.fee_balances(uuid,integer,integer,uuid,boolean) from public,anon;
grant execute on function public.fee_balances(uuid,integer,integer,uuid,boolean) to authenticated;
