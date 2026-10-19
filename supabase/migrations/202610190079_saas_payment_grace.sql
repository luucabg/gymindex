-- New failed-renewal episodes receive 72 hours. Existing past-due accounts are
-- not reactivated or assigned a retroactive deadline by this migration.
alter table public.saas_accounts
 add column payment_grace_ends_at timestamptz,
 add column payment_grace_reminded_at timestamptz,
 add column payment_grace_closed_notice_at timestamptz;

create function private.set_saas_payment_grace() returns trigger
language plpgsql security definer set search_path='' as $$
begin
 if new.status='past_due' and old.status<>'past_due' and new.stripe_subscription_id is not null then
  new.payment_grace_ends_at=now()+interval '72 hours';
  new.payment_grace_reminded_at=null;
  new.payment_grace_closed_notice_at=null;
 elsif new.status<>'past_due' then
  new.payment_grace_ends_at=null;
  new.payment_grace_reminded_at=null;
  new.payment_grace_closed_notice_at=null;
 end if;
 return new;
end $$;
revoke all on function private.set_saas_payment_grace() from public,anon,authenticated,service_role;
create trigger set_saas_payment_grace before update on public.saas_accounts for each row execute function private.set_saas_payment_grace();

create or replace function private.assert_access(org uuid,loc uuid,capability text,require_write boolean default true)
returns void language plpgsql security definer set search_path='' as $$
begin
 if not private.can_access(org,loc,capability) then raise exception 'access_denied' using errcode='42501';end if;
 if require_write and not exists(select 1 from public.saas_accounts where organization_id=org and
  ((status='trialing' and trial_ends_at>now()) or (status='active' and current_period_end>now()) or
   (status='pilot' and pilot_ends_at>now()) or (status='past_due' and payment_grace_ends_at>now())))
 then raise exception 'trial_expired' using errcode='P0001';end if;
end $$;

create or replace function private.refresh_class_schedules() returns integer
language plpgsql security definer set search_path='' as $$
declare item record; total integer=0;
begin
 for item in select s.id from public.class_schedules s join public.locations l on l.id=s.location_id
  join public.saas_accounts a on a.organization_id=s.organization_id where s.active and l.active
  and (s.generated_through is null or s.generated_through<(now() at time zone l.timezone)::date+35)
  and ((a.status='trialing' and a.trial_ends_at>now()) or (a.status='active' and a.current_period_end>now()) or
   (a.status='pilot' and a.pilot_ends_at>now()) or (a.status='past_due' and a.payment_grace_ends_at>now()))
  order by s.generated_through nulls first,s.id limit 500
 loop perform private.materialize_schedule(item.id);total=total+1;end loop;
 return total;
end $$;

create or replace function private.queue_saas_notice() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if new.stripe_subscription_id is null or new.stripe_account_id is null or
  (old.stripe_subscription_id is not distinct from new.stripe_subscription_id and old.status=new.status and old.cancel_at_period_end=new.cancel_at_period_end) then return new;end if;
 insert into public.email_outbox(organization_id,recipient,template,payload,dedupe_key)
 select new.organization_id,u.email,'saas_notice',jsonb_build_object('locale',o.locale,'academy',o.name,'slug',o.slug,'timezone',o.timezone,'state',new.status,'cancel',new.cancel_at_period_end,'period_end',new.current_period_end,'subscription',new.stripe_subscription_id,'grace_ends_at',new.payment_grace_ends_at,'grace_stage','started'),
 'saas:'||new.organization_id||':'||u.id||':'||new.stripe_subscription_id||':'||new.status||':'||new.cancel_at_period_end||':'||extract(epoch from new.updated_at)
 from public.organization_memberships m join auth.users u on u.id=m.user_id join public.organizations o on o.id=m.organization_id
 where m.organization_id=new.organization_id and m.role='owner' and m.status='active' and u.email_confirmed_at is not null and (u.banned_until is null or u.banned_until<now())
 on conflict(dedupe_key) do nothing;
 return new;
end $$;

-- Bounded, oldest deadline first, persistent stage marks and row locks let
-- retries and subsequent cycles advance without duplicating owner notices.
create function public.advance_saas_payment_grace() returns integer
language plpgsql security definer set search_path='' as $$
declare a public.saas_accounts; stage text; total integer=0;
begin
 for a in select * from public.saas_accounts where status='past_due' and payment_grace_ends_at is not null and
  ((payment_grace_ends_at<=now() and payment_grace_closed_notice_at is null) or
   (payment_grace_ends_at>now() and payment_grace_ends_at<=now()+interval '24 hours' and payment_grace_reminded_at is null))
  order by payment_grace_ends_at,organization_id limit 100 for update skip locked
 loop
  stage=case when a.payment_grace_ends_at<=now() then 'expired' else 'ending' end;
  insert into public.email_outbox(organization_id,recipient,template,payload,dedupe_key)
  select a.organization_id,u.email,'saas_notice',jsonb_build_object('locale',o.locale,'academy',o.name,'slug',o.slug,'timezone',o.timezone,'state',a.status,'cancel',a.cancel_at_period_end,'period_end',a.current_period_end,'subscription',a.stripe_subscription_id,'grace_ends_at',a.payment_grace_ends_at,'grace_stage',stage),
   'saas-grace:'||a.organization_id||':'||u.id||':'||extract(epoch from a.payment_grace_ends_at)||':'||stage
  from public.organization_memberships m join auth.users u on u.id=m.user_id join public.organizations o on o.id=m.organization_id
  where m.organization_id=a.organization_id and m.role='owner' and m.status='active' and u.email_confirmed_at is not null and (u.banned_until is null or u.banned_until<now())
  on conflict(dedupe_key) do nothing;
  update public.saas_accounts set
   payment_grace_reminded_at=case when stage='ending' then now() else payment_grace_reminded_at end,
   payment_grace_closed_notice_at=case when stage='expired' then now() else payment_grace_closed_notice_at end
   where organization_id=a.organization_id;
  total=total+1;
 end loop;
 return total;
end $$;
revoke all on function public.advance_saas_payment_grace() from public,anon,authenticated;
grant execute on function public.advance_saas_payment_grace() to service_role;

alter function public.email_job_context(uuid,integer) rename to email_job_context_before_grace;
alter function public.email_job_context_before_grace(uuid,integer) set schema private;
revoke all on function private.email_job_context_before_grace(uuid,integer) from public,anon,authenticated,service_role;
create function public.email_job_context(p_id uuid,p_attempt integer) returns table(valid boolean,locale text)
language plpgsql stable security definer set search_path='' as $$
declare e public.email_outbox; a public.saas_accounts; inherited record;
begin
 select * into inherited from private.email_job_context_before_grace(p_id,p_attempt);
 if not found then return;end if;
 select * into e from public.email_outbox where id=p_id;
 if e.template='saas_notice' and e.payload->>'state'='past_due' and e.payload->>'grace_ends_at' is not null then
  select * into a from public.saas_accounts where organization_id=e.organization_id;
  return query select inherited.valid and a.payment_grace_ends_at=(e.payload->>'grace_ends_at')::timestamptz and
   case when e.payload->>'grace_stage'='expired' then a.payment_grace_ends_at<=now() else a.payment_grace_ends_at>now() end,inherited.locale;
 else return query select inherited.valid,inherited.locale;
 end if;
end $$;
revoke all on function public.email_job_context(uuid,integer) from public,anon,authenticated;
grant execute on function public.email_job_context(uuid,integer) to service_role;
