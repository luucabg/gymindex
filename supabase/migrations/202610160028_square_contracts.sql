create table public.square_contracts (
 contract_id uuid primary key references public.student_contracts(id),organization_id uuid not null,location_id uuid not null,
 billing_entity_id uuid not null,merchant_id text not null,square_location_id text not null,
 customer_id text,card_id text,plan_id text,variation_id text,subscription_id text,order_id text,payment_id text,
 foreign key(organization_id,location_id) references public.locations(organization_id,id),
 foreign key(organization_id,billing_entity_id) references public.square_connections(organization_id,billing_entity_id),
 unique(merchant_id,subscription_id),unique(merchant_id,order_id),unique(merchant_id,payment_id)
);
create table private.square_checkout_requests (
 operation_id uuid primary key references public.billing_operations(id),contract_id uuid not null references public.square_contracts(contract_id),
 snapshot jsonb not null,encrypted_source text check(encrypted_source like 'v1.%'),lease uuid,leased_until timestamptz,
 completed_at timestamptz,created_at timestamptz not null default now()
);
create table public.square_resource_links (
 merchant_id text not null,kind text not null check(kind in ('subscription','order','invoice','payment','refund','dispute')),
 external_id text not null check(length(external_id) between 1 and 192),contract_id uuid not null references public.square_contracts(contract_id),
 operation_id uuid references public.billing_operations(id),primary key(merchant_id,kind,external_id)
);
alter table public.square_contracts enable row level security;
alter table public.square_resource_links enable row level security;
alter table private.square_checkout_requests enable row level security;
revoke all on public.square_contracts,public.square_resource_links,private.square_checkout_requests from public,anon,authenticated,service_role;
create policy square_contracts_read on public.square_contracts for select to authenticated using(private.can_access(organization_id,location_id,'finance'));
grant select on public.square_contracts to authenticated,service_role;
grant select on public.square_resource_links to service_role;

create or replace function private.set_contract_kind() returns trigger language plpgsql set search_path='' as $$
begin
 select interval into new.billing_kind from public.membership_plans where id=new.plan_id;
 if new.provider='stripe' and new.billing_kind<>'month' then raise exception 'one_off_online_not_available';end if;
 return new;
end $$;
create or replace function public.create_student_contract(p_id uuid,p_plan uuid,p_student uuid,p_payer_name text,p_payer_email text,p_start date,p_terms text,p_provider text default 'manual') returns uuid
language plpgsql security definer set search_path='' as $$
declare plan public.membership_plans;s public.students;payer uuid;account text;existing public.student_contracts;conn public.square_connections;assignment public.square_location_assignments;
begin
 select * into plan from public.membership_plans where id=p_plan;perform private.assert_access(plan.organization_id,plan.location_id,'finance');
 select * into s from public.students where id=p_student and organization_id=plan.organization_id and location_id=plan.location_id and active;
 if s.id is null or not plan.active or p_start is null or length(trim(coalesce(p_terms,''))) not between 10 and 5000 or p_provider not in ('manual','stripe','square') then raise exception 'invalid_contract';end if;
 perform pg_advisory_xact_lock(hashtextextended(p_student::text,4));
 select * into existing from public.student_contracts where id=p_id;
 if existing.id is not null then
  if existing.plan_id<>p_plan or existing.student_id<>p_student or existing.starts_on<>p_start or existing.terms_text<>p_terms or existing.provider<>p_provider then raise exception 'idempotency_conflict';end if;return p_id;
 end if;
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
 insert into public.student_contracts(id,organization_id,location_id,student_id,plan_id,payer_id,amount,account_id,provider,starts_on,renews,terms_version,terms_text,terms_accepted_at,status,discipline)
 values(p_id,plan.organization_id,plan.location_id,s.id,plan.id,payer,plan.amount,account,p_provider,p_start,plan.interval='month',p_id::text,p_terms,case when p_provider='manual' then now() end,case when p_provider='manual' then 'active' else 'pending' end,s.discipline);
 if p_provider='square' then
  insert into public.square_contracts(contract_id,organization_id,location_id,billing_entity_id,merchant_id,square_location_id)
  values(p_id,plan.organization_id,plan.location_id,conn.billing_entity_id,conn.merchant_id,assignment.square_location_id);
 end if;
 if plan.interval='once' and p_provider='manual' then perform public.create_service_due(gen_random_uuid(),p_id,p_start,(p_start+interval '1 month')::date,p_start);end if;
 perform private.audit(plan.organization_id,'contract.created',p_id::text);perform private.sync_student_incidents(s.id);return p_id;
end $$;

create function public.prepare_square_checkout(p_hash text,p_terms text,p_recurring boolean) returns jsonb language plpgsql security definer set search_path='' as $$
declare l public.payer_links;c public.student_contracts;a public.payer_checkout_attempts;b public.square_contracts;op uuid;request jsonb;day date;
begin
 l=private.payer_link(p_hash);select * into c from public.student_contracts where id=l.contract_id for update;
 select * into b from public.square_contracts where contract_id=c.id;
 select (now() at time zone timezone)::date into day from public.locations where id=c.location_id;
 if c.provider<>'square' or c.status<>'pending' or c.cancellation_received_at is not null or c.terms_version is distinct from p_terms or (c.billing_kind='month' and not p_recurring) then raise exception 'checkout_not_allowed';end if;
 if not exists(select 1 from public.square_connections where billing_entity_id=b.billing_entity_id and status='connected') then raise exception 'square_not_connected';end if;
 select * into a from public.payer_checkout_attempts where contract_id=c.id and status<>'expired';
 if a.id is null then
  if c.starts_on<day then raise exception 'contract_start_expired';end if;
  request=jsonb_build_object('contract',c.id,'entity',b.billing_entity_id,'merchant',b.merchant_id,'location',b.square_location_id,'amount',c.amount,'currency',c.currency,'kind',c.billing_kind,'start',c.starts_on,'plan',(select name from public.membership_plans where id=c.plan_id),'name',(select name from public.payers where id=c.payer_id),'email',(select email from public.payers where id=c.payer_id));
  insert into public.billing_operations(organization_id,location_id,actor_id,kind,target_id,request)
  values(c.organization_id,c.location_id,l.created_by,'tuition_checkout',c.id,jsonb_build_object('provider','square','amount',c.amount)) returning id into op;
  insert into public.payer_checkout_attempts(id,contract_id) values(op,c.id) returning * into a;
  insert into private.square_checkout_requests(operation_id,contract_id,snapshot) values(op,c.id,request);
 end if;
 if a.status='complete' then raise exception 'checkout_already_complete';end if;
 if a.created_at<now()-interval '23 hours' then raise exception 'reconciliation_required';end if;
 update public.student_contracts set terms_accepted_at=coalesce(terms_accepted_at,now()) where id=c.id;
 return jsonb_build_object('operation',a.id,'entity',b.billing_entity_id,'location',b.square_location_id,'merchant',b.merchant_id);
end $$;
create function public.claim_square_checkout(p_hash text,p_operation uuid,p_source text) returns jsonb language plpgsql security definer set search_path='' as $$
declare l public.payer_links;r private.square_checkout_requests;c public.student_contracts;
begin
 l=private.payer_link(p_hash);select * into c from public.student_contracts where id=l.contract_id for update;
 select * into r from private.square_checkout_requests where operation_id=p_operation and contract_id=c.id for update;
 if r.operation_id is null or c.cancellation_received_at is not null or c.status<>'pending' or r.completed_at is not null or r.created_at<now()-interval '23 hours' then raise exception 'checkout_not_allowed';end if;
 if r.leased_until>now() then raise exception 'confirmation_pending';end if;
 if p_source is null or p_source not like 'v1.%' then raise exception 'invalid_square_source';end if;
 update private.square_checkout_requests set encrypted_source=coalesce(encrypted_source,p_source),lease=gen_random_uuid(),leased_until=now()+interval '2 minutes'
 where operation_id=p_operation returning * into r;
 return r.snapshot||jsonb_build_object('operation',r.operation_id,'lease',r.lease,'encrypted_source',r.encrypted_source,'bindings',(select to_jsonb(b) from public.square_contracts b where contract_id=c.id));
end $$;
create function public.bind_square_checkout_step(p_operation uuid,p_lease uuid,p_kind text,p_external text) returns void language plpgsql security definer set search_path='' as $$
declare r private.square_checkout_requests;b public.square_contracts;previous text;
begin
 select * into r from private.square_checkout_requests where operation_id=p_operation and lease=p_lease and leased_until>now() for update;
 if r.operation_id is null then raise exception 'stale_checkout';end if;
 if p_external is null or length(p_external) not between 1 and 192 or p_kind not in ('customer','card','plan','variation','subscription','order','payment') then raise exception 'invalid_square_resource';end if;
 select * into b from public.square_contracts where contract_id=r.contract_id for update;
 previous=to_jsonb(b)->>(p_kind||'_id');
 if previous is not null and previous<>p_external then raise exception 'square_resource_conflict';end if;
 if p_kind in ('subscription','order','payment') then
  insert into public.square_resource_links(merchant_id,kind,external_id,contract_id,operation_id) values(b.merchant_id,p_kind,p_external,b.contract_id,p_operation)
  on conflict(merchant_id,kind,external_id) do update set external_id=excluded.external_id where square_resource_links.contract_id=excluded.contract_id and square_resource_links.operation_id=excluded.operation_id;
  if not found then raise exception 'square_resource_conflict';end if;
 end if;
 update public.square_contracts set customer_id=case when p_kind='customer' then p_external else customer_id end,card_id=case when p_kind='card' then p_external else card_id end,
 plan_id=case when p_kind='plan' then p_external else plan_id end,variation_id=case when p_kind='variation' then p_external else variation_id end,
 subscription_id=case when p_kind='subscription' then p_external else subscription_id end,order_id=case when p_kind='order' then p_external else order_id end,payment_id=case when p_kind='payment' then p_external else payment_id end where contract_id=b.contract_id;
end $$;
create function public.finish_square_checkout(p_operation uuid,p_lease uuid,p_complete boolean) returns void language plpgsql security definer set search_path='' as $$
declare r private.square_checkout_requests;b public.square_contracts;
begin
 select * into r from private.square_checkout_requests where operation_id=p_operation and lease=p_lease and leased_until>now() for update;
 if r.operation_id is null then raise exception 'stale_checkout';end if;
 select * into b from public.square_contracts where contract_id=r.contract_id;
 if p_complete and coalesce(b.subscription_id,b.payment_id) is null then raise exception 'square_result_missing';end if;
 update private.square_checkout_requests set lease=null,leased_until=null,completed_at=case when p_complete then now() else completed_at end,encrypted_source=case when p_complete then null else encrypted_source end where operation_id=p_operation;
 if p_complete then
  update public.payer_checkout_attempts set status='complete',external_id=coalesce(b.subscription_id,b.payment_id) where id=p_operation;
  perform public.complete_billing_operation(p_operation,coalesce(b.subscription_id,b.payment_id));
  insert into public.provider_events(provider,environment,account_id,event_id,event_type,object_id)
  values('square','sandbox',b.merchant_id,'checkout:'||p_operation::text,'gymindex.square.contract',b.contract_id::text) on conflict do nothing;
 end if;
end $$;

revoke all on function public.prepare_square_checkout(text,text,boolean),public.claim_square_checkout(text,uuid,text),public.bind_square_checkout_step(uuid,uuid,text,text),public.finish_square_checkout(uuid,uuid,boolean) from public,anon,authenticated;
grant execute on function public.prepare_square_checkout(text,text,boolean),public.claim_square_checkout(text,uuid,text),public.bind_square_checkout_step(uuid,uuid,text,text),public.finish_square_checkout(uuid,uuid,boolean) to service_role;
