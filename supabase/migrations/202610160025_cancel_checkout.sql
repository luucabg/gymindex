create function public.finish_unstarted_cancellation(p_event uuid,p_attempt integer,p_account text,p_operation uuid) returns void language plpgsql security definer set search_path='' as $$
begin
 perform private.assert_event_claim(p_event,p_attempt,p_account);
 update public.student_contracts c set cancellation_sync_pending=false,status='cancelled',last_synced_at=now(),provider_status='checkout_expired'
 where c.account_id=p_account and c.stripe_subscription_id is null and c.cancellation_received_at is not null
 and exists(select 1 from public.billing_operations o join public.payer_checkout_attempts a on a.id=o.id where o.id=p_operation and o.target_id=c.id and a.status='expired');
end $$;
revoke all on function public.finish_unstarted_cancellation(uuid,integer,text,uuid) from public,anon,authenticated;
grant execute on function public.finish_unstarted_cancellation(uuid,integer,text,uuid) to service_role;
