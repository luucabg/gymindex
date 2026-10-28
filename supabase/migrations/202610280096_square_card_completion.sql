-- Completed operations remain replayable, but a new card needs fresh verification.
create or replace function public.prepare_square_card(p_hash text,p_challenge uuid) returns jsonb language plpgsql security definer set search_path='' as $$
declare ctx jsonb;b public.square_contracts;completed boolean;
begin
 ctx=public.payer_management_context(p_hash,p_challenge);
 select * into b from public.square_contracts where contract_id=(ctx->>'contract_id')::uuid;
 if b.subscription_id is null or b.customer_id is null or not exists(select 1 from public.square_connections where billing_entity_id=b.billing_entity_id and status='connected') then raise exception 'square_card_unavailable';end if;
 insert into private.square_card_changes(id,contract_id) values(p_challenge,b.contract_id) on conflict(id) do nothing;
 select completed_at is not null into completed from private.square_card_changes where id=p_challenge;
 return jsonb_build_object('operation',p_challenge,'location',b.square_location_id,'completed',completed);
end $$;
