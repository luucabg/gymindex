-- One-off payments do not need a stored card. Freeze the flow before any attempt;
-- already-started requests retain their original payload and idempotency keys.
alter function public.prepare_square_checkout(text,text,boolean) rename to prepare_square_checkout_v4;
create function public.prepare_square_checkout(p_hash text,p_terms text,p_recurring boolean) returns jsonb language plpgsql security definer set search_path='' as $$
declare result jsonb;r private.square_checkout_requests;
begin
 result=public.prepare_square_checkout_v4(p_hash,p_terms,p_recurring);
 update private.square_checkout_requests set snapshot=snapshot||jsonb_build_object('flow','direct') where operation_id=(result->>'operation')::uuid and attempts=0;
 select * into r from private.square_checkout_requests where operation_id=(result->>'operation')::uuid;
 return result||jsonb_build_object('intent',case when r.snapshot->>'flow'='direct' and r.snapshot->>'kind'<>'month' then 'CHARGE' else 'STORE' end,'amount',(r.snapshot->>'amount')::integer);
end $$;
revoke all on function public.prepare_square_checkout_v4(text,text,boolean) from public,anon,authenticated,service_role;
revoke all on function public.prepare_square_checkout(text,text,boolean) from public,anon,authenticated;
grant execute on function public.prepare_square_checkout(text,text,boolean) to service_role;
