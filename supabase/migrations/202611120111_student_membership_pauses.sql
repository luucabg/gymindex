create table public.student_contract_pauses (
 id uuid primary key,
 organization_id uuid not null,
 contract_id uuid not null,
 starts_on date not null,
 resumes_on date,
 created_at timestamptz not null default now(),
 foreign key(organization_id,contract_id) references public.student_contracts(organization_id,id) on delete cascade,
 check(resumes_on is null or resumes_on>=starts_on)
);
create index student_pauses_contract on public.student_contract_pauses(contract_id,starts_on desc);
create index student_pauses_org on public.student_contract_pauses(organization_id,id);
alter table public.student_contract_pauses enable row level security;
revoke all on public.student_contract_pauses from public,anon,authenticated,service_role;

-- A closed window still suppresses billing for its skipped periods. A window
-- closed on its own start date was withdrawn before it began.
create function private.student_period_paused(p_contract uuid,p_start date,p_end date) returns boolean
language sql stable set search_path='' as $$
 select exists(select 1 from public.student_contract_pauses
  where contract_id=p_contract and starts_on<p_end
   and (resumes_on is null or (resumes_on>p_start and resumes_on>starts_on)));
$$;

create function private.student_pause(c public.student_contracts,day date) returns jsonb
language plpgsql stable set search_path='' as $$
declare pause public.student_contract_pauses; boundary date; earliest date;
begin
 if c.id is null or c.provider<>'manual' or c.billing_kind<>'month' or c.status<>'active'
  or not c.renews or c.cancellation_received_at is not null or c.terms_accepted_at is null
  or c.starts_on is null or c.starts_on>day then return null;end if;
 select * into pause from public.student_contract_pauses where contract_id=c.id
  and (resumes_on is null or (resumes_on>day and resumes_on>starts_on))
  order by starts_on desc,id limit 1;
 if pause.resumes_on is not null then
  return jsonb_build_object('state','resume_scheduled','date',pause.resumes_on,'id',pause.id);
 elsif pause.starts_on>day then
  return jsonb_build_object('state','scheduled','date',pause.starts_on,'id',pause.id);
 end if;
 earliest=day+1;
 if pause.id is null then
  select greatest(earliest,max(service_period_end)) into earliest from public.dues where contract_id=c.id and not voided;
 end if;
 select min(private.period_boundary(c.starts_on,m)) into boundary from generate_series(1,120) m
  where private.period_boundary(c.starts_on,m)>=earliest;
 if pause.id is not null then
  return jsonb_build_object('state','paused','date',pause.starts_on,'id',pause.id,'resume_on',boundary);
 end if;
 return case when boundary is not null then jsonb_build_object('state','available','date',boundary) end;
end $$;

create function public.change_student_pause(p_contract uuid,p_id uuid,p_action text,p_on date) returns void
language plpgsql security definer set search_path='' as $$
declare c public.student_contracts; previous public.student_contract_pauses; review jsonb; day date;
begin
 -- The fee generator and manual period creation lock this same contract.
 select * into c from public.student_contracts where id=p_contract for update;
 perform private.assert_access(c.organization_id,c.location_id,'settings');
 if p_id is null or p_on is null or p_action is null or p_action not in ('pause','undo','resume') then
  raise exception 'student_pause_unavailable';
 end if;
 if c.provider<>'manual' or c.billing_kind<>'month' or c.status<>'active' or not c.renews
  or c.cancellation_received_at is not null then raise exception 'student_pause_unavailable';end if;

 select * into previous from public.student_contract_pauses where id=p_id and contract_id=c.id;
 if (p_action='pause' and previous.starts_on=p_on and previous.resumes_on is null)
  or (p_action='undo' and previous.starts_on=p_on and previous.resumes_on=p_on)
  or (p_action='resume' and previous.starts_on<p_on and previous.resumes_on=p_on) then return;end if;

 select (now() at time zone timezone)::date into day from public.locations where id=c.location_id;
 review=private.student_pause(c,day);
 if p_action='pause' and review->>'state'='available' and (review->>'date')::date=p_on then
  insert into public.student_contract_pauses(id,organization_id,contract_id,starts_on)
   values(p_id,c.organization_id,c.id,p_on);
 elsif previous.id is not null and (review->>'id')::uuid=p_id and
  ((p_action='undo' and review->>'state'='scheduled' and (review->>'date')::date=p_on)
   or (p_action='resume' and review->>'state'='paused' and (review->>'resume_on')::date=p_on)) then
  update public.student_contract_pauses set resumes_on=p_on where id=p_id;
 else raise exception 'student_pause_changed';end if;
 perform private.audit(c.organization_id,'student_membership.'||p_action,p_id::text);
 perform private.sync_student_incidents(c.student_id);
end $$;

-- Only the financial view includes the renewal control and its reviewed date.
create or replace function public.student_financial_position(p_student uuid,p_at timestamptz default now()) returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare s public.students;c public.student_contracts;position jsonb;pause jsonb;
begin
 select * into s from public.students where id=p_student;
 perform private.assert_access(s.organization_id,s.location_id,'finance',false);
 position=private.student_position(p_student,p_at);
 select * into c from public.student_contracts where id=(position->>'contract_id')::uuid;
 pause=private.student_pause(c,(position->>'local_date')::date);
 if pause is not null then position=position||jsonb_build_object('pause',pause);end if;
 return position;
end $$;

create or replace function private.student_position(p_student uuid,p_at timestamptz default now(),p_discipline text default null) returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare result jsonb; opening public.student_opening_positions; day date;
begin
 result=private.student_position_before_opening(p_student,p_at,p_discipline);
 day=(result->>'local_date')::date;
 select * into opening from public.student_opening_positions where student_id=p_student;
 if opening.student_id is not null then
  if opening.coverage_revoked_at is null and day between opening.paid_from and opening.paid_through
   and (p_discipline is null or p_discipline=opening.discipline)
   and exists(select 1 from public.students where id=p_student and active)
   and result->>'reason' in ('no_plan','no_coverage','ended','sync_stale') then
   result=result||jsonb_build_object('decision','allowed','reason','covered','valid_until',opening.paid_through+1);
  end if;
  result=result||jsonb_build_object('opening',jsonb_build_object('source',opening.source,'plan',opening.previous_plan,'cutoff',opening.cutoff_on,
   'paid_from',opening.paid_from,'paid_through',opening.paid_through,'overdue_amount',opening.overdue_amount,'coverage_revoked',opening.coverage_revoked_at is not null));
 end if;
 if result->>'reason'='no_coverage' and private.student_period_paused((result->>'contract_id')::uuid,day,day+1) then
  result=result||jsonb_build_object('decision','blocked','reason','paused');
 end if;
 return result;
end $$;

-- Extend the current definitions. The migration fails if a prior definition
-- no longer has the expected insertion point.
do $$ declare definition text;needle text;
begin
 definition=pg_get_functiondef('public.prepare_billing_cycle_v3(uuid)'::regprocedure);
 needle='if not exists(select 1 from public.dues where contract_id=c.id and not voided and service_period_start<end_day and service_period_end>first_day) then';
 if position(needle in definition)=0 then raise exception 'billing_cycle_definition_changed';end if;
 execute replace(definition,needle,replace(needle,'if not exists','if not private.student_period_paused(c.id,first_day,end_day) and not exists'));

 definition=pg_get_functiondef('public.create_service_due(uuid,uuid,date,date,date)'::regprocedure);
 needle='if exists(select 1 from public.dues where contract_id=c.id and not voided and id<>p_id';
 if position(needle in definition)=0 then raise exception 'manual_due_definition_changed';end if;
 execute replace(definition,needle,'if private.student_period_paused(c.id,p_start,p_end) then raise exception ''student_pause_period'';end if;'||E'\n '||needle);

 definition=pg_get_functiondef('public.student_access_status(uuid,uuid[],timestamptz,text)'::regprocedure);
 needle='''inactive'',''ended'',''grace''';
 if position(needle in definition)=0 then raise exception 'student_access_definition_changed';end if;
 execute replace(definition,needle,needle||',''paused''');

 definition=pg_get_functiondef('private.student_price_context(uuid)'::regprocedure);
 needle='''renews'',c.renews';
 if position(needle in definition)=0 then raise exception 'student_price_definition_changed';end if;
 execute replace(definition,needle,needle||' and not private.student_period_paused(c.id,day,''infinity''::date)');

 definition=pg_get_functiondef('public.payer_offer(text)'::regprocedure);
 needle='if c.billing_kind<>''month'' then return result;end if;';
 if position(needle in definition)=0 then raise exception 'payer_offer_definition_changed';end if;
 execute replace(definition,needle,needle||$body$
 select (now() at time zone timezone)::date into day from public.locations where id=c.location_id;
 if c.provider='manual' and c.cancellation_received_at is null and private.student_period_paused(c.id,day,'infinity'::date) then
  return result||jsonb_build_object('pause',private.student_pause(c,day)-'id'-'resume_on','renews',false,'next_renewal_on',null);
 end if;
$body$);

 definition=pg_get_functiondef('private.export_organization_before_students(uuid,text,integer)'::regprocedure);
 needle='"student_contracts":[';
 if position(needle in definition)=0 then raise exception 'billing_export_definition_changed';end if;
 execute replace(definition,needle,'"student_contract_pauses":["id","organization_id","contract_id","starts_on","resumes_on","created_at"],'||needle);
end $$;

revoke all on function private.student_period_paused(uuid,date,date),private.student_pause(public.student_contracts,date) from public,anon,authenticated,service_role;
revoke all on function public.change_student_pause(uuid,uuid,text,date) from public,anon,authenticated,service_role;
grant execute on function public.change_student_pause(uuid,uuid,text,date) to authenticated;
