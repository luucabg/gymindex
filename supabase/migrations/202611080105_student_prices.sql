-- Individual monthly prices. The original contract, paid periods and catalogue
-- tariff stay immutable. A provider change is effective only after confirmation.
create table public.student_price_changes (
 id uuid primary key,organization_id uuid not null references public.organizations(id),
 location_id uuid not null references public.locations(id),contract_id uuid not null references public.student_contracts(id),
 created_by uuid not null references auth.users(id),created_at timestamptz not null default now(),
 amount integer not null check(amount between 100 and 10000000),base_amount integer not null check(base_amount between 100 and 10000000),
 starts_on date not null,ends_on date,phases jsonb not null,snapshot jsonb not null,
 status text not null default 'quoted' check(status in('quoted','queued','processing','confirmed','cancelling','cancelled','failed','review')),
 quote_expires_at timestamptz not null default now()+interval '15 minutes',agreed_at timestamptz,confirmed_at timestamptz,
 cancelled_at timestamptz,cancel_requested_at timestamptz,square_variation_id text,square_action_id text,
 submitted_at timestamptz,attempts integer not null default 0,next_attempt_at timestamptz not null default now(),
 lease uuid,locked_until timestamptz,error_code text,
 check(ends_on is null or ends_on>starts_on),check(amount<=base_amount),
 check(jsonb_typeof(phases)='array' and jsonb_array_length(phases) between 1 and 3),
 check(error_code is null or error_code ~ '^[a-z_]{1,100}$')
);
create index student_price_contract on public.student_price_changes(contract_id,starts_on desc,created_at desc);
create index student_price_queue on public.student_price_changes(next_attempt_at) where status in('queued','processing','cancelling');
create unique index student_price_inflight on public.student_price_changes(contract_id) where status in('queued','processing','cancelling');
alter table public.student_price_changes enable row level security;
revoke all on public.student_price_changes from public,anon,authenticated;
grant select on public.student_price_changes to authenticated,service_role;
create policy student_price_read on public.student_price_changes for select to authenticated
 using(private.can_access(organization_id,location_id,'finance'));

create function private.student_price_phases(p_anchor date,p_start date,p_amount integer,p_base integer,p_end date) returns jsonb
language plpgsql immutable set search_path='' as $$
declare cursor_date date=p_start;next_date date;offset_month integer;full_months integer=0;value integer;result jsonb='[]';
begin
 if p_amount<100 or p_amount>p_base or p_base>10000000 or p_amount is null or p_base is null
  or p_anchor is null or p_start is null or p_start<p_anchor or (p_end is not null and p_end<=p_start) then raise exception 'invalid_individual_price';end if;
 offset_month=(extract(year from p_start)::integer-extract(year from p_anchor)::integer)*12+extract(month from p_start)::integer-extract(month from p_anchor)::integer;
 if private.period_boundary(p_anchor,offset_month)<>p_start then raise exception 'invalid_service_period';end if;
 if p_end is null then return jsonb_build_array(jsonb_build_object('amount',p_amount));end if;
 for i in 0..120 loop
  next_date=private.period_boundary(p_anchor,offset_month+i+1);
  exit when next_date>p_end;
  full_months=full_months+1;cursor_date=next_date;
 end loop;
 if full_months>120 then raise exception 'price_duration_too_long';end if;
 if full_months>0 then result=result||jsonb_build_array(jsonb_build_object('amount',p_amount,'periods',full_months));end if;
 if cursor_date<p_end then
  next_date=private.period_boundary(p_anchor,offset_month+full_months+1);
  if p_end>next_date then raise exception 'price_duration_too_long';end if;
  value=round((p_amount::numeric*(p_end-cursor_date)+p_base::numeric*(next_date-p_end))/(next_date-cursor_date))::integer;
  result=result||jsonb_build_array(jsonb_build_object('amount',value,'periods',1));
 end if;
 return result||jsonb_build_array(jsonb_build_object('amount',p_base));
end $$;
revoke all on function private.student_price_phases(date,date,integer,integer,date) from public,anon,authenticated,service_role;

create function private.student_period_price(p_contract uuid,p_start date,p_end date) returns integer language plpgsql stable security definer set search_path='' as $$
declare c public.student_contracts;r public.student_price_changes;days integer;total integer;
begin
 select * into c from public.student_contracts where id=p_contract;
 if c.id is null then raise exception 'contract_not_found';end if;
 total=c.amount;
 if c.billing_kind='month' and p_start is not null and p_end>p_start then
  select * into r from public.student_price_changes where contract_id=c.id and confirmed_at is not null and status<>'cancelled' and starts_on<=p_start order by starts_on desc,created_at desc,id desc limit 1;
  if r.id is not null then
   if not exists(select 1 from generate_series(0,120) m where private.period_boundary(c.starts_on,m)=p_start and private.period_boundary(c.starts_on,m+1)=p_end) then raise exception 'price_requires_monthly_period';end if;
   days=case when r.ends_on is null then p_end-p_start else greatest(0,least(p_end,r.ends_on)-p_start) end;
   total=round((r.amount::numeric*days+r.base_amount::numeric*((p_end-p_start)-days))/(p_end-p_start))::integer;
  end if;
 end if;
 if c.provider='square' and p_start=c.starts_on then total=total+c.enrolment_fee;end if;
 return total;
end $$;
revoke all on function private.student_period_price(uuid,date,date) from public,anon,authenticated,service_role;
create function public.student_period_price(p_contract uuid,p_start date,p_end date) returns integer language sql stable security definer set search_path='' as $$
 select private.student_period_price(p_contract,p_start,p_end)
$$;
revoke all on function public.student_period_price(uuid,date,date) from public,anon,authenticated;
grant execute on function public.student_period_price(uuid,date,date) to service_role;

create function private.student_price_context(p_contract uuid) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare c public.student_contracts;b public.square_contracts;day date;next_date date;last_date date;offset_month integer;
begin
 select * into c from public.student_contracts where id=p_contract;
 if c.id is null or not private.can_access(c.organization_id,c.location_id,'finance') then raise exception 'access_denied';end if;
 select (now() at time zone timezone)::date into day from public.locations where id=c.location_id;
 select min(private.period_boundary(c.starts_on,m)) into next_date from generate_series(1,120) m where private.period_boundary(c.starts_on,m)>day;
 select max(private.period_boundary(c.starts_on,m)) into last_date from generate_series(0,120) m where private.period_boundary(c.starts_on,m)<=day;
 select * into b from public.square_contracts where contract_id=c.id;
 return jsonb_build_object('contract',c.id,'student',c.student_id,'organization',c.organization_id,'location',c.location_id,'plan',c.plan_id,
  'base_amount',c.amount,'currency',c.currency,'provider',c.provider,'starts_on',c.starts_on,'status',c.status,'renews',c.renews,
  'cancellation',c.cancellation_received_at,'today',day,'next_on',next_date,'current_start',last_date,'terms_version',c.terms_version,
  'subscription',b.subscription_id,'variation',b.variation_id,'entity',b.billing_entity_id,'merchant',b.merchant_id,'square_location',b.square_location_id,
  'latest_rule',(select id from public.student_price_changes where contract_id=c.id and status='confirmed' order by starts_on desc,created_at desc,id desc limit 1));
end $$;
revoke all on function private.student_price_context(uuid) from public,anon,authenticated,service_role;

create function public.student_price_summary(p_contract uuid) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare context jsonb;next_date date;current_start date;c public.student_contracts;
begin
 context=private.student_price_context(p_contract);next_date=(context->>'next_on')::date;current_start=(context->>'current_start')::date;
 select * into c from public.student_contracts where id=p_contract;
 return context||jsonb_build_object('current_amount',case when current_start is null then c.amount else private.student_period_price(c.id,current_start,next_date) end,
 'next_amount',case when next_date is null then c.amount else private.student_period_price(c.id,next_date,private.period_boundary(c.starts_on,((extract(year from next_date)::integer-extract(year from c.starts_on)::integer)*12+extract(month from next_date)::integer-extract(month from c.starts_on)::integer)+1)) end,
 'changes',coalesce((select jsonb_agg(jsonb_build_object('id',r.id,'amount',r.amount,'base_amount',r.base_amount,'starts_on',r.starts_on,'ends_on',r.ends_on,'status',r.status,'confirmed_at',r.confirmed_at,'error_code',r.error_code,'cancel_requested_at',r.cancel_requested_at) order by r.created_at desc) from (select * from public.student_price_changes where contract_id=c.id and status<>'quoted' order by created_at desc limit 10)r),'[]'::jsonb));
end $$;
revoke all on function public.student_price_summary(uuid) from public,anon;
grant execute on function public.student_price_summary(uuid) to authenticated;

create function public.quote_student_price(p_id uuid,p_contract uuid,p_amount integer,p_last_day date default null) returns jsonb language plpgsql security definer set search_path='' as $$
declare context jsonb;row public.student_price_changes;first_day date;phases jsonb;restores_on date;offset_month integer;
begin
 context=private.student_price_context(p_contract);
 perform private.assert_access((context->>'organization')::uuid,(context->>'location')::uuid,'finance');
 if context->>'status'<>'active' or (context->>'renews')::boolean is not true or context->>'cancellation' is not null
  or context->>'provider' not in('manual','square') or not exists(select 1 from public.student_contracts where id=p_contract and billing_kind='month') then raise exception 'price_change_unavailable';end if;
 if context->>'provider'='square' and context->>'subscription' is null then raise exception 'square_checkout_incomplete';end if;
 if exists(select 1 from public.student_price_changes where contract_id=p_contract and status in('queued','processing','cancelling','review')) then raise exception 'price_change_pending';end if;
 if exists(select 1 from public.student_price_changes where contract_id=p_contract and status='confirmed' and starts_on>(context->>'today')::date) then raise exception 'price_change_scheduled';end if;
 first_day=(context->>'next_on')::date;
 if first_day is null or p_amount is null or p_amount<100 or p_amount>(context->>'base_amount')::integer or (p_last_day is not null and p_last_day<first_day) then raise exception 'invalid_individual_price';end if;
 if exists(select 1 from public.dues where contract_id=p_contract and not voided and service_period_end>first_day) then raise exception 'price_invoice_already_issued';end if;
 phases=private.student_price_phases((context->>'starts_on')::date,first_day,p_amount,(context->>'base_amount')::integer,p_last_day+1);
 if p_last_day is not null then
  select min(private.period_boundary((context->>'starts_on')::date,m)) into restores_on from generate_series(1,240) m where private.period_boundary((context->>'starts_on')::date,m)>=p_last_day+1;
 end if;
 select * into row from public.student_price_changes where id=p_id;
 if row.id is not null then
  if row.created_by<>auth.uid() or row.contract_id<>p_contract or row.amount<>p_amount or row.ends_on is distinct from p_last_day+1 then raise exception 'idempotency_conflict';end if;
  if row.snapshot is distinct from context or row.status<>'quoted' or row.quote_expires_at<=now() then raise exception 'price_quote_expired';end if;
 else
  insert into public.student_price_changes(id,organization_id,location_id,contract_id,created_by,amount,base_amount,starts_on,ends_on,phases,snapshot)
   values(p_id,(context->>'organization')::uuid,(context->>'location')::uuid,p_contract,auth.uid(),p_amount,(context->>'base_amount')::integer,first_day,p_last_day+1,phases,context);
 end if;
 return jsonb_build_object('id',p_id,'amount',p_amount,'base_amount',(context->>'base_amount')::integer,'starts_on',first_day,'ends_on',p_last_day+1,
  'phases',phases,'restores_on',restores_on,'provider',context->>'provider','currency',context->>'currency','expires_at',coalesce(row.quote_expires_at,now()+interval '15 minutes'));
end $$;
revoke all on function public.quote_student_price(uuid,uuid,integer,date) from public,anon;
grant execute on function public.quote_student_price(uuid,uuid,integer,date) to authenticated;

create function public.confirm_student_price(p_id uuid,p_agreed boolean) returns text language plpgsql security definer set search_path='' as $$
declare row public.student_price_changes;context jsonb;
begin
 select * into row from public.student_price_changes where id=p_id for update;
 if row.id is null or row.created_by<>auth.uid() or not private.can_access(row.organization_id,row.location_id,'finance') then raise exception 'access_denied';end if;
 perform private.assert_access(row.organization_id,row.location_id,'finance');
 if p_agreed is not true then raise exception 'price_agreement_required';end if;
 if row.status in('queued','processing','confirmed') and row.agreed_at is not null then return row.status;end if;
 perform 1 from public.student_contracts where id=row.contract_id for update;
 context=private.student_price_context(row.contract_id);
 if row.status<>'quoted' or row.quote_expires_at<=now() or context is distinct from row.snapshot then raise exception 'price_quote_expired';end if;
 if exists(select 1 from public.student_price_changes where contract_id=row.contract_id and id<>row.id and
  (status in('queued','processing','cancelling','review') or (status='confirmed' and starts_on>(context->>'today')::date))) then raise exception 'price_change_pending';end if;
 if exists(select 1 from public.dues where contract_id=row.contract_id and not voided and service_period_end>row.starts_on) then raise exception 'price_invoice_already_issued';end if;
 if context->>'provider'='square' then
  if not exists(select 1 from public.square_connections where billing_entity_id=(context->>'entity')::uuid and merchant_id=context->>'merchant' and environment=private.square_environment() and status='connected') then raise exception 'square_not_connected';end if;
 end if;
 update public.student_price_changes set agreed_at=now(),status=case when context->>'provider'='manual' then 'confirmed' else 'queued' end,
  confirmed_at=case when context->>'provider'='manual' then now() end where id=row.id returning * into row;
 perform private.audit(row.organization_id,'student_price.agreed',row.id::text);
 return row.status;
end $$;
revoke all on function public.confirm_student_price(uuid,boolean) from public,anon;
grant execute on function public.confirm_student_price(uuid,boolean) to authenticated;

create function public.cancel_student_price(p_id uuid) returns text language plpgsql security definer set search_path='' as $$
declare r public.student_price_changes;c public.student_contracts;day date;
begin
 select * into r from public.student_price_changes where id=p_id for update;
 if r.id is null then raise exception 'access_denied';end if;
 perform private.assert_access(r.organization_id,r.location_id,'finance');
 if r.status='cancelled' then return r.status;end if;
 select * into c from public.student_contracts where id=r.contract_id for update;
 select (now() at time zone timezone)::date into day from public.locations where id=r.location_id;
 if r.starts_on<=day and (r.submitted_at is not null or r.confirmed_at is not null) then raise exception 'price_change_already_started';end if;
 if r.confirmed_at is not null and exists(select 1 from public.dues where contract_id=r.contract_id and not voided and service_period_end>r.starts_on) then raise exception 'price_invoice_already_issued';end if;
 if r.status not in('queued','processing','confirmed','cancelling','review','failed') then raise exception 'price_change_unavailable';end if;
 update public.student_price_changes set cancel_requested_at=coalesce(cancel_requested_at,now()),
  status=case when c.provider='manual' or submitted_at is null then 'cancelled' else 'cancelling' end,
  cancelled_at=case when c.provider='manual' or submitted_at is null then now() else null end,
  next_attempt_at=now(),attempts=0,error_code=null where id=r.id returning * into r;
 perform private.audit(r.organization_id,'student_price.cancel_requested',r.id::text);
 return r.status;
end $$;
revoke all on function public.cancel_student_price(uuid) from public,anon;
grant execute on function public.cancel_student_price(uuid) to authenticated;

-- The service receives only an already authorised, durable request. It cannot
-- choose another student, seller, monthly anchor, amount or variation.
create function public.claim_student_price(p_id uuid default null) returns jsonb language plpgsql security definer set search_path='' as $$
declare r public.student_price_changes;
begin
 select * into r from public.student_price_changes where (p_id is null or id=p_id)
  and (status in('queued','processing','cancelling') or (p_id is not null and status='review'))
  and (next_attempt_at<=now() or p_id is not null) and (locked_until is null or locked_until<=now())
  order by next_attempt_at,created_at,id for update skip locked limit 1;
 if r.id is null then return null;end if;
 update public.student_price_changes set lease=gen_random_uuid(),locked_until=now()+interval '2 minutes',attempts=attempts+1,
  status=case when cancel_requested_at is not null then 'cancelling' else 'processing' end where id=r.id returning * into r;
 return jsonb_build_object('id',r.id,'lease',r.lease);
end $$;

alter function public.payer_offer(text) rename to payer_offer_before_individual_price;
alter function public.payer_offer_before_individual_price(text) set schema private;
revoke all on function private.payer_offer_before_individual_price(text) from public,anon,authenticated,service_role;
create function public.payer_offer(p_hash text) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare result jsonb;l public.payer_links;c public.student_contracts;r public.student_price_changes;day date;next_date date;current_date_start date;offset_month integer;
begin
 result=private.payer_offer_before_individual_price(p_hash);l=private.payer_link(p_hash);
 select * into c from public.student_contracts where id=l.contract_id;
 if c.billing_kind<>'month' then return result;end if;
 select * into r from public.student_price_changes where contract_id=c.id and confirmed_at is not null and status<>'cancelled' order by starts_on desc,created_at desc,id desc limit 1;
 if r.id is null then return result;end if;
 select (now() at time zone timezone)::date into day from public.locations where id=c.location_id;
 select min(private.period_boundary(c.starts_on,m)) into next_date from generate_series(1,120) m where private.period_boundary(c.starts_on,m)>day;
 select max(private.period_boundary(c.starts_on,m)) into current_date_start from generate_series(0,120) m where private.period_boundary(c.starts_on,m)<=day;
 offset_month=(extract(year from next_date)::integer-extract(year from c.starts_on)::integer)*12+extract(month from next_date)::integer-extract(month from c.starts_on)::integer;
 return result||jsonb_build_object('personal_price',jsonb_build_object('current_amount',case when current_date_start is null then c.amount else private.student_period_price(c.id,current_date_start,next_date) end,
  'next_amount',private.student_period_price(c.id,next_date,private.period_boundary(c.starts_on,offset_month+1)),
  'next_on',next_date,'amount',r.amount,'standard_amount',c.amount,'starts_on',r.starts_on,'ends_on',r.ends_on));
end $$;
revoke all on function public.payer_offer(text) from public,anon,authenticated;
grant execute on function public.payer_offer(text) to service_role;

create function public.guard_student_price(p_id uuid,p_lease uuid) returns jsonb language plpgsql security definer set search_path='' as $$
declare r public.student_price_changes;c public.student_contracts;b public.square_contracts;day date;
begin
 select * into r from public.student_price_changes where id=p_id and lease=p_lease and locked_until>now() and status in('processing','cancelling') for update;
 if r.id is null then raise exception 'stale_job';end if;
 select * into c from public.student_contracts where id=r.contract_id for update;
 select * into b from public.square_contracts where contract_id=c.id;
 select (now() at time zone timezone)::date into day from public.locations where id=r.location_id;
 if c.organization_id<>r.organization_id or c.location_id<>r.location_id or c.provider<>'square' or c.amount<>r.base_amount
  or c.starts_on<>(r.snapshot->>'starts_on')::date or c.terms_version is distinct from r.snapshot->>'terms_version'
  or b.subscription_id is distinct from r.snapshot->>'subscription' or b.customer_id is null
  or b.billing_entity_id is distinct from (r.snapshot->>'entity')::uuid or b.merchant_id is distinct from r.snapshot->>'merchant'
  or b.square_location_id is distinct from r.snapshot->>'square_location' or b.variation_id is distinct from r.snapshot->>'variation'
  or not exists(select 1 from public.square_connections where billing_entity_id=b.billing_entity_id and merchant_id=b.merchant_id
    and status='connected' and environment=private.square_environment()) then raise exception 'price_context_changed';end if;
 if r.cancel_requested_at is null and r.submitted_at is null then
  if not private.actor_can_access(r.created_by,r.organization_id,r.location_id,'finance') or not exists(select 1 from public.saas_accounts where organization_id=r.organization_id and
   ((status='trialing' and trial_ends_at>now()) or (status='active' and current_period_end>now()) or (status='pilot' and pilot_ends_at>now()) or (status='past_due' and payment_grace_ends_at>now()))) then raise exception 'price_authorisation_expired';end if;
  if c.status<>'active' or not c.renews or c.cancellation_received_at is not null or day>=r.starts_on then raise exception 'price_change_unavailable';end if;
  if exists(select 1 from public.dues where contract_id=c.id and not voided and service_period_end>r.starts_on) then raise exception 'price_invoice_already_issued';end if;
 end if;
 return to_jsonb(r)||jsonb_build_object('subscription',b.subscription_id,'customer',b.customer_id,'entity',b.billing_entity_id,'merchant',b.merchant_id,
  'square_location',b.square_location_id,'plan',b.plan_id,'original_variation',b.variation_id,'contract_start',c.starts_on,'today',day,
  'environment',private.square_environment(),'contract_cancelled',c.cancellation_received_at is not null or not c.renews or c.status='cancelled',
  'allowed_variations',coalesce((select jsonb_agg(square_variation_id) from public.student_price_changes where contract_id=c.id and confirmed_at is not null and square_variation_id is not null),'[]'::jsonb));
end $$;

create function public.advance_student_price(p_id uuid,p_lease uuid,p_step text,p_value text default null) returns void language plpgsql security definer set search_path='' as $$
declare r public.student_price_changes;
begin
 select * into r from public.student_price_changes where id=p_id and lease=p_lease and locked_until>now() and status in('processing','cancelling') for update;
 if r.id is null then raise exception 'stale_job';end if;
 if p_step='variation' then
  if p_value is null or length(p_value)>192 or (r.square_variation_id is not null and r.square_variation_id<>p_value) then raise exception 'price_variation_conflict';end if;
  update public.student_price_changes set square_variation_id=p_value where id=r.id;
 elsif p_step='submitting' then
  if r.square_variation_id is null or r.cancel_requested_at is not null or r.submitted_at is not null then raise exception 'price_submission_conflict';end if;
  perform public.guard_student_price(p_id,p_lease);
  update public.student_price_changes set submitted_at=now() where id=r.id;
 elsif p_step='confirmed' then
  if r.square_variation_id is null or r.submitted_at is null or p_value is null or length(p_value)>192 then raise exception 'price_evidence_missing';end if;
  if exists(select 1 from public.student_contracts where id=r.contract_id and (cancellation_received_at is not null or not renews or status='cancelled')) then
   update public.student_price_changes set cancel_requested_at=coalesce(cancel_requested_at,now()) where id=r.id;
  end if;
  update public.student_price_changes set status=case when cancel_requested_at is not null then 'cancelling' else 'confirmed' end,
   confirmed_at=coalesce(confirmed_at,now()),square_action_id=p_value,locked_until=null,lease=null,error_code=null,next_attempt_at=now() where id=r.id;
 elsif p_step='cancelled' then
  update public.student_price_changes set status='cancelled',cancelled_at=now(),locked_until=null,lease=null,error_code=null where id=r.id;
 elsif p_step='retry' then
  if p_value is null or p_value !~ '^[a-z_]{1,100}$' then raise exception 'invalid_error_code';end if;
  update public.student_price_changes set status=case when attempts>=5 or p_value in('price_context_changed','price_authorisation_expired','price_change_unavailable','price_invoice_already_issued','square_price_action_conflict','square_price_effective_date_mismatch','square_price_cancel_too_late') then 'review'
    when cancel_requested_at is not null then 'cancelling' else 'queued' end,
   error_code=p_value,locked_until=null,lease=null,next_attempt_at=now()+least(interval '1 hour',interval '30 seconds'*power(2,least(attempts,7))) where id=r.id;
 else raise exception 'invalid_price_step';end if;
end $$;
create function public.student_price_attention() returns bigint language sql stable security definer set search_path='' as $$
 select count(*) from public.student_price_changes where status in('failed','review') or (status in('queued','processing','cancelling') and agreed_at<now()-interval '15 minutes')
$$;
revoke all on function public.claim_student_price(uuid),public.guard_student_price(uuid,uuid),public.advance_student_price(uuid,uuid,text,text),public.student_price_attention() from public,anon,authenticated;
grant execute on function public.claim_student_price(uuid),public.guard_student_price(uuid,uuid),public.advance_student_price(uuid,uuid,text,text),public.student_price_attention() to service_role;

-- Extend the established money paths, without replacing their newer wrappers.
do $$ declare definition text;needle text;
begin
 definition=pg_get_functiondef('public.prepare_billing_cycle_v3(uuid)'::regprocedure);
 needle='c.billing_entity_id,c.plan_name,c.amount,first_day';
 if position(needle in definition)=0 then raise exception 'billing_cycle_definition_changed';end if;
 execute replace(definition,needle,'c.billing_entity_id,c.plan_name,private.student_period_price(c.id,first_day,end_day),first_day');
 definition=pg_get_functiondef('public.apply_square_period(uuid,integer,uuid,text,integer,date,date,date,text,boolean,jsonb)'::regprocedure);
 needle='(c.amount+case when p_start=c.starts_on then c.enrolment_fee else 0 end)';
 if position(needle in definition)=0 then raise exception 'square_period_definition_changed';end if;
 execute replace(definition,needle,'private.student_period_price(c.id,p_start,p_end)');
 definition=pg_get_functiondef('public.create_service_due(uuid,uuid,date,date,date)'::regprocedure);
 needle='c.amount';
 if position(needle in definition)=0 then raise exception 'manual_due_definition_changed';end if;
 execute replace(definition,needle,'private.student_period_price(c.id,p_start,p_end)');
 definition=pg_get_functiondef('private.export_organization_before_students(uuid,text,integer)'::regprocedure);
 needle='"student_contracts":[';
 if position(needle in definition)=0 then raise exception 'price_export_definition_changed';end if;
 execute replace(definition,needle,'"student_price_changes":["id","organization_id","location_id","contract_id","created_by","created_at","amount","base_amount","starts_on","ends_on","phases","status","agreed_at","confirmed_at","cancelled_at","cancel_requested_at","error_code"],"student_contracts":[');
end $$;
