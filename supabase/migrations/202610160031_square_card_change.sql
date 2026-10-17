create table private.square_card_changes (
 id uuid primary key references public.payer_identity_codes(id),contract_id uuid not null references public.square_contracts(contract_id),
 encrypted_source text,card_id text,lease uuid,leased_until timestamptz,completed_at timestamptz,created_at timestamptz not null default now()
);
alter table private.square_card_changes enable row level security;
revoke all on private.square_card_changes from public,anon,authenticated,service_role;
create function public.prepare_square_card(p_hash text,p_challenge uuid) returns jsonb language plpgsql security definer set search_path='' as $$
declare ctx jsonb;b public.square_contracts;
begin
 ctx=public.payer_management_context(p_hash,p_challenge);
 select * into b from public.square_contracts where contract_id=(ctx->>'contract_id')::uuid;
 if b.subscription_id is null or b.customer_id is null or not exists(select 1 from public.square_connections where billing_entity_id=b.billing_entity_id and status='connected') then raise exception 'square_card_unavailable';end if;
 insert into private.square_card_changes(id,contract_id) values(p_challenge,b.contract_id) on conflict(id) do nothing;
 return jsonb_build_object('operation',p_challenge,'location',b.square_location_id);
end $$;
create function public.claim_square_card(p_hash text,p_challenge uuid,p_source text) returns jsonb language plpgsql security definer set search_path='' as $$
declare r private.square_card_changes;b public.square_contracts;
begin
 perform public.prepare_square_card(p_hash,p_challenge);
 select * into r from private.square_card_changes where id=p_challenge for update;
 if r.completed_at is not null then return jsonb_build_object('completed',true);end if;
 if r.leased_until>now() or r.created_at<now()-interval '23 hours' or p_source not like 'v1.%' then raise exception 'confirmation_pending';end if;
 update private.square_card_changes set encrypted_source=coalesce(encrypted_source,p_source),lease=gen_random_uuid(),leased_until=now()+interval '1 minute' where id=r.id returning * into r;
 select * into b from public.square_contracts where contract_id=r.contract_id;
 return jsonb_build_object('operation',r.id,'lease',r.lease,'source',r.encrypted_source,'card',r.card_id,'entity',b.billing_entity_id,'location',b.square_location_id,'customer',b.customer_id,'subscription',b.subscription_id);
end $$;
create function public.finish_square_card(p_id uuid,p_lease uuid,p_card text,p_complete boolean) returns void language plpgsql security definer set search_path='' as $$
declare r private.square_card_changes;
begin
 select * into r from private.square_card_changes where id=p_id and lease=p_lease and leased_until>now() for update;
 if r.id is null then raise exception 'stale_card_change';end if;
 if p_card is not null and p_card not like 'ccof:%' then raise exception 'invalid_square_card';end if;
 if p_complete and p_card is null then raise exception 'invalid_square_card';end if;
 update private.square_card_changes set card_id=coalesce(card_id,p_card),lease=case when p_complete then null else lease end,
 completed_at=case when p_complete then now() else null end,encrypted_source=case when p_complete then null else encrypted_source end where id=r.id;
 if p_complete then
  update public.square_contracts set card_id=p_card where contract_id=r.contract_id;
  perform private.audit((select organization_id from public.square_contracts where contract_id=r.contract_id),'square.card_updated',r.contract_id::text);
 end if;
end $$;
revoke all on function public.prepare_square_card(text,uuid),public.claim_square_card(text,uuid,text),public.finish_square_card(uuid,uuid,text,boolean) from public,anon,authenticated;
grant execute on function public.prepare_square_card(text,uuid),public.claim_square_card(text,uuid,text),public.finish_square_card(uuid,uuid,text,boolean) to service_role;
