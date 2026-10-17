-- Payment links report this contract, never coverage bought through a different plan.
create or replace function public.payer_offer(p_hash text) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare l public.payer_links;c public.student_contracts;plan public.membership_plans;completed boolean;paid boolean;covered_until date;day date;next_on date;
begin
 l=private.payer_link(p_hash);select * into c from public.student_contracts where id=l.contract_id;
 select * into plan from public.membership_plans where id=c.plan_id;select (now() at time zone timezone)::date into day from public.locations where id=c.location_id;
 select max(service_period_end) into covered_until from public.dues where contract_id=c.id and not voided and service_period_start<=day and service_period_end>day and private.due_net(id)>=amount;
 if c.renews and c.cancellation_received_at is null then select min(private.period_boundary(c.starts_on,m)) into next_on from generate_series(1,120) m where private.period_boundary(c.starts_on,m)>day;end if;
 completed=exists(select 1 from public.payer_checkout_attempts where contract_id=c.id and status='complete');
 paid=exists(select 1 from public.dues where contract_id=c.id and not voided and private.due_net(id)>=amount);
 return jsonb_build_object('academy',(select name from public.organizations where id=c.organization_id),'location',(select name from public.locations where id=c.location_id),
 'recipient',(select name from public.billing_entities where id=plan.billing_entity_id),'starts_on',c.starts_on,'renews',c.renews,
 'plan',plan.name,'amount',c.amount,'currency',c.currency,'interval',plan.interval,'terms',c.terms_text,'terms_version',c.terms_version,'provider',c.provider,
 'state',case when c.cancellation_received_at is not null then 'cancellation' when c.billing_kind='enrolment' and paid then 'paid' when c.billing_kind<>'enrolment' and covered_until is not null then 'covered' when completed then 'pending' else 'unconfirmed' end,
 'coverage_end',case when c.billing_kind='enrolment' then null else covered_until end,'cancellation_on',c.cancellation_effective_on,'cancellation_received_at',c.cancellation_received_at,
 'next_renewal_on',next_on,
 'can_pay',c.status='pending' and c.cancellation_received_at is null and c.provider<>'manual' and not completed,
 'can_verify',exists(select 1 from public.payers where id=c.payer_id and email is not null),
 'can_update_card',exists(select 1 from public.square_contracts where contract_id=c.id and subscription_id is not null) or c.stripe_subscription_id is not null,
 'expires_at',l.expires_at);
end $$;
