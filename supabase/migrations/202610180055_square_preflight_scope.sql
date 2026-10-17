-- Validate the payer before creating a checkout operation. Only the server in
-- the isolated Sandbox may supply the owner's configured real test inboxes.
alter function public.prepare_square_checkout(text,text,boolean) rename to prepare_square_checkout_before_preflight;
create function public.prepare_square_checkout(p_hash text,p_terms text,p_recurring boolean,p_allowed_payers text[] default '{}') returns jsonb
language plpgsql security definer set search_path='' as $$
declare l public.payer_links;email text;
begin
 l=private.payer_link(p_hash);
 select p.email into email from public.student_contracts c join public.payers p on p.id=c.payer_id where c.id=l.contract_id;
 if email is null or (email not like '%@example.test' and not coalesce(email=any(p_allowed_payers),false)) then raise exception 'square_synthetic_payer_required';end if;
 return public.prepare_square_checkout_before_preflight(p_hash,p_terms,p_recurring);
end $$;
revoke all on function public.prepare_square_checkout_before_preflight(text,text,boolean) from public,anon,authenticated,service_role;
revoke all on function public.prepare_square_checkout(text,text,boolean,text[]) from public,anon,authenticated;
grant execute on function public.prepare_square_checkout(text,text,boolean,text[]) to service_role;

-- Keep the provider evidence in the event ledger without making a financial
-- entry. Missing or locally known references remain unresolved and retryable.
create function public.record_square_external_event(p_event uuid,p_attempt integer,p_contract uuid,p_customer text,p_kind text,p_resource text) returns boolean
language plpgsql security definer set search_path='' as $$
declare e public.provider_events;org uuid;
begin
 select * into e from public.provider_events where id=p_event;
 perform private.assert_square_claim(p_event,p_attempt,e.account_id);
 if p_contract is null or p_customer is null or length(p_customer) not between 1 and 192 or p_resource is null or length(p_resource) not between 1 and 192
 or p_kind is null or p_kind not in ('subscription','order','payment') or not(e.event_type like any(array['subscription.%','invoice.%','payment.%','refund.%','dispute.%'])) then raise exception 'invalid_square_evidence';end if;
 if exists(select 1 from public.student_contracts where id=p_contract)
 or exists(select 1 from public.square_contracts where merchant_id=e.account_id and customer_id=p_customer)
 or exists(select 1 from public.square_resource_links where merchant_id=e.account_id and kind=p_kind and external_id=p_resource) then return false;end if;
 update public.provider_events set checkpoint=jsonb_build_object('disposition','external_contract','contract',p_contract,'customer',p_customer,'kind',p_kind,'resource',p_resource)
 where id=p_event;
 select organization_id into org from public.square_connections where merchant_id=e.account_id;
 perform private.audit(org,'square.external_event',e.id::text);
 return true;
end $$;
revoke all on function public.record_square_external_event(uuid,integer,uuid,text,text,text) from public,anon,authenticated;
grant execute on function public.record_square_external_event(uuid,integer,uuid,text,text,text) to service_role;
