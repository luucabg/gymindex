-- Preparation only. The installation stays Sandbox and real payments stay closed.
-- No public or service-role function can authorise a real installation.
create table private.square_provider_policy (
 id boolean primary key default true check(id),
 environment text not null default 'sandbox' check(environment in ('sandbox','live')),
 application_id text,
 live_authorized boolean not null default false,
 check(environment='sandbox' or application_id is not null and application_id='sq0idp-zD8lSM3HYbNX-vwjhSoRQw')
);
insert into private.square_provider_policy(id) values(true);
alter table private.square_provider_policy enable row level security;
revoke all on private.square_provider_policy from public,anon,authenticated,service_role;

create function private.square_environment() returns text language plpgsql stable security definer set search_path='' as $$
declare p private.square_provider_policy;
begin
 select * into strict p from private.square_provider_policy where id;
 if p.environment='live' and not p.live_authorized then raise exception 'square_live_not_authorized';end if;
 return p.environment;
end $$;
create function private.square_account(p_merchant text) returns text language sql stable security definer set search_path='' as $$
 select 'square:'||private.square_environment()||':'||p_merchant
$$;
create function public.square_runtime_context() returns jsonb language sql stable security definer set search_path='' as $$
 select jsonb_build_object('environment',environment,'application_id',application_id,'live_authorized',live_authorized) from private.square_provider_policy where id
$$;
revoke all on function private.square_environment(),private.square_account(text),public.square_runtime_context() from public,anon,authenticated;
grant execute on function public.square_runtime_context() to service_role;

alter table public.square_connections drop constraint square_connections_environment_check;
alter table public.square_connections add constraint square_connections_environment_check check(environment in ('sandbox','live'));
alter table public.square_connections add column application_id text;
alter table public.square_connections add constraint square_connections_application_check check(environment='sandbox' or application_id is not null and application_id ~ '^sq0idp-[A-Za-z0-9_-]+$');
alter table private.square_oauth_states add column environment text not null default 'sandbox' check(environment in ('sandbox','live'));
alter table private.square_oauth_states add column application_id text;
alter table public.provider_events drop constraint provider_events_environment_check;
alter table public.provider_events add constraint provider_events_environment_check check(environment='sandbox' or environment='live' and (provider='square' or provider='stripe' and account_id='acct_1URcU0L1q22tuLIq'));

create function private.guard_square_installation() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if tg_table_name='square_provider_policy' then
  if (new.environment is distinct from old.environment or new.application_id is distinct from old.application_id)
   and exists(select 1 from public.square_connections) then raise exception 'square_environment_in_use';end if;
 else
  if new.environment<>private.square_environment() or new.environment='live' and new.application_id is distinct from (select application_id from private.square_provider_policy where id)
   then raise exception 'square_environment_mismatch';end if;
  if tg_op='UPDATE' and (new.environment<>old.environment or new.application_id is distinct from old.application_id or new.merchant_id<>old.merchant_id)
   then raise exception 'square_environment_in_use';end if;
 end if;
 return new;
end $$;
revoke all on function private.guard_square_installation() from public,anon,authenticated,service_role;
create trigger square_installation_policy before update on private.square_provider_policy for each row execute function private.guard_square_installation();
create trigger square_connection_environment before insert or update on public.square_connections for each row execute function private.guard_square_installation();

-- Updated existing entry points. Their grants and previous checks are preserved.
CREATE OR REPLACE FUNCTION public.start_square_oauth(p_entity uuid, p_hash text, p_locale text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare org uuid;
begin
 select organization_id into org from public.billing_entities where id=p_entity;perform private.assert_access(org,null,'settings');
 if not exists(select 1 from public.billing_entities where id=p_entity and country in ('ES','IE')) then raise exception 'square_country_not_supported';end if;
 if (select count(*) from private.square_oauth_states where user_id=auth.uid() and created_at>now()-interval '1 minute')>=5 then raise exception 'rate_limited';end if;
 insert into private.square_oauth_states(state_hash,billing_entity_id,user_id,session_id,locale,environment,application_id)
 values(p_hash,p_entity,auth.uid(),(auth.jwt()->>'session_id')::uuid,p_locale,private.square_environment(),(select application_id from private.square_provider_policy where id));
end $function$
;

CREATE OR REPLACE FUNCTION public.consume_square_oauth(p_hash text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare s private.square_oauth_states;e public.billing_entities;
begin
 select * into s from private.square_oauth_states where state_hash=p_hash and user_id=auth.uid() and session_id=(auth.jwt()->>'session_id')::uuid and consumed_at is null and expires_at>now() for update;
 if s.id is null or s.environment<>private.square_environment() or s.application_id is distinct from (select application_id from private.square_provider_policy where id) then raise exception 'invalid_oauth_state';end if;
 select * into e from public.billing_entities where id=s.billing_entity_id;perform private.assert_access(e.organization_id,null,'settings');
 update private.square_oauth_states set consumed_at=now() where id=s.id;
 return jsonb_build_object('environment',s.environment,'application_id',s.application_id,'id',s.id,'entity',e.id,'country',e.country,'locale',s.locale,'slug',(select slug from public.organizations where id=e.organization_id));
end $function$
;

CREATE OR REPLACE FUNCTION public.complete_square_oauth_v4(p_state uuid, p_merchant text, p_country text, p_locations jsonb, p_tokens text, p_expires timestamp with time zone)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare s private.square_oauth_states;e public.billing_entities;
begin
 select * into s from private.square_oauth_states where id=p_state and consumed_at is not null and completed_at is null and expires_at>now() for update;
 if s.id is null or s.environment<>private.square_environment() or s.application_id is distinct from (select application_id from private.square_provider_policy where id) then raise exception 'invalid_oauth_state';end if;
 if s.environment='live' and not exists(select 1 from jsonb_array_elements(p_locations) l where l->>'country'=p_country and l->>'currency'='EUR' and l->>'status'='ACTIVE' and l->'capabilities' ? 'CREDIT_CARD_PROCESSING') then raise exception 'square_location_mismatch';end if;
 select * into e from public.billing_entities where id=s.billing_entity_id;
 if e.country<>p_country or p_expires<=now() or p_tokens not like 'v1.%' then raise exception 'square_connection_mismatch';end if;
 if exists(select 1 from public.square_connections where billing_entity_id=e.id and merchant_id<>p_merchant) then raise exception 'square_merchant_change_requires_review';end if;
 insert into public.square_connections(billing_entity_id,organization_id,merchant_id,country,locations,expires_at,environment,application_id)
 values(e.id,e.organization_id,p_merchant,p_country,p_locations,p_expires,s.environment,s.application_id)
 on conflict(billing_entity_id) do update set status='connected',locations=excluded.locations,expires_at=excluded.expires_at,refreshed_at=now(),last_error=null;
 insert into private.square_credentials(billing_entity_id,encrypted_tokens) values(e.id,p_tokens)
 on conflict(billing_entity_id) do update set encrypted_tokens=excluded.encrypted_tokens,revision=private.square_credentials.revision+1,lease=null,leased_until=null;
 update private.square_oauth_states set completed_at=now() where id=s.id;
 perform private.audit(e.organization_id,'square.connected',e.id::text);
end $function$
;

CREATE OR REPLACE FUNCTION public.square_connection_context(p_entity uuid)
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
 select jsonb_build_object('environment',c.environment,'application_id',c.application_id,'entity',c.billing_entity_id,'merchant',c.merchant_id,'country',c.country,'status',c.status,'expires_at',c.expires_at,'refreshed_at',c.refreshed_at,'encrypted_tokens',v.encrypted_tokens,'revision',v.revision)
 from public.square_connections c join private.square_credentials v using(billing_entity_id) where c.billing_entity_id=p_entity and c.environment=private.square_environment()
$function$
;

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

CREATE OR REPLACE FUNCTION public.prepare_square_checkout(p_hash text, p_terms text, p_recurring boolean, p_allowed_payers text[] DEFAULT '{}'::text[])
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare l public.payer_links;email text;
begin
 l=private.payer_link(p_hash);
 select p.email into email from public.student_contracts c join public.payers p on p.id=c.payer_id where c.id=l.contract_id;
 if email is null or (private.square_environment()='sandbox' and email not like '%@example.test' and not coalesce(email=any(p_allowed_payers),false)) then raise exception 'square_synthetic_payer_required';end if;
 return public.prepare_square_checkout_before_preflight(p_hash,p_terms,p_recurring);
end $function$
;

CREATE OR REPLACE FUNCTION public.prepare_square_checkout_v4(p_hash text, p_terms text, p_recurring boolean)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare l public.payer_links;c public.student_contracts;a public.payer_checkout_attempts;b public.square_contracts;op uuid;request jsonb;day date;
begin
 l=private.payer_link(p_hash);select * into c from public.student_contracts where id=l.contract_id for update;
 select * into b from public.square_contracts where contract_id=c.id;
 select (now() at time zone timezone)::date into day from public.locations where id=c.location_id;
 if c.provider<>'square' or c.status<>'pending' or c.cancellation_received_at is not null or c.terms_version is distinct from p_terms or (c.billing_kind='month' and not p_recurring) then raise exception 'checkout_not_allowed';end if;
 if not exists(select 1 from public.square_connections where billing_entity_id=b.billing_entity_id and status='connected' and environment=private.square_environment() and c.account_id=private.square_account(merchant_id)) then raise exception 'square_not_connected';end if;
 select * into a from public.payer_checkout_attempts where contract_id=c.id and status<>'expired';
 if a.id is null then
  if c.starts_on<day then raise exception 'contract_start_expired';end if;
  request=jsonb_build_object('environment',private.square_environment(),'application_id',(select application_id from private.square_provider_policy where id),'contract',c.id,'entity',b.billing_entity_id,'merchant',b.merchant_id,'location',b.square_location_id,'amount',c.amount,'currency',c.currency,'kind',c.billing_kind,'start',c.starts_on,'timezone',(select timezone from public.locations where id=c.location_id),'plan',(select name from public.membership_plans where id=c.plan_id),'name',(select name from public.payers where id=c.payer_id),'email',(select email from public.payers where id=c.payer_id));
  insert into public.billing_operations(organization_id,location_id,actor_id,kind,target_id,request)
  values(c.organization_id,c.location_id,l.created_by,'tuition_checkout',c.id,jsonb_build_object('provider','square','amount',c.amount)) returning id into op;
  insert into public.payer_checkout_attempts(id,contract_id) values(op,c.id) returning * into a;
  insert into private.square_checkout_requests(operation_id,contract_id,snapshot) values(op,c.id,request);
 end if;
 if a.status='complete' then raise exception 'checkout_already_complete';end if;
 if a.created_at<now()-interval '23 hours' then raise exception 'reconciliation_required';end if;
 update public.student_contracts set terms_accepted_at=coalesce(terms_accepted_at,now()) where id=c.id;
 return jsonb_build_object('environment',private.square_environment(),'operation',a.id,'entity',b.billing_entity_id,'location',b.square_location_id,'merchant',b.merchant_id);
end $function$
;

CREATE OR REPLACE FUNCTION public.finish_square_checkout_v4(p_operation uuid, p_lease uuid, p_complete boolean)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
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
  values('square',private.square_environment(),b.merchant_id,'checkout:'||p_operation::text,'gymindex.square.contract',b.contract_id::text) on conflict do nothing;
 end if;
end $function$
;

CREATE OR REPLACE FUNCTION public.prepare_billing_cycle(p_lease uuid)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare n integer;
begin
 n=public.prepare_billing_cycle_v4(p_lease);
 insert into public.provider_events(provider,environment,account_id,event_id,event_type,object_id)
 select 'square',private.square_environment(),c.merchant_id,'disputes:'||floor(extract(epoch from now())/21600)::text,'gymindex.square.disputes',c.merchant_id
 from public.square_connections c where c.status='connected'
 and not exists(select 1 from public.provider_events e where e.provider='square' and e.account_id=c.merchant_id and e.event_type='gymindex.square.disputes' and e.status in ('pending','processing'))
 on conflict do nothing;
 return n;
end $function$
;

CREATE OR REPLACE FUNCTION public.prepare_billing_cycle_v4(p_lease uuid)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare n integer;cursor_id uuid;c record;event_key text;
begin
 n=public.prepare_billing_cycle_v3(p_lease);
 select square_cursor into cursor_id from public.billing_worker_state where id and lease_id=p_lease and locked_until>now();
 for c in
  select s.*,sc.last_synced_at,sc.cancellation_sync_pending,sc.cancellation_received_at,sc.cancellation_effective_on
  from public.square_contracts s join public.student_contracts sc on sc.id=s.contract_id
  where s.contract_id>coalesce(cursor_id,'00000000-0000-0000-0000-000000000000')
  order by s.contract_id limit 100
 loop
  cursor_id=c.contract_id;
  if (c.last_synced_at is null or c.last_synced_at<now()-interval '6 hours' or c.cancellation_sync_pending)
   and (c.subscription_id is not null or c.payment_id is not null) then
   if c.cancellation_sync_pending then
    event_key='cancellation:'||c.contract_id::text||':'||to_char(c.cancellation_received_at at time zone 'UTC','YYYYMMDDHH24MISSUS')||':'||c.cancellation_effective_on::text;
   else
    event_key='reconcile:'||c.contract_id::text||':'||to_char(now() at time zone 'UTC','YYYYMMDDHH24');
   end if;
   insert into public.provider_events(provider,environment,account_id,event_id,event_type,object_id)
   values('square',private.square_environment(),c.merchant_id,event_key,'gymindex.square.contract',c.contract_id::text)
   on conflict do nothing;
  end if;
 end loop;
 if not exists(select 1 from public.square_contracts where contract_id>cursor_id) then cursor_id=null;end if;
 update public.billing_worker_state set square_cursor=cursor_id where id;
 return n;
end $function$
;

CREATE OR REPLACE FUNCTION public.ingest_square_event(p_merchant text, p_event text, p_type text, p_object text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare result uuid;
begin
 if not exists(select 1 from public.square_connections where merchant_id=p_merchant and environment=private.square_environment()) then raise exception 'unknown_square_account';end if;
 if p_type not in ('subscription.created','subscription.updated','invoice.created','invoice.updated','invoice.payment_made','invoice.scheduled_charge_failed','invoice.refunded','invoice.canceled','payment.created','payment.updated','refund.created','refund.updated','dispute.created','dispute.state.updated','oauth.authorization.revoked') or length(p_object) not between 1 and 192 or length(p_event) not between 1 and 192 then raise exception 'unsupported_event';end if;
 insert into public.provider_events(provider,environment,account_id,event_id,event_type,object_id) values('square',private.square_environment(),p_merchant,p_event,p_type,p_object)
 on conflict(provider,environment,account_id,event_id) do nothing returning id into result;
 if result is null then
  select id into result from public.provider_events where provider='square' and environment=private.square_environment() and account_id=p_merchant and event_id=p_event and event_type=p_type and object_id=p_object;
  if result is null then raise exception 'event_conflict';end if;
 end if;return result;
end $function$
;

CREATE OR REPLACE FUNCTION private.assert_square_claim(p_event uuid, p_attempt integer, p_merchant text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
 perform private.assert_event_claim(p_event,p_attempt,p_merchant);
 if not exists(select 1 from public.provider_events where id=p_event and provider='square' and environment=private.square_environment()) then raise exception 'wrong_provider';end if;
end $function$
;

CREATE OR REPLACE FUNCTION public.mark_square_revoked(p_event uuid, p_attempt integer)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare e public.provider_events;
begin
 select * into e from public.provider_events where id=p_event;
 perform private.assert_square_claim(p_event,p_attempt,e.account_id);
 update public.square_connections set status='reconnect_required',last_error='square_connection_revoked' where merchant_id=e.account_id;
 update public.student_contracts set last_synced_at=null where provider='square' and account_id=private.square_account(e.account_id);
end $function$
;

CREATE OR REPLACE FUNCTION public.apply_square_adjustment(p_event uuid, p_attempt integer, p_merchant text, p_payment text, p_external text, p_amount integer, p_kind text, p_status text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare pay public.payments;
begin
 perform private.assert_square_claim(p_event,p_attempt,p_merchant);
 select * into pay from public.payments where account_id=private.square_account(p_merchant) and provider_reference=p_payment and method='square' for update;
 if pay.id is null or p_amount<=0 or p_amount>pay.amount then raise exception 'invalid_adjustment';end if;
 if p_kind='refund' then
  if p_status<>'COMPLETED' then return;end if;
  if exists(select 1 from public.refunds where provider_reference=private.square_account(p_merchant)||':'||p_external and (payment_id<>pay.id or amount<>p_amount)) then raise exception 'provider_refund_conflict';end if;
  insert into public.refunds(id,organization_id,location_id,payment_id,amount,reason,provider_reference) values(gen_random_uuid(),pay.organization_id,pay.location_id,pay.id,p_amount,'Square refund',private.square_account(p_merchant)||':'||p_external) on conflict(provider_reference) do nothing;
  if (select sum(amount) from public.refunds where payment_id=pay.id)>pay.amount then raise exception 'over_refund';end if;
 elsif p_kind='dispute' then
  if p_status not in ('open','won','lost') then raise exception 'invalid_dispute';end if;
  if exists(select 1 from public.payment_disputes where provider='square' and account_id=pay.account_id and external_id=p_external and (payment_id<>pay.id or amount<>p_amount)) then raise exception 'dispute_assignment_conflict';end if;
  insert into public.payment_disputes(organization_id,location_id,payment_id,provider,account_id,external_id,amount,status) values(pay.organization_id,pay.location_id,pay.id,'square',pay.account_id,p_external,p_amount,p_status)
  on conflict(provider,environment,account_id,external_id) do update set status=excluded.status,updated_at=now();
 else raise exception 'invalid_adjustment';end if;
 perform private.sync_student_incidents((select student_id from public.dues where id=pay.due_id));
end $function$
;

CREATE OR REPLACE FUNCTION public.square_maintenance_v4()
 RETURNS SETOF square_connections
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
 select c.* from public.square_connections c join private.square_credentials v using(billing_entity_id)
 where c.environment=private.square_environment() and (c.status='disconnected' or (c.status='connected' and (c.refreshed_at<now()-interval '6 days' or c.expires_at<now()+interval '1 day')))
 order by c.refreshed_at limit 3;
$function$
;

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
     and charges_enabled and details_submitted and environment='sandbox'),
   'square_ready',exists(select 1 from public.square_connections c join public.square_location_assignments a
     on a.billing_entity_id=c.billing_entity_id where c.billing_entity_id=entity.id and a.location_id=p_location
     and c.status='connected' and c.last_error is null and c.environment=private.square_environment()));
end $function$
;
