-- Run only after explicit approval, a fresh backup and successful mail/worker checks.
-- This script never backfills existing teams. Existing enrolled trials abort activation.
begin;
set local lock_timeout='5s';
lock table public.saas_accounts,public.trial_retention in share row exclusive mode;
do $$ begin
 if (select enabled from private.trial_policy where id) then raise exception 'trial_policy_already_enabled';end if;
 if exists(select 1 from public.trial_retention) then raise exception 'existing_retention_requires_review';end if;
end $$;
create temporary table trial_activation_baseline on commit drop as
 select organization_id,to_jsonb(a) account from public.saas_accounts a;
select public.configure_trial_policy(true);
do $$ begin
 if exists(select 1 from public.trial_retention) then raise exception 'unexpected_retroactive_enrollment';end if;
 if exists(select 1 from trial_activation_baseline b left join public.saas_accounts a using(organization_id)
  where a.organization_id is null or b.account is distinct from to_jsonb(a)) then raise exception 'existing_account_changed';end if;
end $$;
select clock_timestamp() activated_at,(select count(*) from trial_activation_baseline) preserved_accounts,
 (select enabled from private.trial_policy where id) enabled,
 (select count(*) from public.trial_retention) existing_enrolled;
commit;
