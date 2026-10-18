-- Small, RLS-filtered summaries. No browser download of the complete ledger or student list.
create index refunds_location_created on public.refunds(organization_id,location_id,created_at desc,id);
create index stock_transactions_location_created on public.stock_transactions(organization_id,location_id,created_at desc,id);
create function public.academy_insights(p_org uuid,p_location uuid default null) returns jsonb
language sql stable security invoker set search_path='' as $$
 with scope as materialized (
  select id from public.locations where organization_id=p_org and (p_location is null or id=p_location)
 ), bounds as (
  select o.timezone,date_trunc('month',now() at time zone o.timezone)::date this_month,
   (date_trunc('month',now() at time zone o.timezone)-interval '5 months') at time zone o.timezone first_at,
   ((now() at time zone o.timezone)::date+1)::timestamp at time zone o.timezone end_at,
   exists(select 1 from scope where private.can_access(p_org,id,'finance')) finance
  from public.organizations o where o.id=p_org
 ), months as (
  select (b.this_month-make_interval(months=>n))::date as month from bounds b cross join generate_series(5,0,-1) n
 ), money as (
  select date_trunc('month',p.paid_at at time zone b.timezone)::date as month,p.amount::bigint fee_paid,0::bigint stock_paid,0::bigint refunded
  from public.payments p cross join bounds b where p.organization_id=p_org and p.location_id in(select id from scope) and p.paid_at>=b.first_at and p.paid_at<b.end_at
  union all
  select date_trunc('month',r.created_at at time zone b.timezone)::date,0,0,r.amount
  from public.refunds r cross join bounds b where r.organization_id=p_org and r.location_id in(select id from scope) and r.created_at>=b.first_at and r.created_at<b.end_at
  union all
  select date_trunc('month',s.created_at at time zone b.timezone)::date,0,case when s.kind='payment' then s.amount else 0 end,case when s.kind='refund' then s.amount else 0 end
  from public.stock_transactions s cross join bounds b where s.organization_id=p_org and s.location_id in(select id from scope) and s.created_at>=b.first_at and s.created_at<b.end_at
 ), income as (
  select m.month,coalesce(sum(x.fee_paid),0) fee_paid,coalesce(sum(x.stock_paid),0) stock_paid,coalesce(sum(x.refunded),0) refunded,
   coalesce(sum(x.fee_paid+x.stock_paid-x.refunded),0) net
  from months m left join money x using(month) group by m.month order by m.month
 ), recent_payments as (
  select p.id,p.location_id,p.due_id,p.amount,p.method,p.paid_at occurred_at,'fee_payment'::text kind
  from public.payments p where p.organization_id=p_org and p.location_id in(select id from scope) order by p.paid_at desc,p.id desc limit 10
 ), recent_refunds as (
  select r.id,r.location_id,p.due_id,-r.amount amount,p.method,r.created_at occurred_at,'fee_refund'::text kind
  from public.refunds r join public.payments p on p.id=r.payment_id where r.organization_id=p_org and r.location_id in(select id from scope) order by r.created_at desc,r.id desc limit 10
 ), recent_stock as (
  select t.id,t.location_id,t.order_id,case when t.kind='payment' then t.amount else -t.amount end amount,t.method,t.created_at occurred_at,
   case when t.kind='payment' then 'stock_payment' else 'stock_refund' end kind
  from public.stock_transactions t where t.organization_id=p_org and t.location_id in(select id from scope) order by t.created_at desc,t.id desc limit 10
 ), movements as (
  select p.id,p.location_id,p.amount,p.method,p.occurred_at,p.kind,s.id student_id,s.name student_name,d.concept
  from (select * from recent_payments union all select * from recent_refunds) p join public.dues d on d.id=p.due_id join public.students s on s.id=d.student_id
  union all
  select t.id,t.location_id,t.amount,t.method,t.occurred_at,t.kind,s.id,s.name,v.name
  from recent_stock t join public.stock_orders o on o.id=t.order_id left join public.students s on s.id=o.student_id left join public.product_variants v on v.id=o.variant_id
 ), recent as (select * from movements order by occurred_at desc,id desc limit 10),
 grade_counts as (
  select d.discipline,d.grade,count(*) students from public.student_disciplines d join public.students s on s.id=d.student_id
  where d.organization_id=p_org and d.location_id in(select id from scope) and d.active and s.active group by d.discipline,d.grade
 ), ranked as (select *,row_number() over(partition by discipline order by students desc,grade) rank from grade_counts),
 belts as (
  select discipline,grade,students,false other from ranked where rank<=7
  union all select discipline,'' grade,sum(students),true other from ranked where rank>7 group by discipline
 )
 select jsonb_build_object(
  'income',case when coalesce((select finance from bounds),false) then (select jsonb_agg(to_jsonb(i) order by month) from income i) end,
  'movements',case when coalesce((select finance from bounds),false) then coalesce((select jsonb_agg(to_jsonb(r) order by occurred_at desc,id desc) from recent r),'[]'::jsonb) end,
  'belts',coalesce((select jsonb_agg(to_jsonb(g) order by discipline,other,students desc,grade) from belts g),'[]'::jsonb)
 );
$$;
revoke all on function public.academy_insights(uuid,uuid) from public,anon;
grant execute on function public.academy_insights(uuid,uuid) to authenticated;
