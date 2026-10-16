alter table public.dues add column void_reason text check(length(void_reason) between 3 and 200);
create function public.void_manual_due(p_due uuid,p_reason text) returns void
language plpgsql security definer set search_path = '' as $$
declare due public.dues;net bigint;
begin
 select * into due from public.dues where id=p_due for update;
 perform private.assert_access(due.organization_id,due.location_id,'finance');
 if due.provider_invoice_id is not null then raise exception 'provider_correction_required';end if;
 if due.voided then return;end if;
 select coalesce(sum(p.amount),0)-(select coalesce(sum(r.amount),0) from public.refunds r join public.payments q on q.id=r.payment_id where q.due_id=p_due) into net from public.payments p where p.due_id=p_due;
 if net<>0 then raise exception 'refund_required';end if;
 update public.dues set voided=true,void_reason=p_reason where id=p_due;
 perform private.audit(due.organization_id,'due.voided',p_due::text);
end $$;
create function public.archive_plan(p_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare plan public.membership_plans;
begin
 select * into plan from public.membership_plans where id=p_id;
 perform private.assert_access(plan.organization_id,plan.location_id,'finance');
 update public.membership_plans set active=false where id=p_id;
 perform private.audit(plan.organization_id,'plan.archived',p_id::text);
end $$;
revoke all on function public.void_manual_due(uuid,text),public.archive_plan(uuid) from public,anon;
grant execute on function public.void_manual_due(uuid,text),public.archive_plan(uuid) to authenticated;
