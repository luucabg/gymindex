-- Recheck the original OAuth actor after the external token exchange.
alter function public.complete_square_oauth(uuid,text,text,jsonb,text,timestamptz) rename to complete_square_oauth_v4;
create function public.complete_square_oauth(p_state uuid,p_merchant text,p_country text,p_locations jsonb,p_tokens text,p_expires timestamptz) returns void language plpgsql security definer set search_path='' as $$
declare s private.square_oauth_states;org uuid;
begin
 select * into s from private.square_oauth_states where id=p_state for update;
 select organization_id into org from public.billing_entities where id=s.billing_entity_id;
 if not exists(select 1 from public.organization_memberships m join auth.users u on u.id=m.user_id join auth.sessions a on a.user_id=u.id
 where m.organization_id=org and m.user_id=s.user_id and m.status='active' and m.role in ('owner','admin') and a.id=s.session_id
 and (a.not_after is null or a.not_after>now()) and u.email_confirmed_at is not null and (u.banned_until is null or u.banned_until<now())) then raise exception 'invalid_oauth_actor';end if;
 perform public.complete_square_oauth_v4(p_state,p_merchant,p_country,p_locations,p_tokens,p_expires);
end $$;
revoke all on function public.complete_square_oauth_v4(uuid,text,text,jsonb,text,timestamptz) from public,anon,authenticated,service_role;
revoke all on function public.complete_square_oauth(uuid,text,text,jsonb,text,timestamptz) from public,anon,authenticated;
grant execute on function public.complete_square_oauth(uuid,text,text,jsonb,text,timestamptz) to service_role;

-- Keep fairness history after releasing a lease, including failed accounts.
alter table public.provider_events add column last_claimed_at timestamptz;
create index provider_events_fairness_idx on public.provider_events(provider,account_id,last_claimed_at desc);
create or replace function public.claim_provider_event_for(p_provider text) returns setof public.provider_events language plpgsql security definer set search_path='' as $$
begin
 if p_provider not in ('stripe','square') then raise exception 'invalid_provider';end if;
 perform pg_advisory_xact_lock(927032);
 update public.provider_events set status='failed',locked_at=null,failure_count=failure_count+1 where provider=p_provider and status='processing' and locked_at<now()-interval '5 minutes';
 return query update public.provider_events set status='processing',attempts=attempts+1,locked_at=now(),last_claimed_at=now()
 where id=(select e.id from public.provider_events e where e.provider=p_provider and e.failure_count<5 and e.available_at<=now() and e.status in ('pending','failed')
 and not exists(select 1 from public.provider_events busy where busy.id<>e.id and busy.provider=e.provider and busy.account_id=e.account_id and busy.status='processing' and busy.locked_at>=now()-interval '5 minutes')
 order by coalesce((select max(last_claimed_at) from public.provider_events past where past.provider=e.provider and past.account_id=e.account_id),'-infinity'::timestamptz),e.created_at for update skip locked limit 1) returning *;
end $$;
create or replace function public.checkpoint_provider_event(p_id uuid,p_attempt integer,p_invoices text[],p_yield boolean default false) returns void language plpgsql security definer set search_path='' as $$
begin
 if p_invoices is null or cardinality(p_invoices)>1200 or exists(select 1 from unnest(p_invoices) i where i is null or length(i)>192) then raise exception 'invalid_checkpoint';end if;
 update public.provider_events set checkpoint=jsonb_build_object('invoices',p_invoices),status=case when p_yield then 'pending' else status end,
 locked_at=case when p_yield then null else locked_at end,available_at=case when p_yield then now()+interval '5 seconds' else available_at end
 where id=p_id and status='processing' and attempts=p_attempt and locked_at>now()-interval '5 minutes';
 if not found then raise exception 'stale_job';end if;
end $$;
alter function public.finish_square_card(uuid,uuid,text,boolean) rename to finish_square_card_v4;
create function public.finish_square_card(p_id uuid,p_lease uuid,p_card text,p_complete boolean) returns void language plpgsql security definer set search_path='' as $$
begin
 perform 1 from private.square_card_changes where id=p_id for update;
 if exists(select 1 from private.square_card_changes where id=p_id and card_id is not null and card_id is distinct from p_card) then raise exception 'square_card_conflict';end if;
 perform public.finish_square_card_v4(p_id,p_lease,p_card,p_complete);
end $$;
revoke all on function public.finish_square_card_v4(uuid,uuid,text,boolean) from public,anon,authenticated,service_role;
revoke all on function public.finish_square_card(uuid,uuid,text,boolean) from public,anon,authenticated;
grant execute on function public.finish_square_card(uuid,uuid,text,boolean) to service_role;
alter function public.square_maintenance() rename to square_maintenance_v4;
create function public.square_maintenance() returns setof public.square_connections language plpgsql security definer set search_path='' as $$
begin
 update private.square_card_changes set encrypted_source=null where encrypted_source is not null and created_at<now()-interval '23 hours';
 return query select * from public.square_maintenance_v4();
end $$;
revoke all on function public.square_maintenance_v4() from public,anon,authenticated,service_role;
revoke all on function public.square_maintenance() from public,anon,authenticated;
grant execute on function public.square_maintenance() to service_role;
