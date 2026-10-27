-- A definitively rejected card can be verified again without changing the active card.
alter table private.square_card_changes add column generation integer not null default 0 check(generation>=0);

create or replace function public.claim_square_card(p_hash text,p_challenge uuid,p_source text) returns jsonb
language plpgsql security definer set search_path='' as $$
declare r private.square_card_changes;b public.square_contracts;
begin
 perform public.prepare_square_card(p_hash,p_challenge);
 select * into r from private.square_card_changes where id=p_challenge for update;
 if r.completed_at is not null then return jsonb_build_object('completed',true);end if;
 if r.leased_until>now() or r.created_at<now()-interval '23 hours' or p_source is null or p_source not like 'v1.%' then raise exception 'confirmation_pending';end if;
 update private.square_card_changes set encrypted_source=coalesce(encrypted_source,p_source),lease=gen_random_uuid(),leased_until=now()+interval '1 minute' where id=r.id returning * into r;
 select * into b from public.square_contracts where contract_id=r.contract_id;
 return jsonb_build_object('operation',r.id,'card_operation',case when r.generation=0 then r.id::text else r.id::text||':'||r.generation::text end,
  'lease',r.lease,'source',r.encrypted_source,'card',r.card_id,'entity',b.billing_entity_id,'location',b.square_location_id,'customer',b.customer_id,'subscription',b.subscription_id);
end $$;

create function public.reject_square_card(p_id uuid,p_lease uuid) returns void
language plpgsql security definer set search_path='' as $$
declare r private.square_card_changes;
begin
 select * into r from private.square_card_changes where id=p_id and lease=p_lease and leased_until>now() for update;
 if r.id is null or r.completed_at is not null then raise exception 'stale_card_change';end if;
 if r.card_id is not null then raise exception 'card_change_requires_reconciliation';end if;
 update private.square_card_changes set generation=generation+1,encrypted_source=null,lease=null,leased_until=null where id=r.id;
 perform private.audit((select organization_id from public.square_contracts where contract_id=r.contract_id),'square.card_rejected',r.contract_id::text);
end $$;
revoke all on function public.claim_square_card(text,uuid,text),public.reject_square_card(uuid,uuid) from public,anon,authenticated;
grant execute on function public.claim_square_card(text,uuid,text),public.reject_square_card(uuid,uuid) to service_role;
