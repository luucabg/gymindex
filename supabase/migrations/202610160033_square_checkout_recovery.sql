alter table private.square_checkout_requests add column attempts integer not null default 0;
alter table private.square_checkout_requests add column retry_at timestamptz not null default now();
alter table private.square_checkout_requests add column error_code text;
alter function public.claim_square_checkout(text,uuid,text) rename to claim_square_checkout_v4;
create function public.claim_square_checkout(p_hash text,p_operation uuid,p_source text) returns jsonb language plpgsql security definer set search_path='' as $$
declare result jsonb;r private.square_checkout_requests;
begin
 select * into r from private.square_checkout_requests where operation_id=p_operation for update;
 if r.attempts>=5 or r.retry_at>now() then raise exception 'confirmation_pending';end if;
 result=public.claim_square_checkout_v4(p_hash,p_operation,p_source);
 update private.square_checkout_requests set attempts=attempts+1 where operation_id=p_operation;
 return result;
end $$;
create function public.claim_square_recovery() returns jsonb language plpgsql security definer set search_path='' as $$
declare r private.square_checkout_requests;
begin
 update private.square_checkout_requests set encrypted_source=null where completed_at is not null or created_at<now()-interval '23 hours';
 select q.* into r from private.square_checkout_requests q join public.student_contracts c on c.id=q.contract_id
 where q.completed_at is null and q.encrypted_source is not null and q.attempts<5 and q.retry_at<=now()
 and coalesce(q.leased_until,'-infinity')<=now() and c.cancellation_received_at is null and c.status='pending'
 and exists(select 1 from public.square_contracts b join public.square_connections con using(billing_entity_id) where b.contract_id=c.id and con.status='connected')
 order by q.retry_at for update of q skip locked limit 1;
 if r.operation_id is null then return null;end if;
 update private.square_checkout_requests set lease=gen_random_uuid(),leased_until=now()+interval '2 minutes',attempts=attempts+1 where operation_id=r.operation_id returning * into r;
 return r.snapshot||jsonb_build_object('operation',r.operation_id,'lease',r.lease,'encrypted_source',r.encrypted_source,'bindings',(select to_jsonb(b) from public.square_contracts b where contract_id=r.contract_id));
end $$;
create function public.guard_square_checkout(p_operation uuid,p_lease uuid) returns void language plpgsql security definer set search_path='' as $$
begin
 if not exists(select 1 from private.square_checkout_requests r join public.student_contracts c on c.id=r.contract_id where r.operation_id=p_operation and r.lease=p_lease and r.leased_until>now() and c.cancellation_received_at is null) then raise exception 'checkout_not_allowed';end if;
end $$;
alter function public.finish_square_checkout(uuid,uuid,boolean) rename to finish_square_checkout_v4;
create function public.finish_square_checkout(p_operation uuid,p_lease uuid,p_complete boolean,p_error text default null) returns void language plpgsql security definer set search_path='' as $$
declare r private.square_checkout_requests;b public.square_contracts;
begin
 if p_error is not null and p_error !~ '^[a-z_]{1,80}$' then raise exception 'invalid_error';end if;
 perform public.finish_square_checkout_v4(p_operation,p_lease,p_complete);
 update private.square_checkout_requests set retry_at=now()+interval '1 minute'*power(2,least(attempts,5)),error_code=p_error where operation_id=p_operation returning * into r;
 select * into b from public.square_contracts where contract_id=r.contract_id;
 -- These definitive card rejections occur before any subscription/order/payment.
 -- Retire this attempt, then allow a different card with a fresh operation.
 if not p_complete and b.card_id is null and b.subscription_id is null and b.order_id is null and b.payment_id is null
 and p_error in ('square_card_declined','square_invalid_card','square_card_expired','square_card_token_used','square_card_token_expired','square_verify_cvv_failure','square_verify_avs_failure') then
  update public.payer_checkout_attempts set status='expired' where id=p_operation;
  update private.square_checkout_requests set encrypted_source=null,attempts=5 where operation_id=p_operation;
 end if;
end $$;
revoke all on function public.claim_square_checkout_v4(text,uuid,text),public.finish_square_checkout_v4(uuid,uuid,boolean) from public,anon,authenticated,service_role;
revoke all on function public.claim_square_checkout(text,uuid,text),public.claim_square_recovery(),public.guard_square_checkout(uuid,uuid),public.finish_square_checkout(uuid,uuid,boolean,text) from public,anon,authenticated;
grant execute on function public.claim_square_checkout(text,uuid,text),public.claim_square_recovery(),public.guard_square_checkout(uuid,uuid),public.finish_square_checkout(uuid,uuid,boolean,text) to service_role;
