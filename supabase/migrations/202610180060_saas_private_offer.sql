-- Only an operator can assign an offer. Existing table grants forbid user writes.
alter table public.saas_accounts add column checkout_promotion_code text
 check(checkout_promotion_code is null or checkout_promotion_code ~ '^promo_[A-Za-z0-9]+$');

-- Run after snapshot_saas_trial, so a permanent free offer starts at zero now.
alter trigger snapshot_saas_provider on public.billing_operations rename to snapshot_saas_zprovider;

create or replace function private.snapshot_saas_provider() returns trigger
language plpgsql security definer set search_path='' as $$
declare policy private.saas_provider_policy; account public.saas_accounts;
begin
 if new.kind<>'saas_checkout' then return new;end if;
 select * into policy from private.saas_provider_policy where id;
 if not policy.checkout_enabled then raise exception 'checkout_disabled';end if;
 if policy.account_id is not null then
  new.request=new.request||jsonb_build_object('environment',policy.environment,'account_id',policy.account_id,'checkout_version',2);
  select * into account from public.saas_accounts where organization_id=new.organization_id;
  if account.checkout_promotion_code is not null then
   if account.stripe_customer_id is null or account.stripe_account_id is distinct from policy.account_id or account.stripe_environment is distinct from policy.environment then raise exception 'provider_identity_mismatch';end if;
   new.request=(new.request-'free_until')||jsonb_build_object('checkout_version',3,'promotion_code',account.checkout_promotion_code);
  end if;
 end if;
 return new;
end $$;

-- Version 2 operations retain their original parameters and recovery behaviour.
create or replace function public.prepare_saas_reconciliation() returns integer language plpgsql security definer set search_path='' as $$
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
   and b.request->>'checkout_version' in ('2','3') and a.stripe_subscription_id is null
   and b.created_at>now()-interval '7 days'
  order by (select max(e.created_at) from public.provider_events e where e.object_id=b.external_id) nulls first,b.created_at limit 25
 loop
  perform public.ingest_saas_stripe_event(operation.request->>'account_id',operation.request->>'environment','reconcile:checkout:'||operation.id::text||':'||to_char(now() at time zone 'UTC','YYYYMMDDHH24'),'checkout.session.completed',operation.external_id);
  n=n+1;
 end loop;
 return n;
end $$;
