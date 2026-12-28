-- Direct charges belong to each approved merchant. Production is closed until
-- both a reviewed server release and a separate per-recipient decision exist.
create table private.stripe_connect_authorizations (
 billing_entity_id uuid primary key references public.billing_entities(id) on delete cascade,
 approved_at timestamptz not null default now(),
 check (isfinite(approved_at))
);
alter table private.stripe_connect_authorizations enable row level security;
revoke all on private.stripe_connect_authorizations from public,anon,authenticated,service_role;

create function private.connect_mode(p_entity uuid) returns text
language sql stable security definer set search_path='' as $$
 select case when p.environment='sandbox' then 'sandbox'
  when p.environment='live' and p.account_id='acct_1URcU0L1q22tuLIq' and exists(
   select 1 from private.stripe_connect_authorizations a where a.billing_entity_id=e.id and a.approved_at<=now()
  ) then 'live' end
 from private.saas_provider_policy p cross join public.billing_entities e where p.id and e.id=p_entity and e.country<>'RU'
$$;
revoke all on function private.connect_mode(uuid) from public,anon,authenticated,service_role;

create function public.connect_account_scope(p_entity uuid) returns text
language sql stable security definer set search_path='' as $$select private.connect_mode(p_entity)$$;
alter table public.payment_connections drop constraint payment_connections_environment_check;
alter table public.payment_connections add constraint payment_connections_environment_check check(environment in ('sandbox','live'));
create function public.bind_connect_account(p_entity uuid,p_account text,p_environment text,p_enabled boolean,p_submitted boolean) returns void
language plpgsql security definer set search_path='' as $$
begin
 if p_environment is null or private.connect_mode(p_entity) is distinct from p_environment then raise exception 'connect_unavailable';end if;
 if p_account is null or p_account !~ '^acct_[A-Za-z0-9]+$' or p_account in ('acct_1URcU0L1q22tuLIq','acct_1URcU7LTwBWJk28b')
 or exists(select from private.saas_provider_policy where account_id=p_account) then raise exception 'invalid_account';end if;
 insert into public.payment_connections(organization_id,billing_entity_id,account_id,environment,charges_enabled,details_submitted)
 select organization_id,id,p_account,p_environment,p_enabled,p_submitted from public.billing_entities where id=p_entity
 on conflict(billing_entity_id) do update set charges_enabled=excluded.charges_enabled,details_submitted=excluded.details_submitted
 where public.payment_connections.account_id=p_account and public.payment_connections.environment=p_environment;
 if not found then raise exception 'account_assignment_conflict';end if;
end $$;

create or replace function public.bind_payment_connection(p_entity uuid,p_account text,p_enabled boolean,p_submitted boolean) returns void
language sql security definer set search_path='' as $$
 select public.bind_connect_account(p_entity,p_account,'sandbox',p_enabled,p_submitted)
$$;

-- Keep the existing platform and Square constraints. Only a mapped live
-- connected account can own a live Stripe tuition event. Its existing history
-- can still reconcile after new sales have been suspended.
alter table public.provider_events add column connect_account_id text references public.payment_connections(account_id);
create index provider_events_connect on public.provider_events(connect_account_id) where connect_account_id is not null;
create function private.scope_connect_event() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if new.provider='stripe' and new.environment='live' and new.account_id<>'acct_1URcU0L1q22tuLIq' then
  select account_id into new.connect_account_id from public.payment_connections where account_id=new.account_id and environment='live';
  if not found then raise exception 'unknown_account';end if;
 end if;
 return new;
end $$;
revoke all on function private.scope_connect_event() from public,anon,authenticated,service_role;
create trigger stamp_connect_scope before insert or update of account_id,provider,environment,connect_account_id on public.provider_events for each row execute function private.scope_connect_event();
alter table public.provider_events drop constraint provider_events_environment_check;
alter table public.provider_events add constraint provider_events_environment_check check(environment='sandbox' or environment='live' and
 (provider='square' or provider='stripe' and (account_id='acct_1URcU0L1q22tuLIq' or connect_account_id is not null and account_id=connect_account_id)));

create function public.ingest_connect_event(p_account text,p_environment text,p_event text,p_type text,p_object text) returns uuid
language plpgsql security definer set search_path='' as $$
declare result uuid;
begin
 if not exists(select 1 from public.payment_connections c join private.saas_provider_policy s on s.id and s.environment=c.environment
   where c.account_id=p_account and c.environment=p_environment and c.account_id is distinct from s.account_id)
 then raise exception 'unknown_account';end if;
 if p_type not in ('account.updated','account.application.deauthorized','customer.subscription.created','customer.subscription.updated','customer.subscription.deleted',
   'invoice.paid','invoice.payment_action_required','invoice.payment_failed','invoice.finalized','refund.created','refund.updated','charge.dispute.created',
   'charge.dispute.updated','charge.dispute.closed','checkout.session.completed','checkout.session.expired')
   or p_type='account.updated' and p_account is distinct from p_object then raise exception 'unsupported_event';end if;
 insert into public.provider_events(provider,environment,account_id,event_id,event_type,object_id)
 values('stripe',p_environment,p_account,p_event,p_type,p_object)
 on conflict(provider,environment,account_id,event_id) do nothing returning id into result;
 if result is null then
  select id into result from public.provider_events where provider='stripe' and account_id=p_account and environment=p_environment and event_id=p_event and event_type=p_type and object_id=p_object;
  if result is null then raise exception 'event_conflict';end if;
 elsif p_type='account.application.deauthorized' then
  update public.payment_connections set charges_enabled=false,details_submitted=false where account_id=p_account and environment=p_environment;
 end if;
 return result;
end $$;

create or replace function public.finish_payer_checkout(p_operation uuid,p_external text,p_status text) returns void
language plpgsql security definer set search_path='' as $$
begin
 if p_status not in ('open','complete','expired') or p_external is null or not exists(
 select from public.payer_checkout_attempts a join public.student_contracts c on c.id=a.contract_id
 join public.payment_connections b on b.account_id=c.account_id and b.organization_id=c.organization_id
 where a.id=p_operation and c.provider='stripe' and p_external ~ (case when b.environment='live' then '^cs_live_' else '^cs_test_' end)
 ) then raise exception 'invalid_checkout';end if;
 update public.payer_checkout_attempts set external_id=p_external,status=p_status
 where id=p_operation and (external_id is null or external_id=p_external) and status not in ('complete','expired');
 if not found and not exists(select 1 from public.payer_checkout_attempts where id=p_operation and external_id=p_external and status=p_status) then raise exception 'checkout_conflict';end if;
 perform public.complete_billing_operation(p_operation,p_external,null);
end $$;

create function public.apply_connect_payment(p_event uuid,p_attempt integer,p_account text,p_operation uuid,p_session text,p_customer text,p_payment text,p_amount integer,p_paid timestamptz) returns void
language plpgsql security definer set search_path='' as $$
declare c public.student_contracts;plan public.membership_plans;due uuid; period date;
begin
 perform private.assert_event_claim(p_event,p_attempt,p_account);
 select s.* into c from public.student_contracts s join public.payer_checkout_attempts a on a.contract_id=s.id
 join public.billing_operations b on b.id=a.id and b.target_id=s.id and b.kind='tuition_checkout' and b.organization_id=s.organization_id
 join public.provider_events e on e.id=p_event and e.provider='stripe' and e.object_id=p_session and e.event_type='checkout.session.completed'
 join public.payment_connections pc on pc.account_id=s.account_id and pc.organization_id=s.organization_id and pc.environment=e.environment
 where a.id=p_operation and (a.external_id is null or a.external_id=p_session) and a.status<>'expired' and s.provider='stripe'
 and s.account_id=p_account and s.stripe_customer_id=p_customer and s.billing_kind in ('once','enrolment') and s.terms_accepted_at is not null
 and s.amount=p_amount and (s.stripe_session_id is null or s.stripe_session_id=p_session) for update of s;
 if not found or p_payment is null or p_payment !~ '^pi_' or p_paid is null or not isfinite(p_paid) then raise exception 'invalid_connect_payment';end if;
 select * into strict plan from public.membership_plans where id=c.plan_id;
 perform public.finish_payer_checkout(p_operation,p_session,'complete');
 if c.billing_kind='once' then period=private.period_boundary(c.starts_on,1);end if;
 insert into public.dues(id,organization_id,location_id,student_id,billing_entity_id,concept,amount,due_on,contract_id,provider_invoice_id,account_id,service_period_start,service_period_end,collection_state)
 values(gen_random_uuid(),c.organization_id,c.location_id,c.student_id,plan.billing_entity_id,plan.name,c.amount,c.starts_on,c.id,p_session,p_account,
  case when period is not null then c.starts_on end,period,'confirmed')
 on conflict(account_id,provider_invoice_id) do update set collection_state='confirmed'
 where public.dues.contract_id=c.id and public.dues.amount=c.amount returning id into due;
 if due is null or exists(select from public.payments where account_id=p_account and (provider_reference=p_payment or due_id=due)
   and (due_id<>due or amount<>p_amount or provider_reference is distinct from p_payment)) then raise exception 'provider_payment_conflict';end if;
 insert into public.payments(id,organization_id,location_id,due_id,amount,method,paid_at,account_id,provider_reference)
 values(gen_random_uuid(),c.organization_id,c.location_id,due,p_amount,'stripe',p_paid,p_account,p_payment)
 on conflict(account_id,provider_reference) do nothing;
 update public.student_contracts set stripe_session_id=p_session,status=case when status='pending' then 'active' else status end,last_synced_at=now(),provider_status='paid',provider_period_end=period,cancellation_sync_pending=false where id=c.id;
 perform private.sync_student_incidents(c.student_id);
end $$;
revoke all on function public.connect_account_scope(uuid),public.bind_connect_account(uuid,text,text,boolean,boolean),public.ingest_connect_event(text,text,text,text,text),public.apply_connect_payment(uuid,integer,text,uuid,text,text,text,integer,timestamptz) from public,anon,authenticated;
grant execute on function public.connect_account_scope(uuid),public.bind_connect_account(uuid,text,text,boolean,boolean),public.ingest_connect_event(text,text,text,text,text),public.apply_connect_payment(uuid,integer,text,uuid,text,text,text,integer,timestamptz) to service_role;

-- Retain all earlier checks on tenant, plan, scheduling, prior payments and notices.
CREATE OR REPLACE FUNCTION public.create_student_contract(p_id uuid, p_plan uuid, p_student uuid, p_payer_name text, p_payer_email text, p_start date, p_terms text, p_provider text DEFAULT 'manual'::text, p_enrolment_choice text DEFAULT NULL::text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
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
  if private.enrolment_recorded(s.id) then choice='recorded';
  elsif p_enrolment_choice in ('existing','paid_elsewhere') then choice=p_enrolment_choice;
  elsif p_enrolment_choice='charge' then fee=plan.enrolment_fee;choice='charge';
  else raise exception 'enrolment_choice_required';end if;
 elsif p_enrolment_choice is not null then raise exception 'invalid_enrolment_choice';
 end if;
 if plan.interval='enrolment' and private.enrolment_recorded(s.id) then raise exception 'enrolment_already_recorded';end if;
 account='manual:'||plan.organization_id::text;
 if p_provider='stripe' then
  select account_id into account from public.payment_connections where billing_entity_id=plan.billing_entity_id and charges_enabled and details_submitted and environment=private.connect_mode(plan.billing_entity_id);
  if account is null then raise exception 'stripe_not_connected';end if;
 elsif p_provider='square' then
  select * into conn from public.square_connections where billing_entity_id=plan.billing_entity_id and organization_id=plan.organization_id and status='connected' and environment=private.square_environment();
  select * into assignment from public.square_location_assignments where location_id=plan.location_id and billing_entity_id=conn.billing_entity_id;
  if conn.billing_entity_id is null or assignment.location_id is null then raise exception 'square_not_connected';end if;
  -- Existing ledger account strings are namespaced; no Square ID enters a Stripe field.
  account=private.square_account(conn.merchant_id);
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
end $function$
;

create or replace function private.set_contract_kind() returns trigger language plpgsql set search_path='' as $$
begin
 select interval into new.billing_kind from public.membership_plans where id=new.plan_id;
 if new.provider='stripe' and (new.amount<50 or new.billing_kind not in ('month','once','enrolment')) then raise exception 'invalid_stripe_plan';end if;
 if exists(select 1 from public.membership_plans where id=new.plan_id and enrolment_fee>0) and new.enrolment_choice='none' then raise exception 'enrolment_choice_required';end if;
 return new;
end $$;

create or replace function public.set_tuition_preference(p_entity uuid,p_provider text) returns void
language plpgsql security definer set search_path='' as $$
declare entity public.billing_entities;
begin
 select * into entity from public.billing_entities where id=p_entity for update;
 perform private.assert_access(entity.organization_id,null,'settings');
 if p_provider is null or p_provider not in ('manual','stripe','square') then raise exception 'invalid_provider';end if;
 if p_provider='stripe' and not exists(select 1 from public.payment_connections
   where billing_entity_id=p_entity and charges_enabled and details_submitted and environment=private.connect_mode(entity.id)) then
   raise exception 'stripe_not_connected';
 end if;
 if p_provider='square' and not exists(select 1 from public.square_connections c
   join public.square_location_assignments a on a.billing_entity_id=c.billing_entity_id
   join public.location_billing_entities l on l.location_id=a.location_id and l.billing_entity_id=c.billing_entity_id
   where c.billing_entity_id=p_entity and c.status='connected' and c.last_error is null) then
   raise exception 'square_not_connected';
 end if;
 if entity.preferred_tuition_provider is not distinct from p_provider then return;end if;
 update public.billing_entities set preferred_tuition_provider=p_provider where id=p_entity;
 perform private.audit(entity.organization_id,'tuition.preference.'||p_provider,p_entity::text);
end $$;

CREATE OR REPLACE FUNCTION public.tuition_collection_options(p_location uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare org uuid;entity public.billing_entities;
begin
 select organization_id into org from public.locations where id=p_location;
 perform private.assert_access(org,p_location,'finance',false);
 select e.* into entity from public.billing_entities e join public.location_billing_entities l
   on l.billing_entity_id=e.id where l.location_id=p_location and l.organization_id=org;
 return jsonb_build_object('preferred',entity.preferred_tuition_provider,'country',entity.country,
   'stripe_ready',exists(select 1 from public.payment_connections where billing_entity_id=entity.id
     and charges_enabled and details_submitted and environment=private.connect_mode(entity.id)),
   'square_ready',exists(select 1 from public.square_connections c join public.square_location_assignments a
     on a.billing_entity_id=c.billing_entity_id where c.billing_entity_id=entity.id and a.location_id=p_location
     and c.status='connected' and c.last_error is null and c.environment=private.square_environment()));
end $function$
;

create or replace function public.apply_subscription(p_operation uuid,p_account text,p_platform text,p_subscription text,p_customer text,p_status text,p_period_end timestamptz,p_seats integer default 1,p_event uuid default null,p_attempt integer default null) returns void
language plpgsql security definer set search_path='' as $$
declare op public.billing_operations; account public.saas_accounts; job public.provider_events;
begin
 perform private.assert_event_claim(p_event,p_attempt,p_account);
 select * into op from public.billing_operations where id=p_operation;
 select * into job from public.provider_events where id=p_event;
 if job.provider<>'stripe' then raise exception 'provider_identity_mismatch';end if;
 if p_account=p_platform then
  select * into account from public.saas_accounts where organization_id=op.organization_id;
  if op.kind<>'saas_checkout' or job.environment is distinct from account.stripe_environment
   or account.stripe_account_id is not null and account.stripe_account_id<>p_account
   or job.environment='live' and (account.stripe_account_id is null or op.request->>'environment' is distinct from 'live' or op.request->>'account_id' is distinct from p_account)
   then raise exception 'provider_identity_mismatch';end if;
 elsif job.environment='live' and (job.connect_account_id is distinct from p_account or p_platform is distinct from 'acct_1URcU0L1q22tuLIq' or not exists(
   select 1 from public.payment_connections pc join public.student_contracts c on c.organization_id=pc.organization_id and c.account_id=pc.account_id
   where pc.environment='live' and pc.account_id=p_account and c.id=op.target_id and c.billing_kind='month' and c.terms_accepted_at is not null
   and op.kind='tuition_checkout' and op.request->>'account_id'=p_account)) then raise exception 'live_tuition_forbidden';end if;
 perform private.apply_subscription_v5(p_operation,p_account,p_platform,p_subscription,p_customer,p_status,p_period_end,p_seats,p_event,p_attempt);
 if p_account=p_platform then update public.saas_accounts set stripe_synced_at=now() where organization_id=op.organization_id;end if;
end $$;

alter table public.payment_disputes drop constraint payment_disputes_environment_check;
alter table public.payment_disputes add constraint payment_disputes_environment_check check(environment='sandbox' or provider='stripe' and environment='live');
create or replace function public.apply_payment_dispute(p_event uuid,p_attempt integer,p_account text,p_payment text,p_dispute text,p_amount integer,p_status text) returns void
language plpgsql security definer set search_path='' as $$
declare payment public.payments;
begin
 perform private.assert_event_claim(p_event,p_attempt,p_account);
 select * into payment from public.payments where account_id=p_account and provider_reference=p_payment for update;
 if payment.id is null or p_amount>payment.amount or p_amount<=0 or p_status not in ('open','won','lost') then raise exception 'invalid_dispute';end if;
 if exists(select 1 from public.payment_disputes where provider='stripe' and account_id=p_account and external_id=p_dispute and (payment_id<>payment.id or amount<>p_amount)) then raise exception 'dispute_assignment_conflict';end if;
 insert into public.payment_disputes(organization_id,location_id,payment_id,provider,environment,account_id,external_id,amount,status)
 values(payment.organization_id,payment.location_id,payment.id,'stripe',(select environment from public.provider_events where id=p_event),p_account,p_dispute,p_amount,p_status)
 on conflict(provider,environment,account_id,external_id) do update set status=excluded.status,updated_at=now();
 perform private.sync_student_incidents((select student_id from public.dues where id=payment.due_id));
end $$;

create or replace function private.enrolment_due() returns trigger language plpgsql security definer set search_path='' as $$
declare c public.student_contracts;
begin
 if new.contract_id is null then return new;end if;
 select * into c from public.student_contracts where id=new.contract_id;
 if c.enrolment_fee=0 then return new;end if;
 if c.provider='stripe' then
  -- Stripe anchors the cycle when the payer completes Checkout, including
  -- local calendar changes across DST. Keep the agreed start unchanged.
  if c.billing_kind<>'month' or new.account_id is distinct from c.account_id or new.provider_invoice_id is null
   or new.service_period_start is null or new.service_period_start<c.starts_on or new.service_period_end is null
   or new.service_period_end-new.service_period_start not between 27 and 32 then raise exception 'invalid_service_period';end if;
  if new.amount not in (c.amount,c.amount+c.enrolment_fee) then raise exception 'invalid_period_amount';end if;
  new.enrolment_fee=new.amount-c.amount;
  return new;
 end if;
 if c.billing_kind<>'month' or new.service_period_start is null or not exists(select 1 from generate_series(0,120) m where private.period_boundary(c.starts_on,m)=new.service_period_start and private.period_boundary(c.starts_on,m+1)=new.service_period_end) then raise exception 'invalid_service_period';end if;
 new.enrolment_fee=case when new.service_period_start=c.starts_on then c.enrolment_fee else 0 end;
 if c.provider='manual' and new.amount=c.amount then new.amount=new.amount+new.enrolment_fee;end if;
 if new.amount<>c.amount+new.enrolment_fee then raise exception 'invalid_period_amount';end if;
 return new;
end $$;

create or replace function private.apply_connect_invoice(p_account text,p_subscription text,p_invoice text,p_amount integer,p_due date,p_voided boolean,p_payments jsonb,p_event uuid,p_attempt integer,p_start date,p_end date) returns void
language plpgsql security definer set search_path = '' as $$
declare contract public.student_contracts;entity uuid;due uuid;payment jsonb;
begin
 perform private.assert_event_claim(p_event,p_attempt,p_account);
 select * into contract from public.student_contracts where account_id=p_account and stripe_subscription_id=p_subscription for update;
 -- Checkout can be completed several days after the agreed start. Stripe's
 -- subscription_create line is checked in the worker. Renewals may arrive first.
 if contract.id is null or contract.billing_kind<>'month' or contract.provider<>'stripe' or p_start<contract.starts_on
   or p_amount not in (contract.amount,contract.amount+contract.enrolment_fee)
   or p_amount>contract.amount and exists(
    select 1 from public.dues d where d.contract_id=contract.id and d.provider_invoice_id is distinct from p_invoice
    and (d.amount>contract.amount or d.service_period_start<=p_start))
   or p_amount=contract.amount and exists(
    select 1 from public.dues d where d.contract_id=contract.id and d.amount>contract.amount and d.service_period_start>=p_start)
 then raise exception 'invoice_assignment_conflict';end if;
 select billing_entity_id into entity from public.membership_plans where id=contract.plan_id;
 insert into public.dues(id,organization_id,location_id,student_id,billing_entity_id,concept,amount,due_on,contract_id,provider_invoice_id,account_id,voided,service_period_start,service_period_end)
 values(gen_random_uuid(),contract.organization_id,contract.location_id,contract.student_id,entity,'Monthly tuition',p_amount,p_due,contract.id,p_invoice,p_account,p_voided,p_start,p_end)
 on conflict(account_id,provider_invoice_id) do update set voided=excluded.voided where public.dues.contract_id=contract.id and public.dues.amount=p_amount returning id into due;
 if due is null then raise exception 'invoice_assignment_conflict';end if;
 if jsonb_typeof(p_payments)<>'array' or jsonb_array_length(p_payments)>50 then raise exception 'invalid_payments';end if;
 for payment in select value from jsonb_array_elements(p_payments) loop
  if exists(select 1 from public.payments where account_id=p_account and provider_reference=payment->>'payment_intent' and (due_id<>due or amount<>(payment->>'amount')::integer)) then raise exception 'provider_payment_conflict';end if;
  insert into public.payments(id,organization_id,location_id,due_id,amount,method,paid_at,account_id,provider_reference)
  values(gen_random_uuid(),contract.organization_id,contract.location_id,due,(payment->>'amount')::integer,'stripe',(payment->>'paid_at')::timestamptz,p_account,payment->>'payment_intent')
  on conflict(account_id,provider_reference) do nothing;
 end loop;
 if (select coalesce(sum(amount),0) from public.payments where due_id=due)>p_amount then raise exception 'invoice_overpayment';end if;
end $$;
revoke all on function private.apply_connect_invoice(text,text,text,integer,date,boolean,jsonb,uuid,integer,date,date) from public,anon,authenticated,service_role;

create or replace function public.apply_tuition_invoice_period(p_event uuid,p_attempt integer,p_account text,p_subscription text,p_invoice text,p_amount integer,p_due date,p_voided boolean,p_payments jsonb,p_start date,p_end date,p_state text) returns void
language plpgsql security definer set search_path='' as $$
declare c public.student_contracts;
begin
 perform private.assert_event_claim(p_event,p_attempt,p_account);
 select * into c from public.student_contracts where account_id=p_account and stripe_subscription_id=p_subscription for update;
 if c.id is null or (c.cancellation_effective_on is not null and p_start>=c.cancellation_effective_on and not p_voided) then raise exception 'invoice_after_cancellation_requires_review';end if;
 perform private.apply_connect_invoice(p_account,p_subscription,p_invoice,p_amount,p_due,p_voided,p_payments,p_event,p_attempt,p_start,p_end);
 perform public.apply_tuition_period(p_event,p_attempt,p_account,p_subscription,p_invoice,p_start,p_end,p_state);
end $$;

-- A customer can only accept an enabled merchant's offer. Keep the existing
-- date, term, token and idempotency checks inside the same transaction.
create or replace function public.claim_payer_checkout(p_hash text,p_terms_version text,p_recurring boolean) returns jsonb
language plpgsql security definer set search_path='' as $$
declare result jsonb;fee integer;
begin
 if public.payer_offer(p_hash)->>'payment_available_on' is not null then raise exception 'contract_not_started';end if;
 result=private.claim_payer_checkout_before_paid_period(p_hash,p_terms_version,p_recurring);
 select c.enrolment_fee into fee from public.student_contracts c
 join public.membership_plans p on p.id=c.plan_id and p.organization_id=c.organization_id
 join public.payment_connections pc on pc.billing_entity_id=p.billing_entity_id and pc.organization_id=c.organization_id and pc.account_id=c.account_id
 where c.id=(result->>'contract_id')::uuid and pc.charges_enabled and pc.details_submitted and pc.environment=private.connect_mode(pc.billing_entity_id);
 if not found then raise exception 'stripe_not_connected';end if;
 return result||jsonb_build_object('enrolment_fee',fee);
end $$;

-- Preserve patches 105 and 111 on the shared worker. Existing subscriptions
-- use their immutable seller environment, including cancellations after a pause.
do $$ declare definition text;lookup text;
begin
 definition=pg_get_functiondef('public.prepare_billing_cycle_v3(uuid)'::regprocedure);
 if position('''sandbox'',c.account_id' in definition)=0 or position('o.external_id like ''cs_test_%''' in definition)=0
  then raise exception 'billing_cycle_definition_changed';end if;
 lookup='(select environment from public.payment_connections where account_id=c.account_id)';
 definition=replace(definition,'''sandbox'',c.account_id',lookup||',c.account_id');
 definition=replace(definition,'o.external_id like ''cs_test_%''','o.external_id ~ ''^cs_(test|live)_'' and exists(select from public.payer_checkout_attempts a where a.id=o.id and a.status<>''expired'')');
 definition=replace(definition,'if c.provider=''manual'' and c.status<>''cancelled'' and',
  'if (c.provider=''manual'' or c.provider=''stripe'' and c.billing_kind=''once'') and c.status<>''cancelled'' and');
 -- Recover completed one-off sessions and missed events independently of browser returns.
 definition=replace(definition,'and c.stripe_subscription_id is null and c.cancellation_sync_pending then',
  'and c.stripe_subscription_id is null and (c.cancellation_sync_pending or c.status=''pending'' or c.billing_kind=''once'' and c.status=''active'' and (c.last_synced_at is null or c.last_synced_at<now()-interval ''6 hours'')) then');
 definition=replace(definition,'''checkout.session.expired'',o.external_id','''checkout.session.completed'',o.external_id');
 if position('a.status<>''expired''' in definition)=0 or position('''checkout.session.completed'',o.external_id' in definition)=0
  or position('c.billing_kind=''once'' and c.status=''active''' in definition)=0
  then raise exception 'connect_recovery_not_installed';end if;
 execute definition;
end $$;
