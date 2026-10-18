-- No historical student or signed-document values are rewritten.
alter table public.student_disciplines add column grade_color text check(grade_color ~ '^#[0-9a-fA-F]{6}$');
alter table public.student_grade_history add column grade_color text check(grade_color ~ '^#[0-9a-fA-F]{6}$');
create function public.belt_key(p_grade text) returns text language sql immutable parallel safe set search_path='' as $$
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
create function public.is_bjj(p_discipline text) returns boolean language sql immutable parallel safe set search_path='' as $$
 select regexp_replace(translate(lower(btrim(p_discipline)),'áéíóúñ','aeioun'),'[[:space:]/-]+','-','g')=any(array['bjj','jiu-jitsu','jiujitsu','brazilian-jiu-jitsu','jiu-jitsu-brasileno','jiu-jitsu-brasileiro']);
$$;
create function private.check_belt_degrees() returns trigger language plpgsql set search_path='' as $$
declare key text; low integer=0; high integer=20;
begin
 -- Legacy values remain readable and unrelated personal edits do not change them.
 if tg_op='UPDATE' and new.grade is not distinct from old.grade and new.degrees=old.degrees and new.discipline=old.discipline then return new;end if;
 key=public.belt_key(new.grade);
 if btrim(new.grade)='' then high=0;
 elsif public.is_bjj(new.discipline) then
  if key in ('white','blue','purple','brown') then high=4;
  elsif key='black' then high=6;
  elsif key='red-black' then low=7;high=7;
  elsif key='red-white' then low=8;high=8;
  elsif key='red' then low=9;high=9;
  elsif key is not null then high=11;end if;
 end if;
 if new.degrees is null or new.degrees<low or new.degrees>high then raise exception 'invalid_belt_degrees';end if;
 return new;
end $$;
create trigger student_belt_degrees before insert or update on public.student_disciplines for each row execute function private.check_belt_degrees();
revoke all on function private.check_belt_degrees() from public,anon,authenticated;
revoke all on function public.belt_key(text),public.is_bjj(text) from public,anon;
grant execute on function public.belt_key(text),public.is_bjj(text) to authenticated;
drop function public.save_student_discipline(uuid,text,text,integer,date,boolean,integer);
create function public.save_student_discipline(p_student uuid,p_discipline text,p_grade text,p_degrees integer,p_since date,p_active boolean,p_revision integer,p_color text default null) returns uuid
language plpgsql security definer set search_path='' as $$
declare pupil public.students; sport public.student_disciplines; result uuid;
begin
 select * into pupil from public.students where id=p_student;
 perform private.assert_access(pupil.organization_id,pupil.location_id,'students');
 select * into pupil from public.students where id=p_student for update;
 if not exists(select 1 from public.organizations where id=pupil.organization_id and btrim(p_discipline)=any(disciplines)) then raise exception 'invalid_discipline';end if;
 if p_since is not null and (p_since>(now() at time zone (select timezone from public.locations where id=pupil.location_id))::date or p_since<date '1900-01-01') then raise exception 'invalid_grade_date';end if;
 select * into sport from public.student_disciplines where student_id=p_student and discipline=btrim(p_discipline) for update;
 if sport.id is not null then
  if sport.grade=btrim(p_grade) and sport.degrees=p_degrees and sport.grade_since is not distinct from p_since and sport.active=p_active and sport.grade_color is not distinct from nullif(lower(p_color),'') then return sport.id;end if;
  if sport.revision is distinct from p_revision then raise exception 'stale_student_discipline';end if;
  if sport.discipline=pupil.discipline and not p_active then raise exception 'primary_discipline_required';end if;
  update public.student_disciplines set grade_color=nullif(lower(p_color),''),grade=btrim(p_grade),degrees=p_degrees,grade_since=p_since,active=p_active,revision=revision+1,updated_at=now() where id=sport.id returning id into result;
 else
  if p_revision is distinct from 0 then raise exception 'stale_student_discipline';end if;
  insert into public.student_disciplines(organization_id,location_id,student_id,discipline,grade,degrees,grade_since,active,grade_color)
  values(pupil.organization_id,pupil.location_id,p_student,btrim(p_discipline),btrim(p_grade),p_degrees,p_since,p_active,nullif(lower(p_color),'')) returning id into result;
 end if;
 -- Keep old consumers and exports compatible without undoing the new date/degrees.
 if pupil.discipline=btrim(p_discipline) then update public.students set grade=btrim(p_grade) where id=p_student and grade is distinct from btrim(p_grade);end if;
 perform private.audit(pupil.organization_id,'student.discipline_saved',result::text);
 return result;
end $$;

create or replace function private.sync_student_primary_discipline() returns trigger language plpgsql security definer set search_path='' as $$
begin
 insert into public.student_disciplines(organization_id,location_id,student_id,discipline,grade,degrees)
 values(new.organization_id,new.location_id,new.id,new.discipline,new.grade,case when public.is_bjj(new.discipline) then case public.belt_key(new.grade) when 'red-black' then 7 when 'red-white' then 8 when 'red' then 9 else 0 end else 0 end)
 on conflict(student_id,discipline) do update set grade=excluded.grade,grade_since=null,degrees=excluded.degrees,grade_color=null,
  revision=student_disciplines.revision+1,updated_at=now()
 where student_disciplines.grade is distinct from excluded.grade;
 return new;
end $$;
drop function public.save_student_details(uuid,uuid,uuid,text,text,text,boolean,date,text);
create function public.save_student_details(p_org uuid,p_location uuid,p_id uuid,p_name text,p_discipline text,p_grade text,p_active boolean,p_birth_date date,p_identity text,p_color text default null,p_degrees integer default null) returns uuid
language plpgsql security definer set search_path='' as $$
declare pupil public.students; is_new boolean;
begin
 perform private.assert_access(p_org,p_location,'students');
 if p_birth_date is not null and (p_birth_date> (now() at time zone (select timezone from public.locations where id=p_location))::date or p_birth_date<date '1900-01-01') then raise exception 'invalid_birth_date';end if;
 -- Match the existing import lock order. A stale personal-details form must not undo a promotion.
 perform 1 from public.locations where id=p_location and organization_id=p_org and active for update;
 if not found then raise exception 'invalid_location';end if;
 select * into pupil from public.students where id=p_id for update;
 is_new=not found;
 if not is_new then
  if pupil.organization_id<>p_org or pupil.location_id<>p_location then raise exception 'access_denied' using errcode='42501';end if;
  p_discipline=pupil.discipline;p_grade=pupil.grade;
 end if;
 perform public.save_student(p_org,p_location,p_id,p_name,p_discipline,p_grade,p_active);
 insert into public.student_profiles(student_id,organization_id,location_id,birth_date,identity_number)
 values(p_id,p_org,p_location,p_birth_date,upper(btrim(coalesce(p_identity,''))))
 on conflict(student_id) do update set birth_date=excluded.birth_date,identity_number=excluded.identity_number,updated_at=now();
 if is_new then
  update public.student_disciplines set grade_color=nullif(lower(p_color),''),degrees=coalesce(p_degrees,degrees) where student_id=p_id and discipline=p_discipline;
 end if;
 return p_id;
end $$;

create or replace function private.log_student_grade() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if tg_op='INSERT' or old.grade is distinct from new.grade or old.degrees is distinct from new.degrees or old.grade_since is distinct from new.grade_since or old.grade_color is distinct from new.grade_color then
  insert into public.student_grade_history(organization_id,location_id,discipline_id,grade,degrees,effective_on,recorded_by,grade_color)
  values(new.organization_id,new.location_id,new.id,new.grade,new.degrees,new.grade_since,auth.uid(),new.grade_color);
 end if;
 return new;
end $$;
revoke all on function public.save_student_discipline(uuid,text,text,integer,date,boolean,integer,text),public.save_student_details(uuid,uuid,uuid,text,text,text,boolean,date,text,text,integer) from public,anon;
grant execute on function public.save_student_discipline(uuid,text,text,integer,date,boolean,integer,text),public.save_student_details(uuid,uuid,uuid,text,text,text,boolean,date,text,text,integer) to authenticated;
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
  select d.discipline,coalesce(public.belt_key(d.grade),lower(btrim(d.grade))) grade,case when public.belt_key(d.grade) is null then d.grade_color end color,count(*) students from public.student_disciplines d join public.students s on s.id=d.student_id
  where d.organization_id=p_org and d.location_id in(select id from scope) and d.active and s.active group by d.discipline,coalesce(public.belt_key(d.grade),lower(btrim(d.grade))),case when public.belt_key(d.grade) is null then d.grade_color end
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
revoke all on function public.academy_insights(uuid,uuid) from public,anon;
grant execute on function public.academy_insights(uuid,uuid) to authenticated;
do $$declare definition text;begin
 select pg_get_functiondef('public.export_organization_page(uuid,text,integer)'::regprocedure) into definition;
 definition=replace(definition,'"grade","degrees"','"grade","grade_color","degrees"');
 execute definition;
end $$;
