-- Service dates are local calendar dates, start inclusive and end exclusive.
-- Existing fees have no inferred coverage: a due date is not a service period.
alter table public.student_contracts
 add column provider text not null default 'stripe' check(provider in ('manual','stripe','square')),
 add column starts_on date,
 add column renews boolean not null default true,
 add column terms_version text,
 add column terms_text text,
 add column terms_accepted_at timestamptz,
 add column provider_status text,
 add column last_synced_at timestamptz,
 add column provider_period_end date,
 add column cancellation_received_at timestamptz,
 add column cancellation_effective_on date,
 add column cancellation_sync_pending boolean not null default false,
 add column discipline text;
alter table public.membership_plans drop constraint membership_plans_interval_check;
alter table public.membership_plans add constraint membership_plans_interval_check check(interval in ('month','once','enrolment'));
alter table public.locations add column payment_grace_days integer not null default 0 check(payment_grace_days between 0 and 30);
alter table public.dues
 add column service_period_start date,
 add column service_period_end date,
 add column collection_state text not null default 'open' check(collection_state in ('open','processing','action_required','failed','confirmed','disputed')),
 add constraint due_service_period check((service_period_start is null and service_period_end is null) or (service_period_start is not null and service_period_end is not null and service_period_end>service_period_start));
create unique index manual_contract_period on public.dues(contract_id,service_period_start) where contract_id is not null and provider_invoice_id is null and not voided;
create index dues_student_period on public.dues(organization_id,student_id,service_period_start,service_period_end) where not voided;

create table public.contract_notices (
 id uuid primary key default gen_random_uuid(),organization_id uuid not null,location_id uuid not null,contract_id uuid not null,
 kind text not null check(kind in ('end_of_period','immediate','withdrawal','pause','external')),
 received_at timestamptz not null default now(),effective_on date not null,reason text not null default '' check(length(reason)<=500),
 terms_version text,source text not null check(source in ('staff','payer','provider')),recorded_by uuid references auth.users(id),
 unique(organization_id,id),foreign key(organization_id,contract_id) references public.student_contracts(organization_id,id),
 foreign key(organization_id,location_id) references public.locations(organization_id,id)
);
create index notices_contract on public.contract_notices(contract_id,received_at);
create table public.access_exceptions (
 id uuid primary key,organization_id uuid not null,location_id uuid not null,student_id uuid not null,
 starts_on date not null,ends_on date not null check(ends_on>starts_on),discipline text not null,
 kind text not null check(kind in ('exception','trial','scholarship')),reason text not null check(length(trim(reason)) between 3 and 300),
 actor_id uuid not null references auth.users(id),created_at timestamptz not null default now(),revoked_at timestamptz,
 foreign key(organization_id,location_id,student_id) references public.students(organization_id,location_id,id)
);
create index exceptions_student_period on public.access_exceptions(student_id,starts_on,ends_on) where revoked_at is null;
create table public.payment_disputes (
 id uuid primary key default gen_random_uuid(),organization_id uuid not null,location_id uuid not null,payment_id uuid not null,
 provider text not null check(provider in ('stripe','square')),environment text not null default 'sandbox' check(environment='sandbox'),
 account_id text not null,external_id text not null,amount integer not null check(amount>0),
 status text not null check(status in ('open','won','lost')),updated_at timestamptz not null default now(),
 unique(provider,environment,account_id,external_id),foreign key(organization_id,payment_id) references public.payments(organization_id,id),
 foreign key(organization_id,location_id) references public.locations(organization_id,id)
);
create index disputes_payment on public.payment_disputes(payment_id);
create table public.billing_incidents (
 id uuid primary key default gen_random_uuid(),organization_id uuid not null,location_id uuid not null,student_id uuid not null,
 kind text not null check(kind in ('overdue','no_plan','no_coverage','sync_stale','payment_failed','action_required','processing','disputed','cancellation','attendance')),
 subject text not null,opened_at timestamptz not null default now(),last_seen_at timestamptz not null default now(),resolved_at timestamptz,
 acknowledged_at timestamptz,acknowledged_by uuid references auth.users(id),contact_note text check(length(contact_note)<=500),
 unique(organization_id,kind,subject),foreign key(organization_id,location_id,student_id) references public.students(organization_id,location_id,id)
);
create index incidents_location_open on public.billing_incidents(organization_id,location_id,opened_at) where resolved_at is null;
create table public.attendance_access_checks (
 organization_id uuid not null,location_id uuid not null,session_id uuid not null,student_id uuid not null,
 decision text not null check(decision in ('allowed','grace','review','blocked')),reason text not null,
 checked_at timestamptz not null default now(),valid_until date,
 primary key(organization_id,session_id,student_id),
 foreign key(organization_id,session_id,student_id) references public.attendance_records(organization_id,session_id,student_id)
);

alter table public.contract_notices enable row level security;
alter table public.access_exceptions enable row level security;
alter table public.payment_disputes enable row level security;
alter table public.billing_incidents enable row level security;
alter table public.attendance_access_checks enable row level security;
create policy notices_finance on public.contract_notices for select to authenticated using(private.can_access(organization_id,location_id,'finance'));
create policy exceptions_finance on public.access_exceptions for select to authenticated using(private.can_access(organization_id,location_id,'finance'));
create policy disputes_finance on public.payment_disputes for select to authenticated using(private.can_access(organization_id,location_id,'finance'));
create policy incidents_finance on public.billing_incidents for select to authenticated using(private.can_access(organization_id,location_id,'finance'));
create policy attendance_checks_read on public.attendance_access_checks for select to authenticated using(private.can_access(organization_id,location_id,'attendance'));
grant select on public.contract_notices,public.access_exceptions,public.payment_disputes,public.billing_incidents,public.attendance_access_checks to authenticated;
grant select,insert,update on public.contract_notices,public.access_exceptions,public.payment_disputes,public.billing_incidents to service_role;

create function private.due_net(p_due uuid,p_at timestamptz default 'infinity') returns bigint
language sql stable security definer set search_path='' as $$
 select coalesce(sum(greatest(0,p.amount-(
  coalesce((select sum(r.amount) from public.refunds r where r.payment_id=p.id),0)+
  coalesce((select sum(d.amount) from public.payment_disputes d where d.payment_id=p.id and d.status in ('open','lost')),0)))),0)
 from public.payments p where p.due_id=p_due and p.paid_at<=p_at
$$;
create function private.student_position(p_student uuid,p_at timestamptz default now(),p_discipline text default null) returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare s public.students;c public.student_contracts;loc public.locations;day date;covered public.dues;permit public.access_exceptions;
 debt bigint;oldest date;financial text;access text='review';why text='no_plan';until_date date;grace integer;
begin
 select * into s from public.students where id=p_student;
 if s.id is null then return null;end if;
 select * into loc from public.locations where id=s.location_id;
 day=(p_at at time zone loc.timezone)::date;grace=loc.payment_grace_days;
 select * into c from public.student_contracts where student_id=s.id and organization_id=s.organization_id and plan_id in (select id from public.membership_plans where interval<>'enrolment') order by (status<>'cancelled') desc,created_at desc,id limit 1;
 select coalesce(sum(greatest(0,d.amount-private.due_net(d.id))),0),min(d.due_on) filter(where d.amount>private.due_net(d.id)) into debt,oldest
 from public.dues d where d.student_id=s.id and not d.voided and d.due_on<day;
 select d.* into covered from public.dues d where d.student_id=s.id and not d.voided
 and d.service_period_start<=day and d.service_period_end>day and private.due_net(d.id,p_at)>=d.amount
 and (p_discipline is null or coalesce((select discipline from public.student_contracts where id=d.contract_id),s.discipline)=p_discipline)
 order by d.service_period_end desc limit 1;
 select * into permit from public.access_exceptions e where e.student_id=s.id and e.revoked_at is null and e.starts_on<=day and e.ends_on>day
 and (p_discipline is null or e.discipline=p_discipline) order by e.ends_on desc limit 1;
 financial=case when debt>0 then 'overdue' else 'current' end;
 if exists(select 1 from public.payment_disputes d join public.payments p on p.id=d.payment_id join public.dues f on f.id=p.due_id where f.student_id=s.id and d.status in ('open','lost')) then financial='disputed';end if;
 if not s.active then access='blocked';why='inactive';
 elsif permit.id is not null then access='allowed';why=permit.kind;until_date=permit.ends_on;
 elsif c.id is not null and c.provider<>'manual' and (c.last_synced_at is null or c.last_synced_at<now()-interval '24 hours') then why='sync_stale';
 elsif covered.id is not null then access='allowed';why='covered';until_date=covered.service_period_end;
 elsif financial='disputed' then why='disputed';
 elsif c.id is null then why='no_plan';
 elsif c.provider<>'manual' and (c.last_synced_at is null or c.last_synced_at<now()-interval '24 hours') then why='sync_stale';
 elsif c.cancellation_effective_on is not null and day>=c.cancellation_effective_on then access='blocked';why='ended';
 elsif exists(select 1 from public.dues d where d.student_id=s.id and not d.voided and d.service_period_start<=day and d.service_period_end>day and d.collection_state in ('processing','action_required','failed')) then
  select d.collection_state into why from public.dues d where d.student_id=s.id and not d.voided and d.service_period_start<=day and d.service_period_end>day order by d.created_at desc limit 1;
 elsif exists(select 1 from public.dues d where d.student_id=s.id and not d.voided and d.service_period_start<=day and d.service_period_end>day) then
  access='blocked';why='unpaid';
  if grace>0 then
   select least(d.service_period_end,d.due_on+grace+1) into until_date from public.dues d where d.student_id=s.id and not d.voided and d.service_period_start<=day and d.service_period_end>day and day<=d.due_on+grace and (p_discipline is null or coalesce((select discipline from public.student_contracts where id=d.contract_id),s.discipline)=p_discipline) order by d.service_period_end desc limit 1;
   if until_date is not null then access='grace';why='grace';end if;
  end if;
 else why='no_coverage';end if;
 return jsonb_build_object('student_id',s.id,'decision',access,'reason',why,'valid_until',until_date,'financial_state',financial,'overdue_amount',debt,'oldest_due_on',oldest,
  'cancellation_received_at',c.cancellation_received_at,'cancellation_effective_on',c.cancellation_effective_on,'last_synced_at',c.last_synced_at,
  'sync_stale',c.id is not null and c.provider<>'manual' and (c.last_synced_at is null or c.last_synced_at<now()-interval '24 hours'),
  'contract_id',c.id,'provider',c.provider,'local_date',day);
end $$;

create function public.student_financial_position(p_student uuid,p_at timestamptz default now()) returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare s public.students;
begin
 select * into s from public.students where id=p_student;
 perform private.assert_access(s.organization_id,s.location_id,'finance',false);
 return private.student_position(p_student,p_at);
end $$;
create function public.student_access_status(p_org uuid,p_students uuid[],p_at timestamptz default now(),p_discipline text default null)
returns table(student_id uuid,decision text,reason text,valid_until date,cancellation_on date)
language plpgsql stable security definer set search_path='' as $$
begin
 if cardinality(p_students)>500 then raise exception 'too_many_students';end if;
 return query select s.id,pos->>'decision',case when pos->>'reason' in ('covered','exception','trial','scholarship','inactive','ended','grace') then pos->>'reason' else 'reception' end,
 (pos->>'valid_until')::date,(pos->>'cancellation_effective_on')::date
 from public.students s cross join lateral (select private.student_position(s.id,p_at,p_discipline) pos) p
 where s.organization_id=p_org and s.id=any(p_students) and private.can_access(s.organization_id,s.location_id,'attendance');
end $$;

create function private.sync_student_incidents(p_student uuid) returns void language plpgsql security definer set search_path='' as $$
declare s public.students;pos jsonb;k text;active_kinds text[]='{}';
begin
 select * into s from public.students where id=p_student;pos=private.student_position(p_student);
 if s.id is null then return;end if;
 if (pos->>'overdue_amount')::bigint>0 then active_kinds=array_append(active_kinds,'overdue');end if;
 if pos->>'financial_state'='disputed' then active_kinds=array_append(active_kinds,'disputed');end if;
 if (pos->>'sync_stale')::boolean then active_kinds=array_append(active_kinds,'sync_stale');end if;
 if pos->>'cancellation_received_at' is not null and exists(select 1 from public.student_contracts c where c.id=(pos->>'contract_id')::uuid and (c.cancellation_sync_pending or c.cancellation_effective_on>(pos->>'local_date')::date)) then active_kinds=array_append(active_kinds,'cancellation');end if;
 if s.active and pos->>'reason' in ('no_plan','no_coverage','unpaid','ended','failed','action_required','processing') then
  active_kinds=array_append(active_kinds,case pos->>'reason' when 'unpaid' then 'no_coverage' when 'ended' then 'no_coverage' when 'failed' then 'payment_failed' else pos->>'reason' end);
 end if;
 foreach k in array active_kinds loop
  insert into public.billing_incidents(organization_id,location_id,student_id,kind,subject) values(s.organization_id,s.location_id,s.id,k,s.id::text)
  on conflict(organization_id,kind,subject) do update set last_seen_at=now(),resolved_at=null;
 end loop;
 update public.billing_incidents set resolved_at=now() where student_id=s.id and kind<>'attendance' and resolved_at is null and not(kind=any(active_kinds));
end $$;
create function public.refresh_billing_attention(p_org uuid,p_location uuid) returns void language plpgsql security definer set search_path='' as $$
declare s record;
begin
 perform private.assert_access(p_org,p_location,'finance',false);
 -- A location has at most 500 active pupils; archived pupils with debt are included.
 for s in select id from public.students where organization_id=p_org and location_id=p_location loop perform private.sync_student_incidents(s.id);end loop;
end $$;
create function public.acknowledge_billing_incident(p_id uuid,p_note text default '') returns void language plpgsql security definer set search_path='' as $$
declare i public.billing_incidents;
begin
 select * into i from public.billing_incidents where id=p_id;
 perform private.assert_access(i.organization_id,i.location_id,'finance',false);
 if length(p_note)>500 then raise exception 'invalid_note';end if;
 update public.billing_incidents set acknowledged_at=now(),acknowledged_by=auth.uid(),contact_note=p_note where id=p_id;
 perform private.audit(i.organization_id,'billing_incident.acknowledged',p_id::text);
end $$;

create function private.check_attendance_access() returns trigger language plpgsql security definer set search_path='' as $$
declare pos jsonb;session public.class_sessions;
begin
 if not new.present then
  update public.billing_incidents set resolved_at=now() where organization_id=new.organization_id and kind='attendance' and subject=new.session_id::text||'/'||new.student_id::text;
  return new;
 end if;
 if tg_op='UPDATE' and old.present then return new;end if;
 select * into session from public.class_sessions where id=new.session_id;
 pos=private.student_position(new.student_id,session.starts_at,session.discipline);
 insert into public.attendance_access_checks(organization_id,location_id,session_id,student_id,decision,reason,valid_until)
 values(new.organization_id,new.location_id,new.session_id,new.student_id,pos->>'decision',case when pos->>'decision'='allowed' then 'covered' else 'reception' end,(pos->>'valid_until')::date)
 on conflict(organization_id,session_id,student_id) do update set decision=excluded.decision,reason=excluded.reason,valid_until=excluded.valid_until,checked_at=now();
 if pos->>'decision' in ('review','blocked') then
  insert into public.billing_incidents(organization_id,location_id,student_id,kind,subject)
  values(new.organization_id,new.location_id,new.student_id,'attendance',new.session_id::text||'/'||new.student_id::text)
  on conflict(organization_id,kind,subject) do update set resolved_at=null,last_seen_at=now();
 end if;
 return new;
end $$;
create trigger attendance_coverage after insert or update of present on public.attendance_records for each row execute function private.check_attendance_access();

create function public.grant_access_exception(p_id uuid,p_student uuid,p_start date,p_end date,p_kind text,p_reason text) returns uuid
language plpgsql security definer set search_path='' as $$
declare s public.students;e public.access_exceptions;
begin
 select * into s from public.students where id=p_student;perform private.assert_access(s.organization_id,s.location_id,'finance');
 if p_end<=p_start or p_end>p_start+366 then raise exception 'invalid_period';end if;
 select * into e from public.access_exceptions where id=p_id;
 if e.id is not null then
  if e.student_id<>p_student or e.starts_on<>p_start or e.ends_on<>p_end or e.kind<>p_kind or e.reason<>p_reason then raise exception 'idempotency_conflict';end if;return p_id;
 end if;
 insert into public.access_exceptions(id,organization_id,location_id,student_id,starts_on,ends_on,discipline,kind,reason,actor_id)
 values(p_id,s.organization_id,s.location_id,s.id,p_start,p_end,s.discipline,p_kind,p_reason,auth.uid());
 perform private.audit(s.organization_id,'access.exception_granted',p_id::text);perform private.sync_student_incidents(s.id);return p_id;
end $$;
create function public.revoke_access_exception(p_id uuid) returns void language plpgsql security definer set search_path='' as $$
declare e public.access_exceptions;
begin
 select * into e from public.access_exceptions where id=p_id;perform private.assert_access(e.organization_id,e.location_id,'finance');
 update public.access_exceptions set revoked_at=coalesce(revoked_at,now()) where id=p_id;
 perform private.audit(e.organization_id,'access.exception_revoked',p_id::text);perform private.sync_student_incidents(e.student_id);
end $$;
create function public.set_payment_grace(p_location uuid,p_days integer) returns void language plpgsql security definer set search_path='' as $$
declare org uuid;
begin
 select organization_id into org from public.locations where id=p_location;perform private.assert_access(org,null,'settings');
 update public.locations set payment_grace_days=p_days where id=p_location;perform private.audit(org,'billing.grace_changed',p_location::text);
end $$;

create function public.create_student_contract(p_id uuid,p_plan uuid,p_student uuid,p_payer_name text,p_payer_email text,p_start date,p_terms text,p_provider text default 'manual') returns uuid
language plpgsql security definer set search_path='' as $$
declare plan public.membership_plans;s public.students;payer uuid;account text;existing public.student_contracts;
begin
 select * into plan from public.membership_plans where id=p_plan;perform private.assert_access(plan.organization_id,plan.location_id,'finance');
 select * into s from public.students where id=p_student and organization_id=plan.organization_id and location_id=plan.location_id and active;
 if s.id is null or not plan.active or p_start is null or length(trim(coalesce(p_terms,''))) not between 10 and 5000 or p_provider not in ('manual','stripe','square') then raise exception 'invalid_contract';end if;
 perform pg_advisory_xact_lock(hashtextextended(p_student::text,4));
 select * into existing from public.student_contracts where id=p_id;
 if existing.id is not null then
  if existing.plan_id<>p_plan or existing.student_id<>p_student or existing.starts_on<>p_start or existing.terms_text<>p_terms or existing.provider<>p_provider then raise exception 'idempotency_conflict';end if;return p_id;
 end if;
 account='manual:'||plan.organization_id::text;
 if p_provider='stripe' then
  select account_id into account from public.payment_connections where billing_entity_id=plan.billing_entity_id and charges_enabled and environment='sandbox';
  if account is null then raise exception 'stripe_not_connected';end if;
 elsif p_provider='square' then raise exception 'square_not_connected';end if;
 insert into public.payers(organization_id,location_id,name,email) values(plan.organization_id,plan.location_id,trim(p_payer_name),nullif(lower(trim(p_payer_email)),'')) returning id into payer;
 insert into public.student_contracts(id,organization_id,location_id,student_id,plan_id,payer_id,amount,account_id,provider,starts_on,renews,terms_version,terms_text,terms_accepted_at,status,discipline)
 values(p_id,plan.organization_id,plan.location_id,s.id,plan.id,payer,plan.amount,account,p_provider,p_start,plan.interval='month',p_id::text,p_terms,case when p_provider='manual' then now() end,case when p_provider='manual' then 'active' else 'pending' end,s.discipline);
 if plan.interval='once' and p_provider='manual' then perform public.create_service_due(gen_random_uuid(),p_id,p_start,(p_start+interval '1 month')::date,p_start);end if;
 perform private.audit(plan.organization_id,'contract.created',p_id::text);perform private.sync_student_incidents(s.id);return p_id;
end $$;
create function private.period_boundary(p_start date,p_month integer) returns date language sql immutable set search_path='' as $$select (p_start+make_interval(months=>p_month))::date$$;
create function public.create_service_due(p_id uuid,p_contract uuid,p_start date,p_end date,p_due date) returns uuid
language plpgsql security definer set search_path='' as $$
declare c public.student_contracts;plan public.membership_plans;existing public.dues;
begin
 select * into c from public.student_contracts where id=p_contract for update;perform private.assert_access(c.organization_id,c.location_id,'finance');
 select * into plan from public.membership_plans where id=c.plan_id;
 if p_start is null or p_end is null or c.provider<>'manual' or c.terms_accepted_at is null or p_start<c.starts_on or p_end<=p_start or p_end>p_start+366 or p_due is null then raise exception 'invalid_period';end if;
 if plan.interval='once' and (p_end<>(p_start+interval '1 month')::date or exists(select 1 from public.dues where contract_id=c.id and id<>p_id and not voided)) then raise exception 'one_off_period_exists';end if;
 if c.cancellation_effective_on is not null and p_start>=c.cancellation_effective_on then raise exception 'contract_ended';end if;
 if exists(select 1 from public.dues where contract_id=c.id and not voided and id<>p_id and service_period_start<p_end and service_period_end>p_start) then raise exception 'period_overlap';end if;
 select * into existing from public.dues where id=p_id;
 if existing.id is not null then
  if existing.contract_id<>p_contract or existing.service_period_start<>p_start or existing.service_period_end<>p_end or existing.due_on<>p_due then raise exception 'idempotency_conflict';end if;return p_id;
 end if;
 insert into public.dues(id,organization_id,location_id,student_id,billing_entity_id,concept,amount,due_on,contract_id,service_period_start,service_period_end)
 values(p_id,c.organization_id,c.location_id,c.student_id,plan.billing_entity_id,plan.name,c.amount,p_due,c.id,case when plan.interval<>'enrolment' then p_start end,case when plan.interval<>'enrolment' then p_end end);
 perform private.audit(c.organization_id,'service_period.created',p_id::text);perform private.sync_student_incidents(c.student_id);return p_id;
end $$;

create function private.receive_cancellation(p_contract uuid,p_id uuid,p_kind text,p_effective date,p_reason text,p_source text) returns public.contract_notices
language plpgsql security definer set search_path='' as $$
declare c public.student_contracts;notice public.contract_notices;day date;effective date;
begin
 select * into c from public.student_contracts where id=p_contract for update;
 select (now() at time zone timezone)::date into day from public.locations where id=c.location_id;
 select * into notice from public.contract_notices where id=p_id;
 if notice.id is not null then
  if notice.contract_id<>p_contract or notice.kind<>p_kind or notice.reason<>p_reason then raise exception 'idempotency_conflict';end if;return notice;
 end if;
 if c.id is null or p_kind not in ('end_of_period','immediate','withdrawal','pause','external') then raise exception 'invalid_notice';end if;
 if p_kind='end_of_period' then
  select greatest(day,coalesce(c.provider_period_end,day),coalesce(max(service_period_end),day)) into effective from public.dues where contract_id=c.id and service_period_start<=day and service_period_end>day and not voided;
 else effective=coalesce(p_effective,day);end if;
 if effective<day and p_source<>'provider' then raise exception 'invalid_effective_date';end if;
 insert into public.contract_notices(id,organization_id,location_id,contract_id,kind,effective_on,reason,terms_version,source,recorded_by)
 values(p_id,c.organization_id,c.location_id,c.id,p_kind,effective,p_reason,c.terms_version,p_source,auth.uid()) returning * into notice;
 update public.student_contracts set renews=false,cancellation_received_at=coalesce(cancellation_received_at,notice.received_at),
 cancellation_effective_on=least(coalesce(cancellation_effective_on,effective),effective),cancellation_sync_pending=provider<>'manual' and (stripe_subscription_id is not null or exists(select 1 from public.billing_operations o where o.target_id=c.id and o.kind='tuition_checkout')),
 status=case when provider<>'manual' and stripe_subscription_id is null and not exists(select 1 from public.billing_operations o where o.target_id=c.id and o.kind='tuition_checkout') then 'cancelled' else status end
 where id=c.id;
 -- A valid notice stops new obligations. Earlier obligations and paid service remain intact.
 perform private.audit(c.organization_id,'contract.cancellation_received',notice.id::text);perform private.sync_student_incidents(c.student_id);return notice;
end $$;
create function public.communicate_cancellation(p_contract uuid,p_id uuid,p_kind text,p_effective date default null,p_reason text default '') returns public.contract_notices
language plpgsql security definer set search_path='' as $$
declare c public.student_contracts;
begin
 select * into c from public.student_contracts where id=p_contract;perform private.assert_access(c.organization_id,c.location_id,'finance',false);
 return private.receive_cancellation(p_contract,p_id,p_kind,p_effective,p_reason,'staff');
end $$;

revoke all on function private.due_net(uuid,timestamptz),private.student_position(uuid,timestamptz,text),private.sync_student_incidents(uuid),private.check_attendance_access(),private.period_boundary(date,integer),private.receive_cancellation(uuid,uuid,text,date,text,text) from public,anon,authenticated;
revoke all on function public.student_financial_position(uuid,timestamptz),public.student_access_status(uuid,uuid[],timestamptz,text),public.refresh_billing_attention(uuid,uuid),public.acknowledge_billing_incident(uuid,text),public.grant_access_exception(uuid,uuid,date,date,text,text),public.revoke_access_exception(uuid),public.set_payment_grace(uuid,integer),public.create_student_contract(uuid,uuid,uuid,text,text,date,text,text),public.create_service_due(uuid,uuid,date,date,date),public.communicate_cancellation(uuid,uuid,text,date,text) from public,anon;
grant execute on function public.student_financial_position(uuid,timestamptz),public.student_access_status(uuid,uuid[],timestamptz,text),public.refresh_billing_attention(uuid,uuid),public.acknowledge_billing_incident(uuid,text),public.grant_access_exception(uuid,uuid,date,date,text,text),public.revoke_access_exception(uuid),public.set_payment_grace(uuid,integer),public.create_student_contract(uuid,uuid,uuid,text,text,date,text,text),public.create_service_due(uuid,uuid,date,date,date),public.communicate_cancellation(uuid,uuid,text,date,text) to authenticated;
