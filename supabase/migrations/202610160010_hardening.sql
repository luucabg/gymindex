-- Paid location limits are enforced independently of UI controls.
create or replace function public.save_location(p_org uuid,p_id uuid,p_name text,p_timezone text) returns uuid
language plpgsql security definer set search_path = '' as $$
begin
 perform private.assert_access(p_org,null,'settings');
 if not exists(select 1 from pg_timezone_names where name=p_timezone) then raise exception 'invalid_timezone';end if;
 perform pg_advisory_xact_lock(hashtextextended(p_org::text,10));
 if exists(select 1 from public.locations where id=p_id and organization_id<>p_org) then raise exception 'access_denied';end if;
 if not exists(select 1 from public.locations where id=p_id) and
  (select count(*) from public.locations where organization_id=p_org and active)>=(select seat_limit from public.saas_accounts where organization_id=p_org) then raise exception 'location_limit';end if;
 insert into public.locations(id,organization_id,name,timezone) values(p_id,p_org,trim(p_name),p_timezone)
 on conflict(id) do update set name=excluded.name,timezone=excluded.timezone;
 perform private.audit(p_org,'location.saved',p_id::text);return p_id;
end $$;
create function public.email_job_context(p_id uuid,p_attempt integer) returns table(valid boolean,locale text)
language sql stable security definer set search_path = '' as $$
 select i.status='pending' and i.expires_at>now() and e.created_at>now()-interval '22 hours'
 and (private.actor_can_access(i.invited_by,i.organization_id,null,'settings')
  or (i.role='owner' and exists(select 1 from public.platform_roles pr join auth.users u on u.id=pr.user_id where pr.user_id=i.invited_by and u.email_confirmed_at is not null and (u.banned_until is null or u.banned_until<now())))),o.locale
 from public.email_outbox e join public.organization_invitations i on i.id=(e.payload->>'invitation_id')::uuid
 join public.organizations o on o.id=i.organization_id
 where e.id=p_id and e.status='processing' and e.attempts=p_attempt;
$$;
revoke all on function public.email_job_context(uuid,integer) from public,anon,authenticated;
grant execute on function public.email_job_context(uuid,integer) to service_role;

create function private.assert_event_claim(p_id uuid,p_attempt integer,p_account text) returns void
language plpgsql security definer set search_path = '' as $$
begin
 perform 1 from public.provider_events where id=p_id and account_id=p_account and status='processing' and attempts=p_attempt and locked_at>now()-interval '5 minutes' for update;
 if not found then raise exception 'stale_job';end if;
end $$;
revoke all on function private.assert_event_claim(uuid,integer,text) from public,anon,authenticated;

-- Remove mutation grants broader than the workers need.
revoke insert,update on public.payment_connections,public.student_contracts,public.provider_events,public.saas_accounts from service_role;
grant select on public.organizations to service_role;
