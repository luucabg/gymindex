-- Preserve diagnostic context while accepting the same signed Sandbox event again.
create or replace function public.record_external_sandbox_event(p_account text,p_event text,p_type text,p_object text,p_installation text,p_operation uuid) returns uuid
language plpgsql security definer set search_path='' as $$
declare policy private.saas_provider_policy; result uuid; disposition jsonb;
begin
 select * into policy from private.saas_provider_policy where id;
 if policy.environment<>'sandbox' or policy.account_id is distinct from 'acct_1URcU7LTwBWJk28b'
 or p_account is distinct from policy.account_id or policy.sandbox_installation is null
 or p_installation is null or p_installation not in ('local','qvwxeownfajlfqtkrdtr') or p_installation=policy.sandbox_installation
 then raise exception 'sandbox_installation_conflict';end if;
 if p_operation is null or exists(select 1 from public.billing_operations where id=p_operation) then raise exception 'operation_belongs_here';end if;
 if p_event is null or p_event !~ '^evt_[A-Za-z0-9_]+$' or length(p_event)>200
 or p_object is null or length(p_object)>200
 or p_type not in ('customer.subscription.created','customer.subscription.updated','customer.subscription.deleted','invoice.paid','invoice.payment_failed','invoice.finalized','invoice.payment_action_required','checkout.session.completed','checkout.session.expired')
 then raise exception 'invalid_event';end if;
 disposition=jsonb_build_object('disposition','other_sandbox_installation','installation',p_installation,'operation',p_operation);
 insert into public.provider_events(provider,environment,account_id,event_id,event_type,object_id,status,error_code,checkpoint)
 values('stripe','sandbox',p_account,p_event,p_type,p_object,'completed','other_sandbox_installation',disposition)
 on conflict(provider,environment,account_id,event_id) do update set status='completed',error_code='other_sandbox_installation',checkpoint=public.provider_events.checkpoint||excluded.checkpoint,locked_at=null
 where public.provider_events.event_type=p_type and public.provider_events.object_id=p_object
 and (public.provider_events.status in ('pending','failed') or public.provider_events.status='completed' and public.provider_events.checkpoint @> disposition)
 returning id into result;
 if result is null then raise exception 'event_conflict';end if;
 return result;
end $$;
