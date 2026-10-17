create or replace function public.claim_square_recovery() returns jsonb language plpgsql security definer set search_path='' as $$
declare r private.square_checkout_requests;cancelled boolean;
begin
 update private.square_checkout_requests set encrypted_source=null where completed_at is not null or created_at<now()-interval '23 hours';
 select q.* into r from private.square_checkout_requests q join public.student_contracts c on c.id=q.contract_id
 where q.completed_at is null and q.attempts between 1 and 4 and q.retry_at<=now() and coalesce(q.leased_until,'-infinity')<=now()
 and ((c.cancellation_received_at is not null) or (q.encrypted_source is not null and c.status='pending'))
 and exists(select 1 from public.square_contracts b join public.square_connections con using(billing_entity_id) where b.contract_id=c.id and con.status='connected')
 order by q.retry_at for update of q skip locked limit 1;
 if r.operation_id is null then return null;end if;
 select cancellation_received_at is not null into cancelled from public.student_contracts where id=r.contract_id;
 update private.square_checkout_requests set lease=gen_random_uuid(),leased_until=now()+interval '2 minutes',attempts=attempts+1 where operation_id=r.operation_id returning * into r;
 return r.snapshot||jsonb_build_object('operation',r.operation_id,'lease',r.lease,'cancelled',cancelled,'encrypted_source',r.encrypted_source,'bindings',(select to_jsonb(b) from public.square_contracts b where contract_id=r.contract_id));
end $$;
create function public.square_checkout_attention() returns integer language sql stable security definer set search_path='' as $$
 select count(*)::integer from private.square_checkout_requests r join public.payer_checkout_attempts a on a.id=r.operation_id
 where a.status<>'expired' and r.completed_at is null and r.attempts>0 and (r.attempts>=5 or r.created_at<now()-interval '23 hours')
$$;
revoke all on function public.square_checkout_attention() from public,anon,authenticated;
grant execute on function public.square_checkout_attention() to service_role;
