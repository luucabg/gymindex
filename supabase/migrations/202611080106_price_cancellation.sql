-- A normal V3 cancellation also withdraws a future individual-price action.
-- Already paid periods, debts and effective historical prices are preserved.
create function private.cancel_future_student_prices() returns trigger language plpgsql security definer set search_path='' as $$
declare day date;
begin
 if new.provider='square' and (new.cancellation_received_at is not null or not new.renews or new.status='cancelled') then
  select (now() at time zone timezone)::date into day from public.locations where id=new.location_id;
  update public.student_price_changes set cancel_requested_at=coalesce(cancel_requested_at,now()),
   status=case when submitted_at is null then 'cancelled' else 'cancelling' end,
   cancelled_at=case when submitted_at is null then now() else null end,next_attempt_at=now()
  where contract_id=new.id and starts_on>day and status in('queued','processing','confirmed','review','failed');
 end if;
 return new;
end $$;
revoke all on function private.cancel_future_student_prices() from public,anon,authenticated,service_role;
create trigger cancel_future_student_prices after update of cancellation_received_at,renews,status on public.student_contracts
 for each row when(old.cancellation_received_at is distinct from new.cancellation_received_at or old.renews is distinct from new.renews or old.status is distinct from new.status)
 execute function private.cancel_future_student_prices();
