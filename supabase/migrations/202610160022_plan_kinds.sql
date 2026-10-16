alter table public.student_contracts add column billing_kind text not null default 'month' check(billing_kind in ('month','once','enrolment'));
update public.student_contracts c set billing_kind=p.interval from public.membership_plans p where p.id=c.plan_id;
drop index public.active_contract;
create unique index active_contract on public.student_contracts(organization_id,student_id) where status<>'cancelled' and billing_kind<>'enrolment';
create function private.set_contract_kind() returns trigger language plpgsql set search_path='' as $$
begin
 select interval into new.billing_kind from public.membership_plans where id=new.plan_id;
 if new.provider<>'manual' and new.billing_kind<>'month' then raise exception 'one_off_online_not_available';end if;
 return new;
end $$;
create trigger contract_kind before insert on public.student_contracts for each row execute function private.set_contract_kind();
revoke all on function private.set_contract_kind() from public,anon,authenticated;

-- An enrolment fee never grants training access and can coexist with the membership.
create function public.create_enrolment(p_id uuid,p_plan uuid,p_student uuid,p_payer_name text,p_payer_email text,p_terms text) returns uuid language plpgsql security definer set search_path='' as $$
declare plan public.membership_plans;start_date date;
begin
 select * into plan from public.membership_plans where id=p_plan;perform private.assert_access(plan.organization_id,plan.location_id,'finance');
 if plan.interval<>'enrolment' then raise exception 'invalid_enrolment_plan';end if;
 select (now() at time zone timezone)::date into start_date from public.locations where id=plan.location_id;
 perform public.create_student_contract(p_id,p_plan,p_student,p_payer_name,p_payer_email,start_date,p_terms,'manual');
 if not exists(select 1 from public.dues where contract_id=p_id) then
  insert into public.dues(id,organization_id,location_id,student_id,billing_entity_id,concept,amount,due_on,contract_id)
  values(gen_random_uuid(),plan.organization_id,plan.location_id,p_student,plan.billing_entity_id,plan.name,plan.amount,start_date,p_id);
 end if;
 return p_id;
end $$;
revoke all on function public.create_enrolment(uuid,uuid,uuid,text,text,text) from public,anon;
grant execute on function public.create_enrolment(uuid,uuid,uuid,text,text,text) to authenticated;
