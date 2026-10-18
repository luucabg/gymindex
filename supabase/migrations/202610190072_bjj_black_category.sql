-- Group BJJ senior appearances under Black without rewriting any rank or history.
create or replace function public.belt_key(p_grade text) returns text language sql immutable parallel safe set search_path='' as $$
 select case regexp_replace(translate(lower(btrim(p_grade)),'áàâãäéèêëíìîïóòôõöúùûüñç','aaaaaeeeeiiiiooooouuuunc'),'[[:space:]/-]+','-','g')
 when 'white' then 'white'
 when 'blanco' then 'white'
 when 'branco' then 'white'
 when 'blanca' then 'white'
 when 'branca' then 'white'
 when 'blue' then 'blue'
 when 'azul' then 'blue'
 when 'purple' then 'purple'
 when 'morado' then 'purple'
 when 'roxo' then 'purple'
 when 'violeta' then 'purple'
 when 'morada' then 'purple'
 when 'roxa' then 'purple'
 when 'brown' then 'brown'
 when 'marron' then 'brown'
 when 'castanho' then 'brown'
 when 'marrom' then 'brown'
 when 'castanha' then 'brown'
 when 'black' then 'black'
 when 'negro' then 'black'
 when 'preto' then 'black'
 when 'negra' then 'black'
 when 'preta' then 'black'
 when 'grey-white' then 'grey-white'
 when 'gris-blanco' then 'grey-white'
 when 'cinzento-branco' then 'grey-white'
 when 'gray-white' then 'grey-white'
 when 'gray-blanco' then 'grey-white'
 when 'gray-branco' then 'grey-white'
 when 'cinza-white' then 'grey-white'
 when 'cinza-blanco' then 'grey-white'
 when 'cinza-branco' then 'grey-white'
 when 'grey' then 'grey'
 when 'gris' then 'grey'
 when 'cinzento' then 'grey'
 when 'gray' then 'grey'
 when 'cinza' then 'grey'
 when 'grey-black' then 'grey-black'
 when 'gris-negro' then 'grey-black'
 when 'cinzento-preto' then 'grey-black'
 when 'gray-black' then 'grey-black'
 when 'gray-negro' then 'grey-black'
 when 'gray-preto' then 'grey-black'
 when 'cinza-black' then 'grey-black'
 when 'cinza-negro' then 'grey-black'
 when 'cinza-preto' then 'grey-black'
 when 'yellow-white' then 'yellow-white'
 when 'amarillo-blanco' then 'yellow-white'
 when 'amarelo-branco' then 'yellow-white'
 when 'amarilla-white' then 'yellow-white'
 when 'amarilla-blanco' then 'yellow-white'
 when 'amarilla-branco' then 'yellow-white'
 when 'amarela-white' then 'yellow-white'
 when 'amarela-blanco' then 'yellow-white'
 when 'amarela-branco' then 'yellow-white'
 when 'yellow' then 'yellow'
 when 'amarillo' then 'yellow'
 when 'amarelo' then 'yellow'
 when 'amarilla' then 'yellow'
 when 'amarela' then 'yellow'
 when 'yellow-black' then 'yellow-black'
 when 'amarillo-negro' then 'yellow-black'
 when 'amarelo-preto' then 'yellow-black'
 when 'amarilla-black' then 'yellow-black'
 when 'amarilla-negro' then 'yellow-black'
 when 'amarilla-preto' then 'yellow-black'
 when 'amarela-black' then 'yellow-black'
 when 'amarela-negro' then 'yellow-black'
 when 'amarela-preto' then 'yellow-black'
 when 'orange-white' then 'orange-white'
 when 'naranja-blanco' then 'orange-white'
 when 'laranja-branco' then 'orange-white'
 when 'orange' then 'orange'
 when 'naranja' then 'orange'
 when 'laranja' then 'orange'
 when 'orange-black' then 'orange-black'
 when 'naranja-negro' then 'orange-black'
 when 'laranja-preto' then 'orange-black'
 when 'green-white' then 'green-white'
 when 'verde-blanco' then 'green-white'
 when 'verde-branco' then 'green-white'
 when 'green' then 'green'
 when 'verde' then 'green'
 when 'green-black' then 'green-black'
 when 'verde-negro' then 'green-black'
 when 'verde-preto' then 'green-black'
 when 'black-red' then 'red-black'
 when 'negro-rojo' then 'red-black'
 when 'preto-vermelho' then 'red-black'
 when 'red-black' then 'red-black'
 when 'rojo-negro' then 'red-black'
 when 'vermelho-preto' then 'red-black'
 when 'red-white' then 'red-white'
 when 'rojo-blanco' then 'red-white'
 when 'vermelho-branco' then 'red-white'
 when 'red' then 'red'
 when 'rojo' then 'red'
 when 'vermelho' then 'red'
 when 'roja' then 'red'
 when 'vermelha' then 'red'
 end;
$$;

create or replace function public.academy_insights(p_org uuid,p_location uuid default null) returns jsonb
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
  select d.discipline,case when public.is_bjj(d.discipline) and public.belt_key(d.grade) in ('black','red-black','red-white','red') then 'black' else coalesce(public.belt_key(d.grade),lower(btrim(d.grade))) end grade,case when public.belt_key(d.grade) is null then d.grade_color end color,count(*) students from public.student_disciplines d join public.students s on s.id=d.student_id
  where d.organization_id=p_org and d.location_id in(select id from scope) and d.active and s.active group by 1,2,3
 ), ranked as (select *,row_number() over(partition by discipline order by students desc,grade) rank from grade_counts),
 belts as (
  select discipline,grade,color,students,false other from ranked where rank<=7
  union all select discipline,'' grade,null::text color,sum(students),true other from ranked where rank>7 group by discipline
 )
 select jsonb_build_object(
  'income',case when coalesce((select finance from bounds),false) then (select jsonb_agg(to_jsonb(i) order by month) from income i) end,
  'movements',case when coalesce((select finance from bounds),false) then coalesce((select jsonb_agg(to_jsonb(r) order by occurred_at desc,id desc) from recent r),'[]'::jsonb) end,
  'belts',coalesce((select jsonb_agg(to_jsonb(g) order by discipline,other,students desc,grade) from belts g),'[]'::jsonb)
 );
$$;
