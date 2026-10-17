create table public.saas_changes (
 id uuid primary key default gen_random_uuid(),organization_id uuid not null references public.organizations(id),actor_id uuid not null references auth.users(id),
 subscription_id text not null,customer_id text not null,interval text not null check(interval in ('month','year')),
 from_seats integer not null,target_seats integer not null check(target_seats between 2 and 10),
 status text not null default 'quoted' check(status in ('quoted','submitted','applied','expired')),
 quote_amount integer check(quote_amount>=0),provider_invoice_id text,
 created_at timestamptz not null default now(),submitted_at timestamptz,applied_at timestamptz,
 check(target_seats>from_seats)
);
create unique index saas_one_change on public.saas_changes(organization_id) where status in ('quoted','submitted');
alter table public.saas_changes enable row level security;
create policy saas_changes_read on public.saas_changes for select to authenticated using(private.verified() and private.member_role(organization_id)='owner');
grant select on public.saas_changes to authenticated,service_role;

create function public.prepare_saas_change(p_org uuid,p_seats integer) returns public.saas_changes language plpgsql security definer set search_path='' as $$
declare account public.saas_accounts;change public.saas_changes;period text;
begin
 if not private.can_access(p_org,null,'billing') then raise exception 'access_denied';end if;
 perform pg_advisory_xact_lock(hashtextextended(p_org::text,77));
 select * into account from public.saas_accounts where organization_id=p_org for update;
 if account.status<>'active' or account.stripe_subscription_id is null then raise exception 'subscription_not_active';end if;
 update public.saas_changes set status='expired' where organization_id=p_org and status='quoted' and (created_at<now()-interval '15 minutes' or target_seats<>p_seats);
 select * into change from public.saas_changes where organization_id=p_org and status in ('quoted','submitted');
 if change.id is not null then
  if change.target_seats<>p_seats then raise exception 'operation_pending';end if;return change;
 end if;
 if p_seats is null or p_seats<=account.seat_limit or p_seats>10 then raise exception 'invalid_seats';end if;
 select request->>'interval' into period from public.billing_operations where organization_id=p_org and kind='saas_checkout' and retired_at is null order by created_at desc limit 1;
 if period is null then raise exception 'reconciliation_required';end if;
 insert into public.saas_changes(organization_id,actor_id,subscription_id,customer_id,interval,from_seats,target_seats)
 values(p_org,auth.uid(),account.stripe_subscription_id,account.stripe_customer_id,period,account.seat_limit,p_seats) returning * into change;
 perform private.audit(p_org,'billing.expansion_quoted',change.id::text);return change;
end $$;
create function public.quote_saas_change(p_id uuid,p_amount integer) returns void language plpgsql security definer set search_path='' as $$
begin
 update public.saas_changes set quote_amount=p_amount where id=p_id and status='quoted' and created_at>now()-interval '15 minutes' and (quote_amount is null or quote_amount=p_amount);
 if not found then raise exception 'quote_changed';end if;
end $$;
create function public.submit_saas_change(p_id uuid) returns public.saas_changes language plpgsql security definer set search_path='' as $$
declare change public.saas_changes;
begin
 select * into change from public.saas_changes where id=p_id for update;
 if change.id is null or change.quote_amount is null or change.status not in ('quoted','submitted') then raise exception 'invalid_change';end if;
 if (change.status='quoted' and change.created_at<now()-interval '15 minutes') or (change.status='submitted' and change.submitted_at<now()-interval '23 hours') then raise exception 'reconciliation_required';end if;
 update public.saas_changes set status='submitted',submitted_at=coalesce(submitted_at,now()) where id=p_id returning * into change;
 return change;
end $$;
create function public.bind_saas_change_invoice(p_id uuid,p_invoice text) returns void language plpgsql security definer set search_path='' as $$
begin
 update public.saas_changes set provider_invoice_id=p_invoice where id=p_id and status in ('submitted','applied') and (provider_invoice_id is null or provider_invoice_id=p_invoice);
 if not found then raise exception 'invoice_assignment_conflict';end if;
end $$;
revoke all on function public.prepare_saas_change(uuid,integer) from public,anon;
grant execute on function public.prepare_saas_change(uuid,integer) to authenticated;
revoke all on function public.quote_saas_change(uuid,integer),public.submit_saas_change(uuid),public.bind_saas_change_invoice(uuid,text) from public,anon,authenticated;
grant execute on function public.quote_saas_change(uuid,integer),public.submit_saas_change(uuid),public.bind_saas_change_invoice(uuid,text) to service_role;

create or replace function public.apply_subscription(p_operation uuid,p_account text,p_platform text,p_subscription text,p_customer text,p_status text,p_period_end timestamptz,p_seats integer default 1,p_event uuid default null,p_attempt integer default null) returns void
language plpgsql security definer set search_path = '' as $$
declare op public.billing_operations;
begin
 perform private.assert_event_claim(p_event,p_attempt,p_account);
 select * into op from public.billing_operations where id=p_operation;
 if p_account=p_platform and op.kind='saas_checkout' then
  perform pg_advisory_xact_lock(hashtextextended(op.organization_id::text,77));
  if p_seats is null or p_seats not between 1 and 10 then raise exception 'invalid_seats';end if;
  if p_seats<>(op.request->>'seats')::integer and not exists(select 1 from public.saas_changes where organization_id=op.organization_id and subscription_id=p_subscription and customer_id=p_customer and target_seats=p_seats and status in ('submitted','applied')) then raise exception 'unauthorized_quantity';end if;
  update public.saas_accounts set stripe_subscription_id=p_subscription,status=p_status,current_period_end=p_period_end,seat_limit=p_seats,updated_at=now()
  where organization_id=op.organization_id and stripe_customer_id=p_customer and (stripe_subscription_id is null or stripe_subscription_id=p_subscription or (status='cancelled' and op.created_at>updated_at));
 elsif p_account<>p_platform and op.kind='tuition_checkout' then
  update public.student_contracts set stripe_subscription_id=p_subscription,status=p_status
  where id=op.target_id and organization_id=op.organization_id and account_id=p_account and stripe_customer_id=p_customer and (stripe_subscription_id is null or stripe_subscription_id=p_subscription);
 else raise exception 'subscription_assignment_conflict';end if;
 if not found then raise exception 'subscription_assignment_conflict';end if;
 if p_account=p_platform then
  if p_status='active' then
   update public.saas_changes set status='applied',applied_at=coalesce(applied_at,now()) where organization_id=op.organization_id and subscription_id=p_subscription and target_seats=p_seats and status='submitted';
  end if;
  if p_status='cancelled' then
   update public.billing_operations set retired_at=coalesce(retired_at,now()) where id=p_operation;
   update public.saas_changes set status='expired' where organization_id=op.organization_id and status in ('quoted','submitted');
  end if;
 end if;
 perform private.audit(op.organization_id,'billing.reconciled',p_subscription);
end $$;
