-- A bound invoice can be inspected after the idempotency window without retrying a charge.
create or replace function public.submit_saas_change(p_id uuid) returns public.saas_changes language plpgsql security definer set search_path='' as $$
declare change public.saas_changes;
begin
 select * into change from public.saas_changes where id=p_id for update;
 if change.id is null or change.quote_amount is null or change.status not in ('quoted','submitted') then raise exception 'invalid_change';end if;
 if (change.status='quoted' and change.created_at<now()-interval '15 minutes') or (change.status='submitted' and change.submitted_at<now()-interval '23 hours' and change.provider_invoice_id is null) then raise exception 'reconciliation_required';end if;
 update public.saas_changes set status='submitted',submitted_at=coalesce(submitted_at,now()) where id=p_id returning * into change;
 return change;
end $$;
