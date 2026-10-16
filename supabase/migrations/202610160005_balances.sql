-- Aggregate before pagination. A display limit must never change a balance.
create function public.fee_balances(p_org uuid,p_limit integer default 50,p_offset integer default 0)
returns table(id uuid,student_id uuid,student_name text,location_id uuid,concept text,amount integer,due_on date,received bigint,refunded bigint,outstanding bigint)
language sql stable security invoker set search_path = '' as $$
 select d.id,d.student_id,s.name,d.location_id,d.concept,d.amount,d.due_on,
 coalesce(p.total,0),coalesce(r.total,0),d.amount-coalesce(p.total,0)+coalesce(r.total,0)
 from public.dues d join public.students s on s.id=d.student_id
 left join lateral (select sum(amount) total from public.payments where due_id=d.id) p on true
 left join lateral (select sum(r.amount) total from public.refunds r join public.payments p on p.id=r.payment_id where p.due_id=d.id) r on true
 where d.organization_id=p_org and not d.voided order by d.due_on desc,d.id limit least(greatest(p_limit,1),500) offset least(greatest(p_offset,0),100000)
$$;
create function public.payment_history(p_org uuid,p_limit integer default 50,p_offset integer default 0)
returns table(id uuid,due_id uuid,amount integer,method text,paid_at timestamptz,reference text,refunded bigint)
language sql stable security invoker set search_path = '' as $$
 select p.id,p.due_id,p.amount,p.method,p.paid_at,p.reference,
 coalesce((select sum(r.amount) from public.refunds r where r.payment_id=p.id),0)
 from public.payments p where p.organization_id=p_org order by p.paid_at desc,p.id limit least(greatest(p_limit,1),500) offset least(greatest(p_offset,0),100000)
$$;
revoke all on function public.fee_balances(uuid,integer,integer),public.payment_history(uuid,integer,integer) from public,anon;
grant execute on function public.fee_balances(uuid,integer,integer),public.payment_history(uuid,integer,integer) to authenticated;

create index payments_due_idx on public.payments(due_id);
