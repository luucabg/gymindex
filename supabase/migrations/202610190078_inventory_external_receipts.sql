-- External card receipts are bookkeeping, never an API charge or card credential.
alter table public.stock_transactions add column external_reference text;
alter table public.stock_transactions drop constraint stock_transactions_method_check;
alter table public.stock_transactions add constraint stock_transactions_method_check check(method in ('cash','transfer','external_card'));
alter table public.stock_transactions add constraint stock_external_reference_check check (
 (method='external_card' and external_reference is not null and length(trim(external_reference)) between 3 and 120)
 or (method<>'external_card' and external_reference is null)
);
create unique index stock_external_receipt_once on public.stock_transactions(order_id,kind,external_reference) where method='external_card';

drop function public.stock_payment(uuid,uuid,text,integer,text,text);
create function public.stock_payment(p_id uuid,p_order uuid,p_kind text,p_amount integer,p_method text,p_reason text,p_reference text default null) returns void
language plpgsql security definer set search_path='' as $$
declare ord public.stock_orders;existing public.stock_transactions;net bigint;reference text:=nullif(trim(p_reference),'');
begin
 select * into ord from public.stock_orders where id=p_order for update;
 perform private.assert_access(ord.organization_id,ord.location_id,'finance');
 if p_method='external_card' and (reference is null or length(reference) not between 3 and 120 or reference ~ '[[:cntrl:]]') then raise exception 'external_reference_required';end if;
 if p_method<>'external_card' and reference is not null then raise exception 'invalid_reference';end if;
 select * into existing from public.stock_transactions where id=p_id;
 if existing.id is not null then
  if existing.order_id<>p_order or existing.kind<>p_kind or existing.amount<>p_amount or existing.method<>p_method or existing.reason<>p_reason or existing.external_reference is distinct from reference then raise exception 'idempotency_conflict';end if;return;
 end if;
 if p_method='external_card' and exists(select 1 from public.stock_transactions where order_id=p_order and kind=p_kind and external_reference=reference and method='external_card') then raise exception 'external_receipt_already_recorded';end if;
 select coalesce(sum(case kind when 'payment' then amount else -amount end),0) into net from public.stock_transactions where order_id=p_order;
 if p_kind='payment' and (ord.state='cancelled' or p_amount>ord.quantity*ord.unit_price-net) then raise exception 'invalid_payment';end if;
 if p_kind='refund' and p_amount>net then raise exception 'over_refund';end if;
 insert into public.stock_transactions(id,organization_id,location_id,order_id,kind,amount,method,reason,actor_id,external_reference)
 values(p_id,ord.organization_id,ord.location_id,p_order,p_kind,p_amount,p_method,p_reason,auth.uid(),reference);
 perform private.audit(ord.organization_id,'inventory.'||p_kind,p_id::text);
end $$;
revoke all on function public.stock_payment(uuid,uuid,text,integer,text,text,text) from public,anon;
grant execute on function public.stock_payment(uuid,uuid,text,integer,text,text,text) to authenticated;

-- Extend the existing explicit export allowlist, retaining all its owner checks.
do $$
declare definition text;updated text;
begin
 definition=pg_get_functiondef('private.export_organization_before_students(uuid,text,integer)'::regprocedure);
 updated=replace(definition,'"stock_transactions":["id","organization_id","location_id","order_id","kind","amount","method","reason","created_at","actor_id"]','"stock_transactions":["id","organization_id","location_id","order_id","kind","amount","method","reason","created_at","actor_id","external_reference"]');
 if updated=definition then raise exception 'stock_export_allowlist_not_found';end if;
 execute updated;
end $$;
