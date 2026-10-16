create function public.report_summary(p_org uuid,p_from date,p_to date)
returns table(paid bigint,refunded bigint,stock_paid bigint,stock_refunded bigint,attendances bigint,sessions bigint)
language sql stable security invoker set search_path = '' as $$
 with bounds as (select p_from::timestamp at time zone timezone start_at,(p_to+1)::timestamp at time zone timezone end_at from public.organizations
 where id=p_org and p_to>=p_from and p_to-p_from<=366)
 select
 (select coalesce(sum(amount),0) from public.payments,bounds where organization_id=p_org and paid_at>=start_at and paid_at<end_at),
 (select coalesce(sum(amount),0) from public.refunds,bounds where organization_id=p_org and created_at>=start_at and created_at<end_at),
 (select coalesce(sum(amount),0) from public.stock_transactions,bounds where organization_id=p_org and kind='payment' and created_at>=start_at and created_at<end_at),
 (select coalesce(sum(amount),0) from public.stock_transactions,bounds where organization_id=p_org and kind='refund' and created_at>=start_at and created_at<end_at),
 (select count(*) from public.attendance_records a join public.class_sessions c on c.id=a.session_id cross join bounds where a.organization_id=p_org and a.present and c.status<>'cancelled' and c.starts_at>=start_at and c.starts_at<end_at),
 (select count(*) from public.class_sessions,bounds where organization_id=p_org and status<>'cancelled' and starts_at>=start_at and starts_at<end_at)
$$;
create function public.export_payments(p_org uuid,p_from date,p_to date)
returns table(paid_at timestamptz,amount integer,currency text,method text,reference text)
language sql stable security invoker set search_path = '' as $$
 select p.paid_at,p.amount,p.currency,p.method,p.reference from public.payments p join public.organizations o on o.id=p.organization_id
 where p.organization_id=p_org and p_to>=p_from and p_to-p_from<=366
 and p.paid_at>=p_from::timestamp at time zone o.timezone and p.paid_at<(p_to+1)::timestamp at time zone o.timezone order by p.paid_at,p.id limit 1001
$$;
create function public.student_attendance_history(p_student uuid)
returns table(session_id uuid,title text,starts_at timestamptz,present boolean)
language sql stable security invoker set search_path = '' as $$
 select c.id,c.title,c.starts_at,a.present from public.attendance_records a join public.class_sessions c on c.id=a.session_id
 where a.student_id=p_student order by c.starts_at desc limit 30
$$;
revoke all on function public.report_summary(uuid,date,date),public.export_payments(uuid,date,date),public.student_attendance_history(uuid) from public,anon;
grant execute on function public.report_summary(uuid,date,date),public.export_payments(uuid,date,date),public.student_attendance_history(uuid) to authenticated;
