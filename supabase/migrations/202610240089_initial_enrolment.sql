-- Optional initial enrolment fee. Existing plans, contracts and dues remain unchanged.
alter table public.membership_plans add column enrolment_fee integer not null default 0 check(enrolment_fee between 0 and 1000000 and (enrolment_fee=0 or interval='month'));
alter table public.student_contracts add column enrolment_fee integer not null default 0 check(enrolment_fee between 0 and 1000000);
alter table public.student_contracts add column enrolment_choice text not null default 'none' check(enrolment_choice in ('none','charge','existing','paid_elsewhere','recorded'));
alter table public.student_contracts add column enrolment_requested text;
alter table public.dues add column enrolment_fee integer not null default 0 check(enrolment_fee between 0 and amount);

-- A recorded fee remains due after cancellation; it is not charged again.
-- An abandoned checkout without a fee obligation does not count as paid.
create function private.enrolment_recorded(p_student uuid) returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.student_contracts c where c.student_id=p_student and
  (c.enrolment_choice in ('existing','paid_elsewhere') or (c.status<>'cancelled' and (c.enrolment_choice='charge' or c.billing_kind='enrolment')) or exists(select 1 from public.dues d where d.contract_id=c.id and not d.voided and (d.enrolment_fee>0 or c.billing_kind='enrolment'))))
$$;
revoke all on function private.enrolment_recorded(uuid) from public,anon,authenticated,service_role;
create function public.student_enrolment_status(p_student uuid) returns boolean language plpgsql stable security definer set search_path='' as $$
declare s public.students;
begin
 select * into s from public.students where id=p_student;perform private.assert_access(s.organization_id,s.location_id,'finance');
 return private.enrolment_recorded(p_student);
end $$;
revoke all on function public.student_enrolment_status(uuid) from public,anon;
grant execute on function public.student_enrolment_status(uuid) to authenticated;

drop function public.create_membership_plan(uuid,uuid,uuid,text,integer,text);
create function public.create_membership_plan(p_org uuid,p_location uuid,p_id uuid,p_name text,p_amount integer,p_interval text,p_enrolment_fee integer default 0) returns uuid language plpgsql security definer set search_path='' as $$
begin
 perform private.assert_access(p_org,p_location,'finance');
 if p_interval is null or p_interval not in ('month','once','enrolment') or p_enrolment_fee is null or p_enrolment_fee not between 0 and 1000000 or (p_enrolment_fee>0 and p_interval<>'month') then raise exception 'invalid_plan';end if;
 if exists(select 1 from public.membership_plans where id=p_id and (interval<>p_interval or enrolment_fee<>p_enrolment_fee)) then raise exception 'idempotency_conflict';end if;
 perform public.create_plan(p_org,p_location,p_id,p_name,p_amount);
 update public.membership_plans set interval=p_interval,enrolment_fee=p_enrolment_fee where id=p_id;return p_id;
end $$;
revoke all on function public.create_membership_plan(uuid,uuid,uuid,text,integer,text,integer) from public,anon;
grant execute on function public.create_membership_plan(uuid,uuid,uuid,text,integer,text,integer) to authenticated;

drop function public.create_student_contract(uuid,uuid,uuid,text,text,date,text,text);
create or replace function public.create_student_contract(p_id uuid,p_plan uuid,p_student uuid,p_payer_name text,p_payer_email text,p_start date,p_terms text,p_provider text default 'manual',p_enrolment_choice text default null) returns uuid
language plpgsql security definer set search_path='' as $$
declare plan public.membership_plans;s public.students;payer uuid;account text;existing public.student_contracts;conn public.square_connections;assignment public.square_location_assignments;fee integer=0;choice text='none';
begin
 select * into plan from public.membership_plans where id=p_plan;perform private.assert_access(plan.organization_id,plan.location_id,'finance');
 select * into s from public.students where id=p_student and organization_id=plan.organization_id and location_id=plan.location_id and active;
 if s.id is null or not plan.active or p_start is null or length(trim(coalesce(p_terms,''))) not between 10 and 5000 or p_provider not in ('manual','stripe','square') then raise exception 'invalid_contract';end if;
 perform pg_advisory_xact_lock(hashtextextended(p_student::text,4));
 select * into existing from public.student_contracts where id=p_id;
 if existing.id is not null then
  if existing.plan_id<>p_plan or existing.student_id<>p_student or existing.starts_on<>p_start or existing.terms_text<>p_terms or existing.provider<>p_provider or existing.enrolment_requested is distinct from p_enrolment_choice then raise exception 'idempotency_conflict';end if;return p_id;
 end if;
 if plan.enrolment_fee>0 then
  if p_provider='stripe' then raise exception 'enrolment_provider_not_supported';end if;
  if private.enrolment_recorded(s.id) then choice='recorded';
  elsif p_enrolment_choice in ('existing','paid_elsewhere') then choice=p_enrolment_choice;
  elsif p_enrolment_choice='charge' then fee=plan.enrolment_fee;choice='charge';
  else raise exception 'enrolment_choice_required';end if;
 elsif p_enrolment_choice is not null then raise exception 'invalid_enrolment_choice';
 end if;
 if plan.interval='enrolment' and private.enrolment_recorded(s.id) then raise exception 'enrolment_already_recorded';end if;
 account='manual:'||plan.organization_id::text;
 if p_provider='stripe' then
  select account_id into account from public.payment_connections where billing_entity_id=plan.billing_entity_id and charges_enabled and environment='sandbox';
  if account is null then raise exception 'stripe_not_connected';end if;
 elsif p_provider='square' then
  select * into conn from public.square_connections where billing_entity_id=plan.billing_entity_id and organization_id=plan.organization_id and status='connected';
  select * into assignment from public.square_location_assignments where location_id=plan.location_id and billing_entity_id=conn.billing_entity_id;
  if conn.billing_entity_id is null or assignment.location_id is null then raise exception 'square_not_connected';end if;
  -- Existing ledger account strings are namespaced; no Square ID enters a Stripe field.
  account='square:sandbox:'||conn.merchant_id;
 end if;
 insert into public.payers(organization_id,location_id,name,email) values(plan.organization_id,plan.location_id,trim(p_payer_name),nullif(lower(trim(p_payer_email)),'')) returning id into payer;
 insert into public.student_contracts(id,organization_id,location_id,student_id,plan_id,payer_id,amount,account_id,provider,starts_on,renews,terms_version,terms_text,terms_accepted_at,status,discipline,enrolment_fee,enrolment_choice,enrolment_requested)
 values(p_id,plan.organization_id,plan.location_id,s.id,plan.id,payer,plan.amount,account,p_provider,p_start,plan.interval='month',p_id::text,p_terms,case when p_provider='manual' then now() end,case when p_provider='manual' then 'active' else 'pending' end,s.discipline,fee,choice,p_enrolment_choice);
 if p_provider='square' then
  insert into public.square_contracts(contract_id,organization_id,location_id,billing_entity_id,merchant_id,square_location_id)
  values(p_id,plan.organization_id,plan.location_id,conn.billing_entity_id,conn.merchant_id,assignment.square_location_id);
 end if;
 if plan.interval='once' and p_provider='manual' then perform public.create_service_due(gen_random_uuid(),p_id,p_start,(p_start+interval '1 month')::date,p_start);end if;
 perform private.audit(plan.organization_id,'contract.created',p_id::text);perform private.sync_student_incidents(s.id);return p_id;
end $$;
revoke all on function public.create_student_contract(uuid,uuid,uuid,text,text,date,text,text,text) from public,anon;
grant execute on function public.create_student_contract(uuid,uuid,uuid,text,text,date,text,text,text) to authenticated;

create or replace function private.set_contract_kind() returns trigger language plpgsql set search_path='' as $$
begin
 select interval into new.billing_kind from public.membership_plans where id=new.plan_id;
 if new.provider='stripe' and new.billing_kind<>'month' then raise exception 'one_off_online_not_available';end if;
 if exists(select 1 from public.membership_plans where id=new.plan_id and enrolment_fee>0) and new.enrolment_choice='none' then raise exception 'enrolment_choice_required';end if;
 return new;
end $$;

-- Central calculation covers both manual entry and the hosted billing cycle.
create function private.enrolment_due() returns trigger language plpgsql security definer set search_path='' as $$
declare c public.student_contracts;
begin
 if new.contract_id is null then return new;end if;
 select * into c from public.student_contracts where id=new.contract_id;
 if c.enrolment_fee=0 then return new;end if;
 if c.billing_kind<>'month' or new.service_period_start is null or not exists(select 1 from generate_series(0,120) m where private.period_boundary(c.starts_on,m)=new.service_period_start and private.period_boundary(c.starts_on,m+1)=new.service_period_end) then raise exception 'invalid_service_period';end if;
 new.enrolment_fee=case when new.service_period_start=c.starts_on then c.enrolment_fee else 0 end;
 if c.provider='manual' and new.amount=c.amount then new.amount=new.amount+new.enrolment_fee;end if;
 if new.amount<>c.amount+new.enrolment_fee then raise exception 'invalid_period_amount';end if;
 return new;
end $$;
revoke all on function private.enrolment_due() from public,anon,authenticated,service_role;
create trigger enrolment_due before insert on public.dues for each row execute function private.enrolment_due();

create or replace function public.prepare_square_checkout_before_preflight(p_hash text,p_terms text,p_recurring boolean) returns jsonb language plpgsql security definer set search_path='' as $$
declare result jsonb;r private.square_checkout_requests;
begin
 result=public.prepare_square_checkout_v4(p_hash,p_terms,p_recurring);
 update private.square_checkout_requests set snapshot=snapshot||jsonb_build_object('flow','direct','enrolment_fee',(select enrolment_fee from public.student_contracts where id=contract_id)) where operation_id=(result->>'operation')::uuid and attempts=0;
 select * into r from private.square_checkout_requests where operation_id=(result->>'operation')::uuid;
 return result||jsonb_build_object('intent',case when r.snapshot->>'flow'='direct' and r.snapshot->>'kind'<>'month' then 'CHARGE' else 'STORE' end,'amount',(r.snapshot->>'amount')::integer+coalesce((r.snapshot->>'enrolment_fee')::integer,0));
end $$;

create or replace function public.apply_square_period(p_event uuid,p_attempt integer,p_contract uuid,p_invoice text,p_amount integer,p_due date,p_start date,p_end date,p_state text,p_voided boolean,p_payments jsonb) returns void language plpgsql security definer set search_path='' as $$
declare b public.square_contracts;c public.student_contracts;d public.dues;item jsonb;payment uuid;resource_kind text;
begin
 select * into b from public.square_contracts where contract_id=p_contract;perform private.assert_square_claim(p_event,p_attempt,b.merchant_id);
 select * into c from public.student_contracts where id=p_contract and provider='square' for update;
 resource_kind=case when c.billing_kind='month' then 'invoice' else 'order' end;
 if c.id is null or p_amount<>(c.amount+case when p_start=c.starts_on then c.enrolment_fee else 0 end) or p_due is null or not exists(select 1 from public.square_resource_links where merchant_id=b.merchant_id and kind=resource_kind and external_id=p_invoice and contract_id=c.id) then raise exception 'square_invoice_mismatch';end if;
 if p_state not in ('open','processing','action_required','failed','confirmed','disputed') or jsonb_typeof(p_payments)<>'array' or jsonb_array_length(p_payments)>50 then raise exception 'invalid_payments';end if;
 if c.billing_kind='enrolment' then
  if p_start is not null or p_end is not null then raise exception 'enrolment_has_no_coverage';end if;
 elsif p_start is null or p_end is null or not exists(select 1 from generate_series(0,120) m where private.period_boundary(c.starts_on,m)=p_start and private.period_boundary(c.starts_on,m+1)=p_end and (c.billing_kind='month' or m=0)) then raise exception 'invalid_service_period';end if;
 if c.cancellation_effective_on is not null and p_start>=c.cancellation_effective_on and not p_voided then raise exception 'invoice_after_cancellation_requires_review';end if;
 select * into d from public.dues where account_id=c.account_id and provider_invoice_id=p_invoice for update;
 if d.id is not null and (d.contract_id<>c.id or d.amount<>p_amount or d.service_period_start is distinct from p_start or d.service_period_end is distinct from p_end) then raise exception 'period_assignment_conflict';end if;
 if exists(select 1 from public.dues where contract_id=c.id and id<>coalesce(d.id,'00000000-0000-0000-0000-000000000000') and not voided and service_period_start<p_end and service_period_end>p_start) then raise exception 'period_overlap';end if;
 insert into public.dues(id,organization_id,location_id,student_id,billing_entity_id,concept,amount,due_on,contract_id,provider_invoice_id,account_id,service_period_start,service_period_end,collection_state,voided)
 values(coalesce(d.id,gen_random_uuid()),c.organization_id,c.location_id,c.student_id,b.billing_entity_id,(select name from public.membership_plans where id=c.plan_id),p_amount,p_due,c.id,p_invoice,c.account_id,p_start,p_end,p_state,p_voided)
 on conflict(id) do update set collection_state=excluded.collection_state,voided=excluded.voided returning * into d;
 for item in select value from jsonb_array_elements(p_payments) loop
  if not exists(select 1 from public.square_resource_links where merchant_id=b.merchant_id and kind='payment' and external_id=item->>'id' and contract_id=c.id) then raise exception 'unmapped_payment';end if;
  if exists(select 1 from public.payments where account_id=c.account_id and provider_reference=item->>'id' and (due_id<>d.id or amount<>(item->>'amount')::integer)) then raise exception 'provider_payment_conflict';end if;
  insert into public.payments(id,organization_id,location_id,due_id,amount,method,paid_at,account_id,provider_reference)
  values(gen_random_uuid(),c.organization_id,c.location_id,d.id,(item->>'amount')::integer,'square',(item->>'paid_at')::timestamptz,c.account_id,item->>'id')
  on conflict(account_id,provider_reference) do nothing returning id into payment;
 end loop;
 if (select coalesce(sum(amount),0) from public.payments where due_id=d.id)>d.amount then raise exception 'invoice_overpayment';end if;
 perform private.sync_student_incidents(c.student_id);
end $$;

create or replace function public.payer_offer(p_hash text) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare l public.payer_links;c public.student_contracts;plan public.membership_plans;completed boolean;paid boolean;covered_until date;day date;next_on date;
begin
 l=private.payer_link(p_hash);select * into c from public.student_contracts where id=l.contract_id;
 select * into plan from public.membership_plans where id=c.plan_id;select (now() at time zone timezone)::date into day from public.locations where id=c.location_id;
 select max(service_period_end) into covered_until from public.dues where contract_id=c.id and not voided and service_period_start<=day and service_period_end>day and private.due_net(id)>=amount;
 if c.renews and c.cancellation_received_at is null then select min(private.period_boundary(c.starts_on,m)) into next_on from generate_series(1,120) m where private.period_boundary(c.starts_on,m)>day;end if;
 completed=exists(select 1 from public.payer_checkout_attempts where contract_id=c.id and status='complete');
 paid=exists(select 1 from public.dues where contract_id=c.id and not voided and private.due_net(id)>=amount);
 return jsonb_build_object('academy',(select name from public.organizations where id=c.organization_id),'location',(select name from public.locations where id=c.location_id),
 'recipient',(select name from public.billing_entities where id=plan.billing_entity_id),'starts_on',c.starts_on,'renews',c.renews,
 'plan',plan.name,'amount',c.amount,'currency',c.currency,'interval',plan.interval,'terms',c.terms_text,'terms_version',c.terms_version,'provider',c.provider,
 'state',case when c.cancellation_received_at is not null then 'cancellation' when c.billing_kind='enrolment' and paid then 'paid' when c.billing_kind<>'enrolment' and covered_until is not null then 'covered' when completed then 'pending' else 'unconfirmed' end,
 'coverage_end',case when c.billing_kind='enrolment' then null else covered_until end,'cancellation_on',c.cancellation_effective_on,'cancellation_received_at',c.cancellation_received_at,
 'next_renewal_on',next_on,'enrolment_fee',c.enrolment_fee,'enrolment_choice',c.enrolment_choice,'first_amount',c.amount+c.enrolment_fee,'first_period_end',private.period_boundary(c.starts_on,1),
 'can_pay',c.status='pending' and c.cancellation_received_at is null and c.provider<>'manual' and not completed,
 'can_verify',exists(select 1 from public.payers where id=c.payer_id and email is not null),
 'can_update_card',exists(select 1 from public.square_contracts where contract_id=c.id and subscription_id is not null) or c.stripe_subscription_id is not null,
 'expires_at',l.expires_at);
end $$;
