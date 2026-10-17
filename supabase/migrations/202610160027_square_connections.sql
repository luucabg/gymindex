-- Square is an independent sandbox connection. Existing Stripe assignments remain intact.
create table public.square_connections (
 billing_entity_id uuid primary key references public.billing_entities(id),
 organization_id uuid not null references public.organizations(id),
 merchant_id text not null unique check(length(merchant_id) between 1 and 64),
 environment text not null default 'sandbox' check(environment='sandbox'),
 country text not null check(country in ('ES','IE')),
 status text not null default 'connected' check(status in ('connected','reconnect_required','disconnected')),
 locations jsonb not null check(jsonb_typeof(locations)='array' and jsonb_array_length(locations)<=100),
 connected_at timestamptz not null default now(),refreshed_at timestamptz not null default now(),
 expires_at timestamptz not null,last_error text,
 unique(organization_id,billing_entity_id)
);
create table public.square_location_assignments (
 organization_id uuid not null,location_id uuid primary key,billing_entity_id uuid not null,
 square_location_id text not null,
 foreign key(organization_id,billing_entity_id) references public.square_connections(organization_id,billing_entity_id),
 foreign key(organization_id,location_id) references public.locations(organization_id,id),
 unique(billing_entity_id,square_location_id)
);
create table private.square_oauth_states (
 id uuid primary key default gen_random_uuid(),state_hash text unique not null check(state_hash ~ '^[a-f0-9]{64}$'),
 billing_entity_id uuid not null references public.billing_entities(id),user_id uuid not null references auth.users(id),
 session_id uuid not null,locale text not null check(locale in ('es','en','pt')),
 created_at timestamptz not null default now(),expires_at timestamptz not null default now()+interval '10 minutes',
 consumed_at timestamptz,completed_at timestamptz
);
create table private.square_credentials (
 billing_entity_id uuid primary key references public.square_connections(billing_entity_id),
 encrypted_tokens text not null check(encrypted_tokens like 'v1.%'),
 revision integer not null default 1,lease uuid,leased_until timestamptz
);
alter table public.square_connections enable row level security;
alter table public.square_location_assignments enable row level security;
alter table private.square_oauth_states enable row level security;
alter table private.square_credentials enable row level security;
revoke all on public.square_connections,public.square_location_assignments,private.square_credentials,private.square_oauth_states from public,anon,authenticated,service_role;
create policy square_connections_read on public.square_connections for select to authenticated using(private.can_access(organization_id,null,'settings'));
create policy square_locations_read on public.square_location_assignments for select to authenticated using(private.can_access(organization_id,location_id,'finance'));
grant select on public.square_connections,public.square_location_assignments to authenticated,service_role;

create function public.start_square_oauth(p_entity uuid,p_hash text,p_locale text) returns void language plpgsql security definer set search_path='' as $$
declare org uuid;
begin
 select organization_id into org from public.billing_entities where id=p_entity;perform private.assert_access(org,null,'settings');
 if not exists(select 1 from public.billing_entities where id=p_entity and country in ('ES','IE')) then raise exception 'square_country_not_supported';end if;
 if (select count(*) from private.square_oauth_states where user_id=auth.uid() and created_at>now()-interval '1 minute')>=5 then raise exception 'rate_limited';end if;
 insert into private.square_oauth_states(state_hash,billing_entity_id,user_id,session_id,locale)
 values(p_hash,p_entity,auth.uid(),(auth.jwt()->>'session_id')::uuid,p_locale);
end $$;
create function public.consume_square_oauth(p_hash text) returns jsonb language plpgsql security definer set search_path='' as $$
declare s private.square_oauth_states;e public.billing_entities;
begin
 select * into s from private.square_oauth_states where state_hash=p_hash and user_id=auth.uid() and session_id=(auth.jwt()->>'session_id')::uuid and consumed_at is null and expires_at>now() for update;
 if s.id is null then raise exception 'invalid_oauth_state';end if;
 select * into e from public.billing_entities where id=s.billing_entity_id;perform private.assert_access(e.organization_id,null,'settings');
 update private.square_oauth_states set consumed_at=now() where id=s.id;
 return jsonb_build_object('id',s.id,'entity',e.id,'country',e.country,'locale',s.locale,'slug',(select slug from public.organizations where id=e.organization_id));
end $$;
create function public.complete_square_oauth(p_state uuid,p_merchant text,p_country text,p_locations jsonb,p_tokens text,p_expires timestamptz) returns void language plpgsql security definer set search_path='' as $$
declare s private.square_oauth_states;e public.billing_entities;
begin
 select * into s from private.square_oauth_states where id=p_state and consumed_at is not null and completed_at is null and expires_at>now() for update;
 if s.id is null then raise exception 'invalid_oauth_state';end if;
 select * into e from public.billing_entities where id=s.billing_entity_id;
 if e.country<>p_country or p_expires<=now() or p_tokens not like 'v1.%' then raise exception 'square_connection_mismatch';end if;
 if exists(select 1 from public.square_connections where billing_entity_id=e.id and merchant_id<>p_merchant) then raise exception 'square_merchant_change_requires_review';end if;
 insert into public.square_connections(billing_entity_id,organization_id,merchant_id,country,locations,expires_at)
 values(e.id,e.organization_id,p_merchant,p_country,p_locations,p_expires)
 on conflict(billing_entity_id) do update set status='connected',locations=excluded.locations,expires_at=excluded.expires_at,refreshed_at=now(),last_error=null;
 insert into private.square_credentials(billing_entity_id,encrypted_tokens) values(e.id,p_tokens)
 on conflict(billing_entity_id) do update set encrypted_tokens=excluded.encrypted_tokens,revision=private.square_credentials.revision+1,lease=null,leased_until=null;
 update private.square_oauth_states set completed_at=now() where id=s.id;
 perform private.audit(e.organization_id,'square.connected',e.id::text);
end $$;
create function public.assign_square_location(p_location uuid,p_square_location text) returns void language plpgsql security definer set search_path='' as $$
declare loc public.locations;conn public.square_connections;
begin
 select * into loc from public.locations where id=p_location;perform private.assert_access(loc.organization_id,null,'settings');
 select c.* into conn from public.square_connections c join public.location_billing_entities l on l.billing_entity_id=c.billing_entity_id where l.location_id=loc.id and l.organization_id=loc.organization_id;
 if conn.status is distinct from 'connected' or not exists(select 1 from jsonb_array_elements(conn.locations) l where l->>'id'=p_square_location and l->>'currency'='EUR' and l->>'status'='ACTIVE') then raise exception 'square_location_mismatch';end if;
 if exists(select 1 from public.square_location_assignments a join public.student_contracts c on c.location_id=a.location_id where a.location_id=p_location and a.square_location_id<>p_square_location and c.provider='square') then raise exception 'square_location_in_use';end if;
 insert into public.square_location_assignments(organization_id,location_id,billing_entity_id,square_location_id)
 values(loc.organization_id,loc.id,conn.billing_entity_id,p_square_location)
 on conflict(location_id) do update set billing_entity_id=excluded.billing_entity_id,square_location_id=excluded.square_location_id;
 perform private.audit(loc.organization_id,'square.location_assigned',loc.id::text);
end $$;
-- Credentials are returned only to the server, never through a user/client query.
create function public.square_connection_context(p_entity uuid) returns jsonb language sql stable security definer set search_path='' as $$
 select jsonb_build_object('entity',c.billing_entity_id,'merchant',c.merchant_id,'country',c.country,'status',c.status,'expires_at',c.expires_at,'refreshed_at',c.refreshed_at,'encrypted_tokens',v.encrypted_tokens,'revision',v.revision)
 from public.square_connections c join private.square_credentials v using(billing_entity_id) where c.billing_entity_id=p_entity
$$;
create function public.claim_square_refresh(p_entity uuid,p_revision integer) returns uuid language plpgsql security definer set search_path='' as $$
declare result uuid;
begin
 update private.square_credentials set lease=gen_random_uuid(),leased_until=now()+interval '1 minute'
 where billing_entity_id=p_entity and revision=p_revision and (leased_until is null or leased_until<now()) returning lease into result;
 return result;
end $$;
create function public.finish_square_refresh(p_entity uuid,p_lease uuid,p_tokens text,p_expires timestamptz,p_error text default null) returns void language plpgsql security definer set search_path='' as $$
begin
 if p_error is not null and p_error not in ('square_connection_revoked','square_unavailable','square_oauth_failed','square_scope_mismatch') then raise exception 'invalid_error';end if;
 if p_error is null and (p_tokens is null or p_tokens not like 'v1.%' or p_expires is null or p_expires<=now()) then raise exception 'invalid_tokens';end if;
 update private.square_credentials set encrypted_tokens=case when p_error is null then p_tokens else encrypted_tokens end,
 revision=revision+1,lease=null,leased_until=null where billing_entity_id=p_entity and lease=p_lease and leased_until>now();
 if not found then raise exception 'stale_refresh';end if;
 update public.square_connections set expires_at=case when p_error is null then p_expires else expires_at end,
 refreshed_at=case when p_error is null then now() else refreshed_at end,last_error=p_error,
 status=case when p_error='square_connection_revoked' then 'reconnect_required' else status end where billing_entity_id=p_entity;
end $$;
create function public.request_square_disconnect(p_entity uuid) returns text language plpgsql security definer set search_path='' as $$
declare c public.square_connections;
begin
 select * into c from public.square_connections where billing_entity_id=p_entity;perform private.assert_access(c.organization_id,null,'settings');
 update public.square_connections set status='disconnected' where billing_entity_id=p_entity;
 perform private.audit(c.organization_id,'square.disconnect_requested',p_entity::text);
 return c.merchant_id;
end $$;
create function public.finish_square_disconnect(p_entity uuid) returns void language plpgsql security definer set search_path='' as $$
begin
 delete from private.square_credentials where billing_entity_id=p_entity and exists(select 1 from public.square_connections where billing_entity_id=p_entity and status='disconnected');
end $$;

revoke all on function public.start_square_oauth(uuid,text,text),public.consume_square_oauth(text),public.assign_square_location(uuid,text),public.request_square_disconnect(uuid) from public,anon;
grant execute on function public.start_square_oauth(uuid,text,text),public.consume_square_oauth(text),public.assign_square_location(uuid,text),public.request_square_disconnect(uuid) to authenticated;
revoke all on function public.complete_square_oauth(uuid,text,text,jsonb,text,timestamptz),public.square_connection_context(uuid),public.claim_square_refresh(uuid,integer),public.finish_square_refresh(uuid,uuid,text,timestamptz,text),public.finish_square_disconnect(uuid) from public,anon,authenticated;
grant execute on function public.complete_square_oauth(uuid,text,text,jsonb,text,timestamptz),public.square_connection_context(uuid),public.claim_square_refresh(uuid,integer),public.finish_square_refresh(uuid,uuid,text,timestamptz,text),public.finish_square_disconnect(uuid) to service_role;
