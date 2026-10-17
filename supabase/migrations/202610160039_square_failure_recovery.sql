-- Known declines can start a new attempt. Unknown network outcomes never can.
alter function public.finish_square_checkout(uuid,uuid,boolean,text) rename to finish_square_checkout_recovery_v4;
create function public.finish_square_checkout(p_operation uuid,p_lease uuid,p_complete boolean,p_error text default null) returns void language plpgsql security definer set search_path='' as $$
declare r private.square_checkout_requests;b public.square_contracts;
begin
 perform public.finish_square_checkout_recovery_v4(p_operation,p_lease,p_complete,p_error);
 select * into r from private.square_checkout_requests where operation_id=p_operation;
 select * into b from public.square_contracts where contract_id=r.contract_id for update;
 if not p_complete and r.snapshot->>'flow'='direct' and r.snapshot->>'kind'<>'month'
 and b.card_id is null and b.subscription_id is null and b.payment_id is null
 and p_error in ('square_card_declined','square_invalid_card','square_card_expired','square_card_token_used','square_card_token_expired','square_verify_cvv_failure','square_verify_avs_failure') then
  -- The rejected order remains mapped in square_resource_links for audit.
  update public.square_contracts set order_id=null where contract_id=b.contract_id;
  update public.payer_checkout_attempts set status='expired' where id=p_operation;
  update private.square_checkout_requests set encrypted_source=null,attempts=5 where operation_id=p_operation;
 end if;
end $$;
alter function public.finish_square_refresh(uuid,uuid,text,timestamptz,text) rename to finish_square_refresh_v4;
create function public.finish_square_refresh(p_entity uuid,p_lease uuid,p_tokens text,p_expires timestamptz,p_error text default null) returns void language plpgsql security definer set search_path='' as $$
begin
 perform public.finish_square_refresh_v4(p_entity,p_lease,p_tokens,p_expires,p_error);
 if p_error='square_scope_mismatch' then update public.square_connections set status='reconnect_required' where billing_entity_id=p_entity;end if;
end $$;
create function public.guard_square_event(p_event uuid,p_attempt integer,p_merchant text) returns void language plpgsql security definer set search_path='' as $$
begin perform private.assert_square_claim(p_event,p_attempt,p_merchant);end $$;
-- Persisted last-claim times give both providers a turn across worker restarts.
create function public.claim_next_billing_event(p_providers text[]) returns setof public.provider_events language plpgsql security definer set search_path='' as $$
declare provider_name text;
begin
 if p_providers is null or cardinality(p_providers)>2 or not p_providers<@array['stripe','square'] then raise exception 'invalid_provider';end if;
 perform pg_advisory_xact_lock(927032);
 select p into provider_name from unnest(p_providers) p
 order by coalesce((select max(last_claimed_at) from public.provider_events where provider=p),'-infinity'::timestamptz) limit 1;
 if provider_name is null then return;end if;
 return query select * from public.claim_provider_event_for(provider_name);
 if not found then return query select * from public.claim_provider_event_for((select p from unnest(p_providers) p where p<>provider_name limit 1)) where cardinality(p_providers)>1;end if;
end $$;
revoke all on function public.finish_square_checkout_recovery_v4(uuid,uuid,boolean,text),public.finish_square_refresh_v4(uuid,uuid,text,timestamptz,text) from public,anon,authenticated,service_role;
revoke all on function public.finish_square_checkout(uuid,uuid,boolean,text),public.finish_square_refresh(uuid,uuid,text,timestamptz,text),public.guard_square_event(uuid,integer,text),public.claim_next_billing_event(text[]) from public,anon,authenticated;
grant execute on function public.finish_square_checkout(uuid,uuid,boolean,text),public.finish_square_refresh(uuid,uuid,text,timestamptz,text),public.guard_square_event(uuid,integer,text),public.claim_next_billing_event(text[]) to service_role;
