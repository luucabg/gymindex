-- Filter locations before pagination and aggregation. Existing callers still default to all permitted locations.

drop function public.fee_balances(uuid,integer,integer);

create function public.fee_balances(p_org uuid,p_limit integer default 50,p_offset integer default 0,p_location uuid default null)
returns table(id uuid,student_id uuid,student_name text,location_id uuid,concept text,amount integer,due_on date,received bigint,refunded bigint,outstanding bigint)
language sql stable security invoker set search_path='' as $$
 select d.id,d.student_id,s.name,d.location_id,d.concept,d.amount,d.due_on,coalesce(p.total,0),coalesce(r.total,0),
 greatest(0,d.amount-coalesce(p.net,0))
 from public.dues d join public.students s on s.id=d.student_id
 left join lateral (select sum(p.amount) total,sum(greatest(0,p.amount-(
  coalesce((select sum(amount) from public.refunds where payment_id=p.id),0)+
  coalesce((select sum(amount) from public.payment_disputes where payment_id=p.id and status in ('open','lost')),0)))) net from public.payments p where due_id=d.id) p on true
 left join lateral (select sum(r.amount) total from public.refunds r join public.payments p on p.id=r.payment_id where p.due_id=d.id) r on true
 where d.organization_id=p_org and (p_location is null or d.location_id=p_location) and not d.voided order by d.due_on desc,d.id limit least(greatest(p_limit,1),500) offset least(greatest(p_offset,0),100000)
$$;

revoke all on function public.fee_balances(uuid,integer,integer,uuid) from public,anon;
grant execute on function public.fee_balances(uuid,integer,integer,uuid) to authenticated;

drop function public.payment_history(uuid,integer,integer);

create function public.payment_history(p_org uuid,p_limit integer default 50,p_offset integer default 0,p_location uuid default null)
returns table(id uuid,due_id uuid,amount integer,method text,paid_at timestamptz,reference text,refunded bigint)
language sql stable security invoker set search_path = '' as $$
 select p.id,p.due_id,p.amount,p.method,p.paid_at,p.reference,
 coalesce((select sum(r.amount) from public.refunds r where r.payment_id=p.id),0)
 from public.payments p where p.organization_id=p_org and (p_location is null or p.location_id=p_location) order by p.paid_at desc,p.id limit least(greatest(p_limit,1),500) offset least(greatest(p_offset,0),100000)
$$;

revoke all on function public.payment_history(uuid,integer,integer,uuid) from public,anon;
grant execute on function public.payment_history(uuid,integer,integer,uuid) to authenticated;

drop function public.stock_order_balances(uuid);

create function public.stock_order_balances(p_org uuid,p_location uuid default null) returns table(id uuid,location_id uuid,variant_id uuid,quantity integer,unit_price integer,state text,returned integer,paid bigint,expires_at timestamptz)
language sql stable security invoker set search_path = '' as $$
 select o.id,o.location_id,o.variant_id,o.quantity,o.unit_price,o.state,o.returned,
 coalesce((select sum(case kind when 'payment' then amount else -amount end) from public.stock_transactions where order_id=o.id),0),o.expires_at
 from public.stock_orders o where organization_id=p_org and (p_location is null or location_id=p_location) order by created_at desc limit 200
$$;

revoke all on function public.stock_order_balances(uuid,uuid) from public,anon;
grant execute on function public.stock_order_balances(uuid,uuid) to authenticated;

drop function public.report_summary(uuid,date,date);

create function public.report_summary(p_org uuid,p_from date,p_to date,p_location uuid default null)
returns table(paid bigint,refunded bigint,stock_paid bigint,stock_refunded bigint,attendances bigint,sessions bigint)
language sql stable security invoker set search_path = '' as $$
 with bounds as (select p_from::timestamp at time zone timezone start_at,(p_to+1)::timestamp at time zone timezone end_at from public.organizations
 where id=p_org and p_to>=p_from and p_to-p_from<=366)
 select
 (select coalesce(sum(amount),0) from public.payments,bounds where organization_id=p_org and (p_location is null or location_id=p_location) and paid_at>=start_at and paid_at<end_at),
 (select coalesce(sum(amount),0) from public.refunds,bounds where organization_id=p_org and (p_location is null or location_id=p_location) and created_at>=start_at and created_at<end_at),
 (select coalesce(sum(amount),0) from public.stock_transactions,bounds where organization_id=p_org and (p_location is null or location_id=p_location) and kind='payment' and created_at>=start_at and created_at<end_at),
 (select coalesce(sum(amount),0) from public.stock_transactions,bounds where organization_id=p_org and (p_location is null or location_id=p_location) and kind='refund' and created_at>=start_at and created_at<end_at),
 (select count(*) from public.attendance_records a join public.class_sessions c on c.id=a.session_id cross join bounds where a.organization_id=p_org and (p_location is null or a.location_id=p_location) and a.present and c.status<>'cancelled' and c.starts_at>=start_at and c.starts_at<end_at),
 (select count(*) from public.class_sessions,bounds where organization_id=p_org and (p_location is null or location_id=p_location) and status<>'cancelled' and starts_at>=start_at and starts_at<end_at)
$$;

revoke all on function public.report_summary(uuid,date,date,uuid) from public,anon;
grant execute on function public.report_summary(uuid,date,date,uuid) to authenticated;

drop function public.export_payments(uuid,date,date);

create function public.export_payments(p_org uuid,p_from date,p_to date,p_location uuid default null)
returns table(paid_at timestamptz,amount integer,currency text,method text,reference text)
language sql stable security invoker set search_path = '' as $$
 select p.paid_at,p.amount,p.currency,p.method,p.reference from public.payments p join public.organizations o on o.id=p.organization_id
 where p.organization_id=p_org and (p_location is null or p.location_id=p_location) and p_to>=p_from and p_to-p_from<=366
 and p.paid_at>=p_from::timestamp at time zone o.timezone and p.paid_at<(p_to+1)::timestamp at time zone o.timezone order by p.paid_at,p.id limit 1001
$$;

revoke all on function public.export_payments(uuid,date,date,uuid) from public,anon;
grant execute on function public.export_payments(uuid,date,date,uuid) to authenticated;

drop function public.session_photo_tasks(uuid);

create function public.session_photo_tasks(p_org uuid,p_location uuid default null) returns table(id uuid,title text,location_name text,timezone text,starts_at timestamptz,ends_at timestamptz,remind_at timestamptz)
language sql stable security invoker set search_path='' as $$
 select s.id,s.title,l.name,l.timezone,s.starts_at,s.starts_at+make_interval(mins=>s.duration_minutes),
  s.starts_at+make_interval(mins=>greatest(0,s.duration_minutes-s.reminder_minutes))
 from public.class_sessions s join public.locations l on l.id=s.location_id
 where s.organization_id=p_org and (p_location is null or s.location_id=p_location) and s.status='scheduled' and s.photo_status='pending'
  and s.starts_at>=now()-interval '7 days' and s.starts_at<now()+interval '1 day'
 order by abs(extract(epoch from(s.starts_at+make_interval(mins=>greatest(0,s.duration_minutes-s.reminder_minutes))-now()))),s.id
 limit 100;
$$;

revoke all on function public.session_photo_tasks(uuid,uuid) from public,anon;
grant execute on function public.session_photo_tasks(uuid,uuid) to authenticated;
