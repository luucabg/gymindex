-- The caller must retrieve the bound Stripe invoice and confirm it is void first.
create function public.expire_saas_change(p_id uuid,p_invoice text) returns void language plpgsql security definer set search_path='' as $$
begin
 update public.saas_changes c set status='expired' where c.id=p_id and c.status='submitted' and c.provider_invoice_id=p_invoice
 and exists(select 1 from public.saas_accounts a where a.organization_id=c.organization_id and a.stripe_subscription_id=c.subscription_id and a.seat_limit=c.from_seats);
 if not found then raise exception 'change_conflict';end if;
end $$;
revoke all on function public.expire_saas_change(uuid,text) from public,anon,authenticated;
grant execute on function public.expire_saas_change(uuid,text) to service_role;
