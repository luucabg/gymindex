-- Optional external references; product IDs remain the internal identity.
alter table public.product_variants alter column sku drop not null;
create or replace function public.create_variant(p_org uuid,p_id uuid,p_name text,p_variant text,p_sku text,p_price integer) returns uuid
language plpgsql security definer set search_path = '' as $$
declare code text=nullif(trim(p_sku),'');
begin
 perform private.assert_access(p_org,null,'settings');
 perform pg_advisory_xact_lock(hashtextextended(p_id::text,0));
 if exists(select 1 from public.product_variants where id=p_id) then
  if exists(select 1 from public.product_variants where id=p_id and (organization_id is distinct from p_org or name is distinct from p_name or variant is distinct from p_variant or sku is distinct from code or price is distinct from p_price)) then raise exception 'idempotency_conflict';end if;
  return p_id;
 end if;
 insert into public.product_variants(id,organization_id,name,variant,sku,price) values(p_id,p_org,p_name,p_variant,code,p_price);
 perform private.audit(p_org,'inventory.variant_created',p_id::text);return p_id;
end $$;

-- Product and opening stock succeed together, including after a lost response.
create function public.create_stock_product(p_org uuid,p_id uuid,p_name text,p_variant text,p_sku text,p_price integer,p_location uuid,p_quantity integer) returns uuid
language plpgsql security definer set search_path = '' as $$
declare existed boolean; opening public.stock_movements;
begin
 perform private.assert_access(p_org,null,'settings');
 if p_quantity is null or p_quantity<0 or p_quantity>10000 then raise exception 'invalid_quantity';end if;
 if p_quantity>0 then perform private.assert_access(p_org,p_location,'inventory');if p_location is null then raise exception 'location_required';end if;end if;
 perform pg_advisory_xact_lock(hashtextextended(p_id::text,0));
 select exists(select 1 from public.product_variants where id=p_id) into existed;
 perform public.create_variant(p_org,p_id,p_name,p_variant,p_sku,p_price);
 if existed then
  select * into opening from public.stock_movements where id=p_id;
  if (p_quantity=0 and opening.id is not null) or (p_quantity>0 and (opening.id is null or opening.delta is distinct from p_quantity or opening.location_id is distinct from p_location)) then raise exception 'idempotency_conflict';end if;
  return p_id;
 end if;
 if p_quantity>0 then perform public.adjust_stock(p_id,p_org,p_location,p_id,p_quantity,'Opening stock');end if;
 return p_id;
end $$;
revoke all on function public.create_stock_product(uuid,uuid,text,text,text,integer,uuid,integer) from public,anon;
grant execute on function public.create_stock_product(uuid,uuid,text,text,text,integer,uuid,integer) to authenticated;
