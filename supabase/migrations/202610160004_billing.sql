create table public.billing_entities (
 id uuid primary key default gen_random_uuid(),organization_id uuid not null references public.organizations(id),
 name text not null check(length(trim(name)) between 2 and 100),country text not null check(country ~ '^[A-Z]{2}$'),
 unique(organization_id,id)
);
create table public.location_billing_entities (
 organization_id uuid not null,location_id uuid primary key,billing_entity_id uuid not null,
 foreign key(organization_id,location_id) references public.locations(organization_id,id),
 foreign key(organization_id,billing_entity_id) references public.billing_entities(organization_id,id)
);
create table public.payment_connections (
 organization_id uuid not null,billing_entity_id uuid primary key,account_id text not null unique,
 environment text not null default 'sandbox' check(environment='sandbox'),
 charges_enabled boolean not null default false,details_submitted boolean not null default false,
 created_at timestamptz not null default now(),
 foreign key(organization_id,billing_entity_id) references public.billing_entities(organization_id,id)
);
create table public.payers (
 id uuid primary key default gen_random_uuid(),organization_id uuid not null,location_id uuid not null,
 name text not null check(length(trim(name)) between 2 and 120),email text check(length(email)<=254),
 unique(organization_id,id),foreign key(organization_id,location_id) references public.locations(organization_id,id)
);
create table public.membership_plans (
 id uuid primary key default gen_random_uuid(),organization_id uuid not null,location_id uuid not null,billing_entity_id uuid not null,
 name text not null check(length(trim(name)) between 2 and 100),amount integer not null check(amount between 100 and 1000000),
 currency text not null default 'EUR' check(currency='EUR'),interval text not null default 'month' check(interval='month'),active boolean not null default true,
 unique(organization_id,id),foreign key(organization_id,location_id) references public.locations(organization_id,id),
 foreign key(organization_id,billing_entity_id) references public.billing_entities(organization_id,id)
);
create table public.student_contracts (
 id uuid primary key,organization_id uuid not null,location_id uuid not null,student_id uuid not null,plan_id uuid not null,payer_id uuid not null,
 amount integer not null check(amount>0),currency text not null default 'EUR' check(currency='EUR'),
 status text not null default 'pending' check(status in ('pending','active','past_due','cancelled')),
 account_id text not null,stripe_customer_id text,stripe_subscription_id text unique,stripe_session_id text unique,created_at timestamptz not null default now(),
 unique(organization_id,id),
 foreign key(organization_id,location_id,student_id) references public.students(organization_id,location_id,id),
 foreign key(organization_id,plan_id) references public.membership_plans(organization_id,id),
 foreign key(organization_id,payer_id) references public.payers(organization_id,id)
);
create unique index active_contract on public.student_contracts(organization_id,student_id) where status<>'cancelled';
create table public.dues (
 id uuid primary key,organization_id uuid not null,location_id uuid not null,student_id uuid not null,billing_entity_id uuid not null,
 concept text not null check(length(trim(concept)) between 2 and 120),amount integer not null check(amount between 1 and 10000000),
 currency text not null default 'EUR' check(currency='EUR'),due_on date not null,
 contract_id uuid,provider_invoice_id text,account_id text,voided boolean not null default false,created_at timestamptz not null default now(),
 unique(organization_id,id),unique(account_id,provider_invoice_id),
 foreign key(organization_id,location_id,student_id) references public.students(organization_id,location_id,id),
 foreign key(organization_id,billing_entity_id) references public.billing_entities(organization_id,id),
 foreign key(organization_id,contract_id) references public.student_contracts(organization_id,id)
);
create table public.payments (
 id uuid primary key,organization_id uuid not null,location_id uuid not null,due_id uuid not null,
 amount integer not null check(amount between 1 and 10000000),currency text not null default 'EUR' check(currency='EUR'),
 method text not null check(method in ('cash','transfer','stripe')),paid_at timestamptz not null,
 reference text not null default '' check(length(reference)<=120),account_id text,provider_reference text,
 recorded_by uuid references auth.users(id),created_at timestamptz not null default now(),
 unique(organization_id,id),unique(account_id,provider_reference),
 foreign key(organization_id,due_id) references public.dues(organization_id,id),
 foreign key(organization_id,location_id) references public.locations(organization_id,id)
);
create table public.refunds (
 id uuid primary key,organization_id uuid not null,location_id uuid not null,payment_id uuid not null,
 amount integer not null check(amount>0),reason text not null check(length(trim(reason)) between 3 and 200),
 provider_reference text unique,recorded_by uuid references auth.users(id),created_at timestamptz not null default now(),
 foreign key(organization_id,payment_id) references public.payments(organization_id,id),
 foreign key(organization_id,location_id) references public.locations(organization_id,id)
);
create table public.provider_events (
 id uuid primary key default gen_random_uuid(),provider text not null default 'stripe',environment text not null check(environment='sandbox'),
 account_id text not null,event_id text not null,event_type text not null,object_id text not null,
 status text not null default 'pending' check(status in ('pending','processing','completed','failed')),
 attempts integer not null default 0,available_at timestamptz not null default now(),locked_at timestamptz,error_code text,
 created_at timestamptz not null default now(),unique(provider,environment,account_id,event_id)
);
create index dues_location_date_idx on public.dues(organization_id,location_id,due_on);
create index payments_location_date_idx on public.payments(organization_id,location_id,paid_at);
create index refunds_payment_idx on public.refunds(organization_id,payment_id);
create index payers_location_idx on public.payers(organization_id,location_id);
create index plans_location_idx on public.membership_plans(organization_id,location_id);
create index contracts_location_idx on public.student_contracts(organization_id,location_id);
create index events_pending_idx on public.provider_events(status,available_at);

alter table public.billing_entities enable row level security;
alter table public.location_billing_entities enable row level security;
alter table public.payment_connections enable row level security;
alter table public.payers enable row level security;
alter table public.membership_plans enable row level security;
alter table public.student_contracts enable row level security;
alter table public.dues enable row level security;
alter table public.payments enable row level security;
alter table public.refunds enable row level security;
alter table public.provider_events enable row level security;
create policy entity_read on public.billing_entities for select to authenticated using(private.can_access(organization_id,null,'settings'));
create policy location_entity_read on public.location_billing_entities for select to authenticated using(private.can_access(organization_id,location_id,'finance'));
create policy connections_read on public.payment_connections for select to authenticated using(private.can_access(organization_id,null,'settings'));
create policy payers_read on public.payers for select to authenticated using(private.can_access(organization_id,location_id,'finance'));
create policy plans_read on public.membership_plans for select to authenticated using(private.can_access(organization_id,location_id,'finance'));
create policy contracts_read on public.student_contracts for select to authenticated using(private.can_access(organization_id,location_id,'finance'));
create policy dues_read on public.dues for select to authenticated using(private.can_access(organization_id,location_id,'finance'));
create policy payments_read on public.payments for select to authenticated using(private.can_access(organization_id,location_id,'finance'));
create policy refunds_read on public.refunds for select to authenticated using(private.can_access(organization_id,location_id,'finance'));
grant select on public.billing_entities,public.location_billing_entities,public.payment_connections,public.payers,public.membership_plans,public.student_contracts,public.dues,public.payments,public.refunds to authenticated;
grant select,insert,update on public.payment_connections,public.student_contracts,public.provider_events,public.saas_accounts to service_role;
grant select on public.billing_entities,public.locations,public.location_billing_entities,public.membership_plans,public.payers,public.dues,public.payments,public.refunds to service_role;

create function public.save_billing_entity(p_org uuid,p_location uuid,p_id uuid,p_name text,p_country text) returns uuid
language plpgsql security definer set search_path = '' as $$
begin
 perform private.assert_access(p_org,null,'settings');
 if exists(select 1 from public.billing_entities where id=p_id and organization_id<>p_org) then raise exception 'access_denied';end if;
 if exists(select 1 from public.location_billing_entities where location_id=p_location and billing_entity_id<>p_id) then raise exception 'billing_entity_already_assigned';end if;
 insert into public.billing_entities(id,organization_id,name,country) values(p_id,p_org,p_name,p_country) on conflict(id) do nothing;
 insert into public.location_billing_entities values(p_org,p_location,p_id) on conflict(location_id) do nothing;
 perform private.audit(p_org,'billing_entity.saved',p_id::text);return p_id;
end $$;
create function public.create_due(p_org uuid,p_location uuid,p_id uuid,p_student uuid,p_concept text,p_amount integer,p_due date) returns uuid
language plpgsql security definer set search_path = '' as $$
declare entity uuid;existing public.dues;
begin
 perform private.assert_access(p_org,p_location,'finance');
 select billing_entity_id into entity from public.location_billing_entities where organization_id=p_org and location_id=p_location;
 if entity is null then raise exception 'billing_entity_required';end if;
 select * into existing from public.dues where id=p_id;
 if existing.id is not null then
  if existing.organization_id<>p_org or existing.student_id<>p_student or existing.amount<>p_amount or existing.concept<>p_concept or existing.due_on<>p_due then raise exception 'idempotency_conflict';end if;
  return p_id;
 end if;
 insert into public.dues(id,organization_id,location_id,student_id,billing_entity_id,concept,amount,due_on) values(p_id,p_org,p_location,p_student,entity,p_concept,p_amount,p_due);
 perform private.audit(p_org,'due.created',p_id::text);return p_id;
end $$;
create function public.record_payment(p_due uuid,p_id uuid,p_amount integer,p_method text,p_paid_at timestamptz,p_reference text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare due public.dues;existing public.payments;net bigint;
begin
 select * into due from public.dues where id=p_due for update;
 perform private.assert_access(due.organization_id,due.location_id,'finance');
 if due.voided or p_method not in ('cash','transfer') or p_paid_at>now()+interval '1 day' then raise exception 'invalid_payment';end if;
 select * into existing from public.payments where id=p_id;
 if existing.id is not null then
  if existing.due_id<>p_due or existing.amount<>p_amount or existing.method<>p_method then raise exception 'idempotency_conflict';end if;return p_id;
 end if;
 select coalesce(sum(p.amount),0)-(select coalesce(sum(r.amount),0) from public.refunds r join public.payments q on q.id=r.payment_id where q.due_id=p_due) into net from public.payments p where p.due_id=p_due;
 if p_amount>due.amount-net then raise exception 'overpayment';end if;
 insert into public.payments(id,organization_id,location_id,due_id,amount,method,paid_at,reference,recorded_by)
 values(p_id,due.organization_id,due.location_id,p_due,p_amount,p_method,p_paid_at,p_reference,auth.uid());
 perform private.audit(due.organization_id,'payment.recorded',p_id::text);return p_id;
end $$;
create function public.refund_manual_payment(p_payment uuid,p_id uuid,p_amount integer,p_reason text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare payment public.payments;existing public.refunds;
begin
 select * into payment from public.payments where id=p_payment;
 perform private.assert_access(payment.organization_id,payment.location_id,'finance');
 -- Lock the obligation first, matching record_payment's lock order.
 perform 1 from public.dues where id=payment.due_id for update;
 perform 1 from public.payments where id=p_payment for update;
 if payment.method='stripe' then raise exception 'provider_refund_required';end if;
 select * into existing from public.refunds where id=p_id;
 if existing.id is not null then
  if existing.payment_id<>p_payment or existing.amount<>p_amount or existing.reason<>p_reason then raise exception 'idempotency_conflict';end if;return p_id;
 end if;
 if p_amount>payment.amount-(select coalesce(sum(amount),0) from public.refunds where payment_id=p_payment) then raise exception 'over_refund';end if;
 insert into public.refunds(id,organization_id,location_id,payment_id,amount,reason,recorded_by) values(p_id,payment.organization_id,payment.location_id,p_payment,p_amount,p_reason,auth.uid());
 perform private.audit(payment.organization_id,'payment.refunded',p_id::text);return p_id;
end $$;
create function public.create_plan(p_org uuid,p_location uuid,p_id uuid,p_name text,p_amount integer) returns uuid
language plpgsql security definer set search_path = '' as $$
declare entity uuid;
begin
 perform private.assert_access(p_org,p_location,'finance');
 select billing_entity_id into entity from public.location_billing_entities where organization_id=p_org and location_id=p_location;
 if entity is null then raise exception 'billing_entity_required';end if;
 if exists(select 1 from public.membership_plans where id=p_id and (organization_id<>p_org or amount<>p_amount or location_id<>p_location)) then raise exception 'idempotency_conflict';end if;
 insert into public.membership_plans(id,organization_id,location_id,billing_entity_id,name,amount) values(p_id,p_org,p_location,entity,p_name,p_amount) on conflict(id) do nothing;
 perform private.audit(p_org,'plan.created',p_id::text);return p_id;
end $$;
create function public.prepare_contract(p_id uuid,p_plan uuid,p_student uuid,p_payer_name text,p_payer_email text) returns public.student_contracts
language plpgsql security definer set search_path = '' as $$
declare plan public.membership_plans;connection public.payment_connections;contract public.student_contracts;payer uuid;
begin
 select * into plan from public.membership_plans where id=p_plan;
 perform private.assert_access(plan.organization_id,plan.location_id,'finance');
 if not exists(select 1 from public.saas_accounts where organization_id=plan.organization_id and status in ('active','pilot')) then raise exception 'tuition_requires_active_access';end if;
 if not plan.active or not exists(select 1 from public.students where id=p_student and organization_id=plan.organization_id and location_id=plan.location_id and active) then raise exception 'invalid_student';end if;
 select * into connection from public.payment_connections where billing_entity_id=plan.billing_entity_id and charges_enabled and environment='sandbox';
 if connection.account_id is null then raise exception 'stripe_not_connected';end if;
 perform pg_advisory_xact_lock(hashtextextended(p_student::text,4));
 select * into contract from public.student_contracts where id=p_id;
 if contract.id is not null then if contract.plan_id<>p_plan or contract.student_id<>p_student then raise exception 'idempotency_conflict';end if;return contract;end if;
 insert into public.payers(organization_id,location_id,name,email) values(plan.organization_id,plan.location_id,p_payer_name,p_payer_email) returning id into payer;
 insert into public.student_contracts(id,organization_id,location_id,student_id,plan_id,payer_id,amount,account_id)
 values(p_id,plan.organization_id,plan.location_id,p_student,p_plan,payer,plan.amount,connection.account_id) returning * into contract;
 perform private.audit(plan.organization_id,'contract.prepared',p_id::text);return contract;
end $$;

revoke all on function public.save_billing_entity(uuid,uuid,uuid,text,text),public.create_due(uuid,uuid,uuid,uuid,text,integer,date),public.record_payment(uuid,uuid,integer,text,timestamptz,text),public.refund_manual_payment(uuid,uuid,integer,text),public.create_plan(uuid,uuid,uuid,text,integer),public.prepare_contract(uuid,uuid,uuid,text,text) from public,anon,authenticated;
grant execute on function public.save_billing_entity(uuid,uuid,uuid,text,text),public.create_due(uuid,uuid,uuid,uuid,text,integer,date),public.record_payment(uuid,uuid,integer,text,timestamptz,text),public.refund_manual_payment(uuid,uuid,integer,text),public.create_plan(uuid,uuid,uuid,text,integer),public.prepare_contract(uuid,uuid,uuid,text,text) to authenticated;
