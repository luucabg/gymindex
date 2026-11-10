-- Existing accounts and operations keep their original terms. Freeze new
-- Checkout parameters before the first attempt, independently of the offer UI.
alter table public.billing_operations
 add column saas_terms jsonb,
 add column saas_terms_required boolean not null default false;

create function public.prepare_saas_checkout(p_org uuid,p_interval text) returns public.billing_operations
language plpgsql security definer set search_path='' as $$
declare operation public.billing_operations; request_id uuid:=gen_random_uuid();
begin
 operation:=public.prepare_billing_operation(p_org,'saas_checkout',p_org,p_interval,null,null,request_id);
 if operation.id=request_id then
  update public.billing_operations set saas_terms_required=true where id=request_id returning * into operation;
 end if;
 return operation;
end $$;
revoke all on function public.prepare_saas_checkout(uuid,text) from public,anon,authenticated,service_role;
grant execute on function public.prepare_saas_checkout(uuid,text) to authenticated;

create function public.freeze_saas_terms(p_id uuid,p_terms jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare operation public.billing_operations;
begin
 select * into operation from public.billing_operations where id=p_id for update;
 if operation.id is null or operation.kind<>'saas_checkout' or not operation.saas_terms_required or operation.retired_at is not null then
  raise exception 'operation_conflict';
 end if;
 if operation.saas_terms is not null then return operation.saas_terms;end if;
 if operation.external_id is not null then raise exception 'operation_already_started';end if;
 if p_terms is null or jsonb_typeof(p_terms)<>'object'
  or coalesce(p_terms->>'version','') !~ '^[a-z0-9][a-z0-9-]{0,39}$'
  or p_terms->>'interval' is distinct from operation.request->>'interval'
  or p_terms->>'currency' is distinct from 'eur'
  or coalesce(p_terms->>'base','') !~ '^price_[A-Za-z0-9_]+$'
  or coalesce(p_terms->>'additional','') !~ '^price_[A-Za-z0-9_]+$'
  or p_terms->>'base'=p_terms->>'additional'
  or coalesce(p_terms->>'baseAmount','') !~ '^[1-9][0-9]{0,7}$'
  or coalesce(p_terms->>'additionalAmount','') !~ '^[1-9][0-9]{0,7}$'
  or p_terms->>'seats' is distinct from operation.request->>'seats'
  or p_terms->>'automaticTax' is distinct from 'false'
  or p_terms->>'studentsPerLocation' is distinct from '500'
  or p_terms->>'locationLimit' is distinct from '10'
  or not (p_terms ? 'protectedUntil') or p_terms->>'protectedUntil' is not null
 then raise exception 'invalid_saas_terms';end if;
 update public.billing_operations set saas_terms=p_terms where id=p_id;
 return p_terms;
end $$;
revoke all on function public.freeze_saas_terms(uuid,jsonb) from public,anon,authenticated,service_role;
grant execute on function public.freeze_saas_terms(uuid,jsonb) to service_role;
