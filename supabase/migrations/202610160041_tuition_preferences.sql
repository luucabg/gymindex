-- A preference applies only to new forms. Existing contracts keep their provider.
alter table public.billing_entities add column preferred_tuition_provider text
 check (preferred_tuition_provider in ('manual','stripe','square'));

create function public.set_tuition_preference(p_entity uuid,p_provider text) returns void
language plpgsql security definer set search_path='' as $$
declare entity public.billing_entities;
begin
 select * into entity from public.billing_entities where id=p_entity for update;
 perform private.assert_access(entity.organization_id,null,'settings');
 if p_provider is null or p_provider not in ('manual','stripe','square') then raise exception 'invalid_provider';end if;
 if p_provider='stripe' and not exists(select 1 from public.payment_connections
   where billing_entity_id=p_entity and charges_enabled and details_submitted and environment='sandbox') then
   raise exception 'stripe_not_connected';
 end if;
 if p_provider='square' and not exists(select 1 from public.square_connections c
   join public.square_location_assignments a on a.billing_entity_id=c.billing_entity_id
   join public.location_billing_entities l on l.location_id=a.location_id and l.billing_entity_id=c.billing_entity_id
   where c.billing_entity_id=p_entity and c.status='connected' and c.last_error is null) then
   raise exception 'square_not_connected';
 end if;
 if entity.preferred_tuition_provider is not distinct from p_provider then return;end if;
 update public.billing_entities set preferred_tuition_provider=p_provider where id=p_entity;
 perform private.audit(entity.organization_id,'tuition.preference.'||p_provider,p_entity::text);
end $$;

-- Finance staff need availability, never merchant IDs or credentials.
create function public.tuition_collection_options(p_location uuid) returns jsonb
language plpgsql stable security definer set search_path='' as $$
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
     and c.status='connected' and c.last_error is null));
end $$;
revoke all on function public.set_tuition_preference(uuid,text),public.tuition_collection_options(uuid) from public,anon,authenticated;
grant execute on function public.set_tuition_preference(uuid,text),public.tuition_collection_options(uuid) to authenticated;
