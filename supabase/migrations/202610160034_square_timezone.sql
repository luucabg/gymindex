-- Freeze the academy timezone, rather than the Sandbox location default.
create or replace function public.prepare_square_checkout(p_hash text,p_terms text,p_recurring boolean) returns jsonb language plpgsql security definer set search_path='' as $$
declare l public.payer_links;c public.student_contracts;a public.payer_checkout_attempts;b public.square_contracts;op uuid;request jsonb;day date;
begin
 l=private.payer_link(p_hash);select * into c from public.student_contracts where id=l.contract_id for update;
 select * into b from public.square_contracts where contract_id=c.id;
 select (now() at time zone timezone)::date into day from public.locations where id=c.location_id;
 if c.provider<>'square' or c.status<>'pending' or c.cancellation_received_at is not null or c.terms_version is distinct from p_terms or (c.billing_kind='month' and not p_recurring) then raise exception 'checkout_not_allowed';end if;
 if not exists(select 1 from public.square_connections where billing_entity_id=b.billing_entity_id and status='connected') then raise exception 'square_not_connected';end if;
 select * into a from public.payer_checkout_attempts where contract_id=c.id and status<>'expired';
 if a.id is null then
  if c.starts_on<day then raise exception 'contract_start_expired';end if;
  request=jsonb_build_object('contract',c.id,'entity',b.billing_entity_id,'merchant',b.merchant_id,'location',b.square_location_id,'amount',c.amount,'currency',c.currency,'kind',c.billing_kind,'start',c.starts_on,'timezone',(select timezone from public.locations where id=c.location_id),'plan',(select name from public.membership_plans where id=c.plan_id),'name',(select name from public.payers where id=c.payer_id),'email',(select email from public.payers where id=c.payer_id));
  insert into public.billing_operations(organization_id,location_id,actor_id,kind,target_id,request)
  values(c.organization_id,c.location_id,l.created_by,'tuition_checkout',c.id,jsonb_build_object('provider','square','amount',c.amount)) returning id into op;
  insert into public.payer_checkout_attempts(id,contract_id) values(op,c.id) returning * into a;
  insert into private.square_checkout_requests(operation_id,contract_id,snapshot) values(op,c.id,request);
 end if;
 if a.status='complete' then raise exception 'checkout_already_complete';end if;
 if a.created_at<now()-interval '23 hours' then raise exception 'reconciliation_required';end if;
 update public.student_contracts set terms_accepted_at=coalesce(terms_accepted_at,now()) where id=c.id;
 return jsonb_build_object('operation',a.id,'entity',b.billing_entity_id,'location',b.square_location_id,'merchant',b.merchant_id);
end $$;
