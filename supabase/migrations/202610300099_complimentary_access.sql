-- Operator grants follow the existing identity when its own academy is recreated.
-- No grant is seeded here, and a membership in someone else's academy never qualifies.
create table private.saas_complimentary_users (
 user_id uuid primary key references auth.users(id) on delete cascade,
 granted_at timestamptz not null default now(),
 reason text not null check(length(btrim(reason)) between 3 and 500)
);
revoke all on private.saas_complimentary_users from public,anon,authenticated,service_role;

create function private.apply_complimentary_access() returns trigger
language plpgsql security definer set search_path='' as $$
begin
 if new.stripe_subscription_id is null and exists(
  select 1 from public.organizations o join private.saas_complimentary_users g on g.user_id=o.created_by where o.id=new.organization_id
 ) then
  new.status='pilot';new.pilot_ends_at='infinity'::timestamptz;
 end if;
 return new;
end $$;
create trigger apply_complimentary_access before insert on public.saas_accounts
 for each row execute function private.apply_complimentary_access();

create function private.prevent_complimentary_checkout() returns trigger
language plpgsql security definer set search_path='' as $$
begin
 if new.kind='saas_checkout' and exists(select 1 from public.saas_accounts where organization_id=new.organization_id and status='pilot' and pilot_ends_at='infinity'::timestamptz) then
  raise exception 'complimentary_access';
 end if;
 return new;
end $$;
create trigger prevent_complimentary_checkout before insert on public.billing_operations
 for each row execute function private.prevent_complimentary_checkout();
revoke all on function private.apply_complimentary_access(),private.prevent_complimentary_checkout() from public,anon,authenticated,service_role;
