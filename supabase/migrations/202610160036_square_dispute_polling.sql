-- Account-wide recovery for missed dispute notifications, with bounded pages.
alter function public.prepare_billing_cycle(uuid) rename to prepare_billing_cycle_v4;
create function public.prepare_billing_cycle(p_lease uuid) returns integer language plpgsql security definer set search_path='' as $$
declare n integer;
begin
 n=public.prepare_billing_cycle_v4(p_lease);
 insert into public.provider_events(provider,environment,account_id,event_id,event_type,object_id)
 select 'square','sandbox',c.merchant_id,'disputes:'||floor(extract(epoch from now())/21600)::text,'gymindex.square.disputes',c.merchant_id
 from public.square_connections c where c.status='connected'
 and not exists(select 1 from public.provider_events e where e.provider='square' and e.account_id=c.merchant_id and e.event_type='gymindex.square.disputes' and e.status in ('pending','processing'))
 on conflict do nothing;
 return n;
end $$;
create function public.checkpoint_square_disputes(p_event uuid,p_attempt integer,p_cursor text) returns void language plpgsql security definer set search_path='' as $$
declare e public.provider_events;
begin
 select * into e from public.provider_events where id=p_event;
 perform private.assert_square_claim(p_event,p_attempt,e.account_id);
 if e.event_type<>'gymindex.square.disputes' or p_cursor is null or length(p_cursor) not between 1 and 4000 then raise exception 'invalid_checkpoint';end if;
 update public.provider_events set checkpoint=jsonb_build_object('cursor',p_cursor),status='pending',locked_at=null,available_at=now()+interval '5 seconds' where id=p_event;
end $$;
revoke all on function public.prepare_billing_cycle_v4(uuid) from public,anon,authenticated,service_role;
revoke all on function public.prepare_billing_cycle(uuid),public.checkpoint_square_disputes(uuid,integer,text) from public,anon,authenticated;
grant execute on function public.prepare_billing_cycle(uuid),public.checkpoint_square_disputes(uuid,integer,text) to service_role;
