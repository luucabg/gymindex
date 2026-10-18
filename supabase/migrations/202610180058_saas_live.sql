-- SaaS only. Existing Stripe tuition and Square remain Sandbox.
alter table public.provider_events drop constraint provider_events_environment_check;
alter table public.provider_events add constraint provider_events_environment_check check(environment='sandbox' or environment='live' and provider='stripe' and account_id='acct_1URcU0L1q22tuLIq');
create table private.saas_provider_policy (
 id boolean primary key default true check(id),
 environment text not null check(environment in ('sandbox','live')),
 account_id text,
 checkout_enabled boolean not null default false
);
insert into private.saas_provider_policy values(true,'sandbox',null,true);
alter table public.saas_accounts add column stripe_environment text not null default 'sandbox' check(stripe_environment in ('sandbox','live'));
alter table public.saas_accounts add column stripe_account_id text;
alter table public.saas_accounts add column stripe_synced_at timestamptz;
alter table public.saas_accounts add column cancel_at_period_end boolean not null default false;

create function public.configure_saas_provider(p_environment text,p_account text,p_checkout boolean) returns void
language plpgsql security definer set search_path='' as $$
begin
 if p_environment not in ('sandbox','live') or p_account is null or p_account !~ '^acct_[A-Za-z0-9]+$' or p_checkout is null then raise exception 'invalid_provider';end if;
 if (p_environment='live')<>(p_account='acct_1URcU0L1q22tuLIq') then raise exception 'invalid_provider';end if;
 perform pg_advisory_xact_lock(58001);
 if exists(select 1 from public.saas_accounts where stripe_customer_id is not null and
  (stripe_environment<>p_environment or stripe_account_id is not null and stripe_account_id<>p_account)) then raise exception 'provider_migration_forbidden';end if;
 update private.saas_provider_policy set environment=p_environment,account_id=p_account,checkout_enabled=p_checkout where id;
end $$;

create function private.snapshot_saas_provider() returns trigger language plpgsql security definer set search_path='' as $$
declare policy private.saas_provider_policy;
begin
 if new.kind<>'saas_checkout' then return new;end if;
 select * into policy from private.saas_provider_policy where id;
 if not policy.checkout_enabled then raise exception 'checkout_disabled';end if;
 -- Unconfigured local fixtures keep the original Checkout contract. Configured
 -- installations freeze parameters before making the first Stripe request.
 if policy.account_id is not null then
  new.request=new.request||jsonb_build_object('environment',policy.environment,'account_id',policy.account_id,'checkout_version',2);
 end if;
 return new;
end $$;
create trigger snapshot_saas_provider before insert on public.billing_operations for each row execute function private.snapshot_saas_provider();

create function public.bind_saas_identity(p_org uuid,p_customer text,p_account text,p_environment text) returns void
language plpgsql security definer set search_path='' as $$
declare policy private.saas_provider_policy;
begin
 select * into policy from private.saas_provider_policy where id;
 if p_environment is distinct from policy.environment or p_account is null or p_account !~ '^acct_[A-Za-z0-9]+$' or p_customer is null or p_customer !~ '^cus_[A-Za-z0-9]+$'
  or policy.account_id is not null and policy.account_id<>p_account then raise exception 'provider_identity_mismatch';end if;
 update public.saas_accounts set stripe_customer_id=p_customer,stripe_account_id=p_account,stripe_environment=p_environment
 where organization_id=p_org and (stripe_customer_id is null or stripe_customer_id=p_customer and stripe_environment=p_environment and (stripe_account_id is null or stripe_account_id=p_account));
 if not found then raise exception 'customer_assignment_conflict';end if;
end $$;

-- Preserve the legacy Sandbox RPC, but prevent it from assigning a live account.
create or replace function public.bind_saas_customer(p_org uuid,p_customer text) returns void language plpgsql security definer set search_path='' as $$
begin
 if exists(select 1 from private.saas_provider_policy where environment<>'sandbox') then raise exception 'provider_identity_required';end if;
 update public.saas_accounts set stripe_customer_id=p_customer where organization_id=p_org and stripe_environment='sandbox' and (stripe_customer_id is null or stripe_customer_id=p_customer);
 if not found then raise exception 'customer_assignment_conflict';end if;
end $$;

create function public.ingest_saas_stripe_event(p_account text,p_environment text,p_event text,p_type text,p_object text) returns uuid
language plpgsql security definer set search_path='' as $$
declare policy private.saas_provider_policy; result uuid;
begin
 select * into policy from private.saas_provider_policy where id;
 if p_account is null or p_account is distinct from policy.account_id or p_environment is distinct from policy.environment then raise exception 'unknown_account';end if;
 if p_event is null or length(p_event)>200 or p_object is null or length(p_object)>200 then raise exception 'invalid_event';end if;
 if p_type not in ('customer.subscription.created','customer.subscription.updated','customer.subscription.deleted','invoice.paid','invoice.payment_failed','invoice.finalized','invoice.payment_action_required','refund.created','refund.updated','charge.dispute.created','charge.dispute.updated','charge.dispute.closed','checkout.session.completed','checkout.session.expired') then raise exception 'unsupported_event';end if;
 insert into public.provider_events(provider,environment,account_id,event_id,event_type,object_id) values('stripe',p_environment,p_account,p_event,p_type,p_object)
 on conflict(provider,environment,account_id,event_id) do nothing returning id into result;
 if result is null then select id into result from public.provider_events where provider='stripe' and environment=p_environment and account_id=p_account and event_id=p_event and event_type=p_type and object_id=p_object;if result is null then raise exception 'event_conflict';end if;end if;
 return result;
end $$;

alter function public.apply_subscription(uuid,text,text,text,text,text,timestamptz,integer,uuid,integer) rename to apply_subscription_v5;
alter function public.apply_subscription_v5(uuid,text,text,text,text,text,timestamptz,integer,uuid,integer) set schema private;
revoke all on function private.apply_subscription_v5(uuid,text,text,text,text,text,timestamptz,integer,uuid,integer) from public,anon,authenticated,service_role;
create function public.apply_subscription(p_operation uuid,p_account text,p_platform text,p_subscription text,p_customer text,p_status text,p_period_end timestamptz,p_seats integer default 1,p_event uuid default null,p_attempt integer default null) returns void
language plpgsql security definer set search_path='' as $$
declare op public.billing_operations; account public.saas_accounts; job public.provider_events;
begin
 perform private.assert_event_claim(p_event,p_attempt,p_account);
 select * into op from public.billing_operations where id=p_operation;
 select * into job from public.provider_events where id=p_event;
 if job.provider<>'stripe' then raise exception 'provider_identity_mismatch';end if;
 if p_account=p_platform then
  select * into account from public.saas_accounts where organization_id=op.organization_id;
  if op.kind<>'saas_checkout' or job.environment is distinct from account.stripe_environment
   or account.stripe_account_id is not null and account.stripe_account_id<>p_account
   or job.environment='live' and (account.stripe_account_id is null or op.request->>'environment' is distinct from 'live' or op.request->>'account_id' is distinct from p_account)
   then raise exception 'provider_identity_mismatch';end if;
 elsif job.environment<>'sandbox' then raise exception 'live_tuition_forbidden';end if;
 perform private.apply_subscription_v5(p_operation,p_account,p_platform,p_subscription,p_customer,p_status,p_period_end,p_seats,p_event,p_attempt);
 if p_account=p_platform then update public.saas_accounts set stripe_synced_at=now() where organization_id=op.organization_id;end if;
end $$;

create function public.apply_saas_cancellation(p_event uuid,p_attempt integer,p_subscription text,p_cancel boolean) returns void
language plpgsql security definer set search_path='' as $$
declare job public.provider_events;
begin
 select * into job from public.provider_events where id=p_event;
 perform private.assert_event_claim(p_event,p_attempt,job.account_id);
 update public.saas_accounts set cancel_at_period_end=p_cancel,updated_at=now() where stripe_subscription_id=p_subscription and stripe_account_id=job.account_id and stripe_environment=job.environment and job.provider='stripe';
 if not found then raise exception 'subscription_assignment_conflict';end if;
end $$;

create function public.prepare_saas_reconciliation() returns integer language plpgsql security definer set search_path='' as $$
declare account public.saas_accounts; operation public.billing_operations; n integer=0;
begin
 for account in select * from public.saas_accounts where stripe_subscription_id is not null and stripe_account_id is not null
  and status<>'cancelled' and (stripe_synced_at is null or stripe_synced_at<now()-interval '6 hours') order by stripe_synced_at nulls first limit 25
 loop
  perform public.ingest_saas_stripe_event(account.stripe_account_id,account.stripe_environment,'reconcile:saas:'||account.organization_id::text||':'||to_char(now() at time zone 'UTC','YYYYMMDDHH24'),'customer.subscription.updated',account.stripe_subscription_id);
  n=n+1;
 end loop;
 -- Recover a paid Checkout even when its first webhook was not delivered.
 for operation in select b.* from public.billing_operations b join public.saas_accounts a using(organization_id)
  where b.kind='saas_checkout' and b.external_id is not null and b.retired_at is null
   and b.request->>'checkout_version'='2' and a.stripe_subscription_id is null
   and b.created_at>now()-interval '7 days'
  order by (select max(e.created_at) from public.provider_events e where e.object_id=b.external_id) nulls first,b.created_at limit 25
 loop
  perform public.ingest_saas_stripe_event(operation.request->>'account_id',operation.request->>'environment','reconcile:checkout:'||operation.id::text||':'||to_char(now() at time zone 'UTC','YYYYMMDDHH24'),'checkout.session.completed',operation.external_id);
  n=n+1;
 end loop;
 return n;
end $$;

revoke all on function public.configure_saas_provider(text,text,boolean),public.bind_saas_identity(uuid,text,text,text),public.ingest_saas_stripe_event(text,text,text,text,text),public.apply_subscription(uuid,text,text,text,text,text,timestamptz,integer,uuid,integer),public.apply_saas_cancellation(uuid,integer,text,boolean),public.prepare_saas_reconciliation() from public,anon,authenticated;
grant execute on function public.configure_saas_provider(text,text,boolean),public.bind_saas_identity(uuid,text,text,text),public.ingest_saas_stripe_event(text,text,text,text,text),public.apply_subscription(uuid,text,text,text,text,text,timestamptz,integer,uuid,integer),public.apply_saas_cancellation(uuid,integer,text,boolean),public.prepare_saas_reconciliation() to service_role;

alter table public.email_outbox drop constraint email_outbox_template_check;
alter table public.email_outbox add constraint email_outbox_template_check check(template in ('invitation','receipt','payer_code','cancellation_receipt','billing_digest','trial_notice','saas_notice'));
create function private.queue_saas_notice() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if new.stripe_subscription_id is null or new.stripe_account_id is null or
  (old.stripe_subscription_id is not distinct from new.stripe_subscription_id and old.status=new.status and old.cancel_at_period_end=new.cancel_at_period_end) then return new;end if;
 insert into public.email_outbox(organization_id,recipient,template,payload,dedupe_key)
 select new.organization_id,u.email,'saas_notice',jsonb_build_object('locale',o.locale,'academy',o.name,'slug',o.slug,'timezone',o.timezone,'state',new.status,'cancel',new.cancel_at_period_end,'period_end',new.current_period_end,'subscription',new.stripe_subscription_id),
 'saas:'||new.organization_id||':'||u.id||':'||new.stripe_subscription_id||':'||new.status||':'||new.cancel_at_period_end||':'||extract(epoch from new.updated_at)
 from public.organization_memberships m join auth.users u on u.id=m.user_id join public.organizations o on o.id=m.organization_id
 where m.organization_id=new.organization_id and m.role='owner' and m.status='active' and u.email_confirmed_at is not null and (u.banned_until is null or u.banned_until<now())
 on conflict(dedupe_key) do nothing;
 return new;
end $$;
create trigger queue_saas_notice after update on public.saas_accounts for each row execute function private.queue_saas_notice();
alter function public.email_job_context(uuid,integer) rename to email_job_context_before_saas;
alter function public.email_job_context_before_saas(uuid,integer) set schema private;
revoke all on function private.email_job_context_before_saas(uuid,integer) from public,anon,authenticated,service_role;
create function public.email_job_context(p_id uuid,p_attempt integer) returns table(valid boolean,locale text)
language plpgsql stable security definer set search_path='' as $$
declare e public.email_outbox;
begin
 select * into e from public.email_outbox where id=p_id and status='processing' and attempts=p_attempt and locked_at>now()-interval '5 minutes';
 if e.id is null then return;end if;
 if e.template<>'saas_notice' then return query select * from private.email_job_context_before_saas(p_id,p_attempt);return;end if;
 return query select exists(select 1 from public.saas_accounts a join public.organization_memberships m using(organization_id) join auth.users u on u.id=m.user_id
 where a.organization_id=e.organization_id and a.stripe_subscription_id=e.payload->>'subscription' and a.status=e.payload->>'state' and a.cancel_at_period_end=(e.payload->>'cancel')::boolean
 and m.role='owner' and m.status='active' and u.email=e.recipient and u.email_confirmed_at is not null and (u.banned_until is null or u.banned_until<now())),e.payload->>'locale';
end $$;
revoke all on function public.email_job_context(uuid,integer) from public,anon,authenticated;
grant execute on function public.email_job_context(uuid,integer) to service_role;
