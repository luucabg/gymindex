create table public.product_variants (
 id uuid primary key,organization_id uuid not null references public.organizations(id),
 name text not null check(length(trim(name)) between 2 and 100),variant text not null check(length(trim(variant)) between 1 and 80),
 sku text not null check(length(trim(sku)) between 1 and 50),price integer not null check(price between 1 and 1000000),active boolean not null default true,
 unique(organization_id,id),unique(organization_id,sku)
);
create table public.stock_levels (
 organization_id uuid not null,location_id uuid not null,variant_id uuid not null,on_hand integer not null default 0,reserved integer not null default 0,
 primary key(location_id,variant_id),check(on_hand>=0 and reserved>=0 and reserved<=on_hand),
 foreign key(organization_id,location_id) references public.locations(organization_id,id),
 foreign key(organization_id,variant_id) references public.product_variants(organization_id,id)
);
create table public.stock_orders (
 id uuid primary key,organization_id uuid not null,location_id uuid not null,variant_id uuid not null,student_id uuid,
 quantity integer not null check(quantity between 1 and 100),unit_price integer not null check(unit_price>0),returned integer not null default 0 check(returned>=0 and returned<=quantity),
 state text not null default 'reserved' check(state in ('reserved','delivered','cancelled')),
 expires_at timestamptz not null default now()+interval '24 hours',created_at timestamptz not null default now(),created_by uuid not null references auth.users(id),
 unique(organization_id,id),foreign key(organization_id,location_id) references public.locations(organization_id,id),
 foreign key(organization_id,variant_id) references public.product_variants(organization_id,id),
 foreign key(organization_id,location_id,student_id) references public.students(organization_id,location_id,id)
);
create table public.stock_movements (
 id uuid primary key,organization_id uuid not null,location_id uuid not null,variant_id uuid not null,
 delta integer not null check(delta<>0),kind text not null check(kind in ('adjustment','delivery','return','transfer_in','transfer_out')),
 reason text not null check(length(trim(reason)) between 3 and 200),order_id uuid,transfer_id uuid,created_at timestamptz not null default now(),actor_id uuid not null references auth.users(id),
 foreign key(organization_id,location_id) references public.locations(organization_id,id),
 foreign key(organization_id,variant_id) references public.product_variants(organization_id,id),foreign key(organization_id,order_id) references public.stock_orders(organization_id,id)
);
create table public.stock_transactions (
 id uuid primary key,organization_id uuid not null,location_id uuid not null,order_id uuid not null,
 kind text not null check(kind in ('payment','refund')),amount integer not null check(amount>0),method text not null check(method in ('cash','transfer')),
 reason text not null check(length(trim(reason)) between 3 and 200),created_at timestamptz not null default now(),actor_id uuid not null references auth.users(id),
 foreign key(organization_id,location_id) references public.locations(organization_id,id),foreign key(organization_id,order_id) references public.stock_orders(organization_id,id)
);
create index stock_orders_scope_idx on public.stock_orders(organization_id,location_id,state);
create index stock_movements_scope_idx on public.stock_movements(organization_id,location_id,created_at);
create index stock_transactions_order_idx on public.stock_transactions(order_id);
alter table public.product_variants enable row level security;
alter table public.stock_levels enable row level security;
alter table public.stock_orders enable row level security;
alter table public.stock_movements enable row level security;
alter table public.stock_transactions enable row level security;
create policy product_read on public.product_variants for select to authenticated using(private.member_role(organization_id) in ('owner','admin','manager'));
create policy stock_read on public.stock_levels for select to authenticated using(private.can_access(organization_id,location_id,'inventory'));
create policy stock_orders_read on public.stock_orders for select to authenticated using(private.can_access(organization_id,location_id,'inventory'));
create policy stock_movements_read on public.stock_movements for select to authenticated using(private.can_access(organization_id,location_id,'inventory'));
create policy stock_transactions_read on public.stock_transactions for select to authenticated using(private.can_access(organization_id,location_id,'finance'));
grant select on public.product_variants,public.stock_levels,public.stock_orders,public.stock_movements,public.stock_transactions to authenticated;

create function public.create_variant(p_org uuid,p_id uuid,p_name text,p_variant text,p_sku text,p_price integer) returns uuid
language plpgsql security definer set search_path = '' as $$
begin
 perform private.assert_access(p_org,null,'settings');
 if exists(select 1 from public.product_variants where id=p_id and (organization_id<>p_org or name<>p_name or variant<>p_variant or sku<>p_sku or price<>p_price)) then raise exception 'idempotency_conflict';end if;
 insert into public.product_variants(id,organization_id,name,variant,sku,price) values(p_id,p_org,p_name,p_variant,p_sku,p_price) on conflict(id) do nothing;
 perform private.audit(p_org,'inventory.variant_created',p_id::text);return p_id;
end $$;
create function public.adjust_stock(p_id uuid,p_org uuid,p_location uuid,p_variant uuid,p_delta integer,p_reason text) returns void
language plpgsql security definer set search_path = '' as $$
declare movement public.stock_movements;
begin
 perform private.assert_access(p_org,p_location,'inventory');
 insert into public.stock_levels(organization_id,location_id,variant_id) values(p_org,p_location,p_variant) on conflict do nothing;
 perform 1 from public.stock_levels where location_id=p_location and variant_id=p_variant for update;
 select * into movement from public.stock_movements where id=p_id;
 if movement.id is not null then
  if movement.organization_id<>p_org or movement.location_id<>p_location or movement.variant_id<>p_variant or movement.delta<>p_delta or movement.kind<>'adjustment' then raise exception 'idempotency_conflict';end if;return;
 end if;
 update public.stock_levels set on_hand=on_hand+p_delta where location_id=p_location and variant_id=p_variant;
 insert into public.stock_movements(id,organization_id,location_id,variant_id,delta,kind,reason,actor_id) values(p_id,p_org,p_location,p_variant,p_delta,'adjustment',p_reason,auth.uid());
 perform private.audit(p_org,'inventory.adjusted',p_id::text);
end $$;
create function public.reserve_stock(p_id uuid,p_org uuid,p_location uuid,p_variant uuid,p_student uuid,p_quantity integer) returns uuid
language plpgsql security definer set search_path = '' as $$
declare existing public.stock_orders;product public.product_variants;
begin
 perform private.assert_access(p_org,p_location,'inventory');
 select * into product from public.product_variants where id=p_variant and organization_id=p_org and active;
 if product.id is null then raise exception 'invalid_product';end if;
 -- Serialize requests by id before taking the inventory row lock.
 perform pg_advisory_xact_lock(hashtextextended(p_id::text,7));
 select * into existing from public.stock_orders where id=p_id;
 if existing.id is not null then
  if existing.organization_id<>p_org or existing.location_id<>p_location or existing.variant_id<>p_variant or existing.quantity<>p_quantity or existing.student_id is distinct from p_student then raise exception 'idempotency_conflict';end if;return p_id;
 end if;
 perform 1 from public.stock_levels where location_id=p_location and variant_id=p_variant for update;
 if not found then raise exception 'insufficient_stock';end if;
 if not exists(select 1 from public.stock_levels where location_id=p_location and variant_id=p_variant and on_hand-reserved>=p_quantity) then raise exception 'insufficient_stock';end if;
 update public.stock_levels set reserved=reserved+p_quantity where location_id=p_location and variant_id=p_variant;
 insert into public.stock_orders(id,organization_id,location_id,variant_id,student_id,quantity,unit_price,created_by) values(p_id,p_org,p_location,p_variant,p_student,p_quantity,product.price,auth.uid());
 perform private.audit(p_org,'inventory.reserved',p_id::text);return p_id;
end $$;
create function public.stock_payment(p_id uuid,p_order uuid,p_kind text,p_amount integer,p_method text,p_reason text) returns void
language plpgsql security definer set search_path = '' as $$
declare ord public.stock_orders;existing public.stock_transactions;net bigint;
begin
 select * into ord from public.stock_orders where id=p_order for update;
 perform private.assert_access(ord.organization_id,ord.location_id,'finance');
 select * into existing from public.stock_transactions where id=p_id;
 if existing.id is not null then
  if existing.order_id<>p_order or existing.kind<>p_kind or existing.amount<>p_amount or existing.method<>p_method then raise exception 'idempotency_conflict';end if;return;
 end if;
 select coalesce(sum(case kind when 'payment' then amount else -amount end),0) into net from public.stock_transactions where order_id=p_order;
 if p_kind='payment' and (ord.state='cancelled' or p_amount>ord.quantity*ord.unit_price-net) then raise exception 'invalid_payment';end if;
 if p_kind='refund' and p_amount>net then raise exception 'over_refund';end if;
 insert into public.stock_transactions(id,organization_id,location_id,order_id,kind,amount,method,reason,actor_id)
 values(p_id,ord.organization_id,ord.location_id,p_order,p_kind,p_amount,p_method,p_reason,auth.uid());
 perform private.audit(ord.organization_id,'inventory.'||p_kind,p_id::text);
end $$;
create function public.fulfill_stock(p_order uuid,p_action text) returns void
language plpgsql security definer set search_path = '' as $$
declare ord public.stock_orders;net bigint;
begin
 select * into ord from public.stock_orders where id=p_order for update;
 perform private.assert_access(ord.organization_id,ord.location_id,'inventory');
 if p_action not in ('delivered','cancelled') then raise exception 'invalid_action';end if;
 if ord.state=p_action then return;end if;
 if ord.state<>'reserved' then raise exception 'invalid_order_state';end if;
 select coalesce(sum(case kind when 'payment' then amount else -amount end),0) into net from public.stock_transactions where order_id=p_order;
 if p_action='delivered' and net<ord.unit_price*ord.quantity then raise exception 'payment_required';end if;
 perform 1 from public.stock_levels where location_id=ord.location_id and variant_id=ord.variant_id for update;
 update public.stock_levels set reserved=reserved-ord.quantity,on_hand=on_hand-case when p_action='delivered' then ord.quantity else 0 end where location_id=ord.location_id and variant_id=ord.variant_id;
 if p_action='delivered' then
  insert into public.stock_movements(id,organization_id,location_id,variant_id,delta,kind,reason,order_id,actor_id)
  values(gen_random_uuid(),ord.organization_id,ord.location_id,ord.variant_id,-ord.quantity,'delivery','Order delivery',ord.id,auth.uid());
 end if;
 update public.stock_orders set state=p_action where id=p_order;
 perform private.audit(ord.organization_id,'inventory.'||p_action,p_order::text);
end $$;
create function public.return_stock(p_id uuid,p_order uuid,p_quantity integer,p_reason text) returns void
language plpgsql security definer set search_path = '' as $$
declare ord public.stock_orders;existing public.stock_movements;
begin
 select * into ord from public.stock_orders where id=p_order for update;
 perform private.assert_access(ord.organization_id,ord.location_id,'inventory');
 select * into existing from public.stock_movements where id=p_id;
 if existing.id is not null then
  if existing.order_id<>p_order or existing.delta<>p_quantity or existing.kind<>'return' then raise exception 'idempotency_conflict';end if;return;
 end if;
 if ord.state<>'delivered' or p_quantity<1 or p_quantity>ord.quantity-ord.returned then raise exception 'invalid_return';end if;
 update public.stock_levels set on_hand=on_hand+p_quantity where location_id=ord.location_id and variant_id=ord.variant_id;
 update public.stock_orders set returned=returned+p_quantity where id=p_order;
 insert into public.stock_movements(id,organization_id,location_id,variant_id,delta,kind,reason,order_id,actor_id)
 values(p_id,ord.organization_id,ord.location_id,ord.variant_id,p_quantity,'return',p_reason,ord.id,auth.uid());
 perform private.audit(ord.organization_id,'inventory.returned',p_id::text);
end $$;
create function public.transfer_stock(p_id uuid,p_org uuid,p_from uuid,p_to uuid,p_variant uuid,p_quantity integer) returns void
language plpgsql security definer set search_path = '' as $$
declare existing public.stock_movements;
begin
 perform private.assert_access(p_org,p_from,'inventory');perform private.assert_access(p_org,p_to,'inventory');
 if p_from=p_to or p_quantity<1 or p_quantity>10000 then raise exception 'invalid_transfer';end if;
 perform pg_advisory_xact_lock(hashtextextended(p_id::text,7));
 select * into existing from public.stock_movements where transfer_id=p_id and kind='transfer_out';
 if existing.id is not null then
  if existing.organization_id<>p_org or existing.location_id<>p_from or existing.variant_id<>p_variant or existing.delta<>-p_quantity
   or not exists(select 1 from public.stock_movements where transfer_id=p_id and location_id=p_to and kind='transfer_in') then raise exception 'idempotency_conflict';end if;return;
 end if;
 insert into public.stock_levels(organization_id,location_id,variant_id) values(p_org,p_from,p_variant),(p_org,p_to,p_variant) on conflict do nothing;
 -- Stable lock order also handles simultaneous transfers in opposite directions.
 perform 1 from public.stock_levels where variant_id=p_variant and location_id in (p_from,p_to) order by location_id for update;
 update public.stock_levels set on_hand=on_hand-p_quantity where location_id=p_from and variant_id=p_variant;
 update public.stock_levels set on_hand=on_hand+p_quantity where location_id=p_to and variant_id=p_variant;
 insert into public.stock_movements(id,organization_id,location_id,variant_id,delta,kind,reason,transfer_id,actor_id)
 values(gen_random_uuid(),p_org,p_from,p_variant,-p_quantity,'transfer_out','Location transfer',p_id,auth.uid()),(gen_random_uuid(),p_org,p_to,p_variant,p_quantity,'transfer_in','Location transfer',p_id,auth.uid());
 perform private.audit(p_org,'inventory.transferred',p_id::text);
end $$;
create function public.stock_order_balances(p_org uuid) returns table(id uuid,location_id uuid,variant_id uuid,quantity integer,unit_price integer,state text,returned integer,paid bigint,expires_at timestamptz)
language sql stable security invoker set search_path = '' as $$
 select o.id,o.location_id,o.variant_id,o.quantity,o.unit_price,o.state,o.returned,
 coalesce((select sum(case kind when 'payment' then amount else -amount end) from public.stock_transactions where order_id=o.id),0),o.expires_at
 from public.stock_orders o where organization_id=p_org order by created_at desc limit 200
$$;
revoke all on function public.create_variant(uuid,uuid,text,text,text,integer),public.adjust_stock(uuid,uuid,uuid,uuid,integer,text),public.reserve_stock(uuid,uuid,uuid,uuid,uuid,integer),public.stock_payment(uuid,uuid,text,integer,text,text),public.fulfill_stock(uuid,text),public.return_stock(uuid,uuid,integer,text),public.transfer_stock(uuid,uuid,uuid,uuid,uuid,integer),public.stock_order_balances(uuid) from public,anon;
grant execute on function public.create_variant(uuid,uuid,text,text,text,integer),public.adjust_stock(uuid,uuid,uuid,uuid,integer,text),public.reserve_stock(uuid,uuid,uuid,uuid,uuid,integer),public.stock_payment(uuid,uuid,text,integer,text,text),public.fulfill_stock(uuid,text),public.return_stock(uuid,uuid,integer,text),public.transfer_stock(uuid,uuid,uuid,uuid,uuid,integer),public.stock_order_balances(uuid) to authenticated;
