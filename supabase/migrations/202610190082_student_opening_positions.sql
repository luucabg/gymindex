-- Opening positions are source evidence, never card transactions or new contracts.
create table public.student_opening_positions (
 student_id uuid primary key,
 organization_id uuid not null, location_id uuid not null, source text not null, external_id text not null,
 cutoff_on date not null, previous_plan text not null check(length(previous_plan)<=100),
 currency text not null check(currency='EUR'), overdue_amount integer not null check(overdue_amount between 0 and 10000000),
 paid_from date, paid_through date, discipline text not null, due_id uuid,
 fingerprint text not null, created_at timestamptz not null default now(), recorded_by uuid not null references auth.users(id),
 legacy_renewal_stopped_at timestamptz not null,
 coverage_revoked_at timestamptz, coverage_revocation_reason text,
 constraint opening_paid_period check((paid_from is null and paid_through is null) or (paid_from is not null and paid_through is not null and paid_through>=paid_from and paid_through<paid_from+366)),
 foreign key(organization_id,location_id,student_id) references public.students(organization_id,location_id,id) on delete cascade,
 foreign key(organization_id,location_id,source,external_id) references public.student_import_rows(organization_id,location_id,source,external_id) on delete cascade,
 foreign key(organization_id,due_id) references public.dues(organization_id,id)
);
create index opening_positions_scope on public.student_opening_positions(organization_id,location_id);
alter table public.student_opening_positions enable row level security;
revoke all on public.student_opening_positions from public,anon,authenticated,service_role;
grant select on public.student_opening_positions to authenticated;
create policy opening_position_read on public.student_opening_positions for select to authenticated
 using(private.can_access(organization_id,location_id,'finance'));

create function public.import_student_opening(p_org uuid,p_location uuid,p_source text,p_cutoff date,p_rows jsonb,
 p_confirm boolean default false,p_names_reviewed boolean default false,p_legacy_stopped boolean default false,p_review_token text default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 base_rows jsonb; report jsonb; item jsonb; row jsonb; items jsonb='[]'; payload jsonb; prior public.student_opening_positions;
 source_key text=lower(trim(p_source)); fingerprint text; row_status text; target uuid; due uuid; day date;
 debt integer; paid_from date; paid_through date; cutoff_ok boolean; entity uuid; ready_count integer=0; existing_count integer=0;
 invalid_count integer=0; debt_total bigint=0; new_debt bigint=0; coverage_total integer=0; new_coverage integer=0;
 new_students integer=0; saved integer=0; token text; blocked text; base_result jsonb;
begin
 perform private.assert_access(p_org,p_location,'finance',coalesce(p_confirm,false));
 if p_rows is null or jsonb_typeof(p_rows)<>'array' or octet_length(p_rows::text)>262144
  or jsonb_array_length(p_rows) not between 1 and 250 then raise exception 'invalid_import';end if;
 -- Match save_student's lock so capacity, source IDs and retries are atomic.
 if p_confirm then perform 1 from public.locations where id=p_location and organization_id=p_org and active for update;end if;
 select (now() at time zone timezone)::date into day from public.locations where id=p_location and organization_id=p_org and active;
 if day is null then raise exception 'invalid_location';end if;
 cutoff_ok=p_cutoff is not null and p_cutoff between date '2000-01-01' and day;
 select billing_entity_id into entity from public.location_billing_entities where organization_id=p_org and location_id=p_location;
 if exists(select 1 from jsonb_array_elements(p_rows) r where jsonb_typeof(r)<>'object'
  or exists(select 1 from jsonb_object_keys(r) k where k not in ('line','external_id','name','discipline','grade','active','previous_plan','overdue_amount','paid_from','paid_through','currency'))) then raise exception 'invalid_import';end if;
 select jsonb_agg(r-'previous_plan'-'overdue_amount'-'paid_from'-'paid_through'-'currency') into base_rows from jsonb_array_elements(p_rows) r;
 report=public.import_students(p_org,p_location,p_source,base_rows,false,false);
 if p_confirm then
  for target in select (value->>'student_id')::uuid from jsonb_array_elements(report->'items') where value->>'student_id' is not null order by value->>'student_id' loop
   perform pg_advisory_xact_lock(hashtextextended(target::text,4));
  end loop;
 end if;
 for item in select value from jsonb_array_elements(report->'items') loop
  select value into row from jsonb_array_elements(p_rows) where value->>'line'=item->>'line' and value->>'external_id'=item->>'external_id' limit 1;
  row_status=item->>'status'; target=(item->>'student_id')::uuid; debt=null;paid_from=null;paid_through=null;fingerprint=null;
  if row_status in ('ready','existing') then
   if not coalesce(cutoff_ok,false) then row_status='invalid_cutoff';
   elsif coalesce(row->>'currency','')<>'EUR' then row_status='invalid_currency';
   elsif length(coalesce(row->>'previous_plan',''))>100 or coalesce(row->>'previous_plan','') ~ '[[:cntrl:]]' then row_status='invalid_previous_plan';
   elsif coalesce(row->>'overdue_amount','') !~ '^[0-9]{1,8}$' then row_status='invalid_opening_amount';
   else
    debt=(row->>'overdue_amount')::integer;
    if debt>10000000 then row_status='invalid_opening_amount';end if;
   end if;
   if row_status in ('ready','existing') then
    begin
     if coalesce(row->>'paid_from','')<>'' or coalesce(row->>'paid_through','')<>'' then
      if coalesce(row->>'paid_from','') !~ '^\d{4}-\d{2}-\d{2}$' or coalesce(row->>'paid_through','') !~ '^\d{4}-\d{2}-\d{2}$' then raise exception 'invalid_period';end if;
      paid_from=(row->>'paid_from')::date;paid_through=(row->>'paid_through')::date;
      if paid_through<paid_from or paid_through>=paid_from+366 or paid_from>p_cutoff or paid_from<date '2000-01-01' then raise exception 'invalid_period';end if;
     end if;
    exception when others then row_status='invalid_opening_period';end;
   end if;
   payload=jsonb_build_object('cutoff',p_cutoff,'plan',trim(coalesce(row->>'previous_plan','')),'debt',debt,'from',paid_from,'through',paid_through,'currency','EUR','discipline',item->>'discipline');
   fingerprint=md5(payload::text);
   if row_status in ('ready','existing') then
    select * into prior from public.student_opening_positions where student_id=target;
    if prior.student_id is not null then
     row_status=case when prior.source=source_key and prior.external_id=item->>'external_id' and prior.fingerprint=fingerprint then 'existing' else 'opening_conflict' end;
    elsif target is not null and (exists(select 1 from public.student_contracts where student_id=target)
      or exists(select 1 from public.dues where student_id=target and not voided)
      or exists(select 1 from public.access_exceptions where student_id=target and revoked_at is null)) then row_status='opening_in_use';
    else row_status='ready';end if;
    if row_status in ('ready','existing') then
     debt_total=debt_total+debt;coverage_total=coverage_total+case when paid_from is not null then 1 else 0 end;
     if row_status='ready' then
      ready_count=ready_count+1;new_debt=new_debt+debt;new_coverage=new_coverage+case when paid_from is not null then 1 else 0 end;
      if target is null then new_students=new_students+1;end if;
     else existing_count=existing_count+1;end if;
    end if;
   end if;
  end if;
  if row_status not in ('ready','existing') then invalid_count=invalid_count+1;end if;
  items=items||jsonb_build_array(item||jsonb_build_object('status',row_status,'previous_plan',coalesce(row->>'previous_plan',''),
   'overdue_amount',debt,'paid_from',paid_from,'paid_through',paid_through,'fingerprint',fingerprint));
 end loop;
 token=md5(jsonb_build_object('items',items,'source',source_key,'location',p_location,'cutoff',p_cutoff)::text);
 blocked=report->>'blocked_reason';
 if entity is null then blocked='opening_entity_required';
 elsif invalid_count>0 then blocked='opening_errors';
 elsif p_confirm and ready_count>0 and not coalesce(p_legacy_stopped,false) then blocked='legacy_renewal_required';
 elsif p_confirm and ready_count>0 and (report->>'warnings')::integer>0 and not coalesce(p_names_reviewed,false) then blocked='review_names';
 elsif p_confirm and ready_count>0 and p_review_token is distinct from token then blocked='opening_review_changed';end if;
 if p_confirm and blocked is null and ready_count>0 then
  base_result=public.import_students(p_org,p_location,p_source,base_rows,true,p_names_reviewed);
  if base_result->>'blocked_reason' is not null then raise exception 'import_changed';end if;
  for item in select value from jsonb_array_elements(items) where value->>'status'='ready' loop
   select student_id into target from public.student_import_rows where organization_id=p_org and location_id=p_location and source=source_key and external_id=item->>'external_id';
   due=null;
   if (item->>'overdue_amount')::integer>0 then
    due=public.create_due(p_org,p_location,gen_random_uuid(),target,'Saldo anterior / '||left(source_key,80),(item->>'overdue_amount')::integer,p_cutoff-1);
   end if;
   insert into public.student_opening_positions(student_id,organization_id,location_id,source,external_id,cutoff_on,previous_plan,currency,
    overdue_amount,paid_from,paid_through,discipline,due_id,fingerprint,recorded_by,legacy_renewal_stopped_at)
   values(target,p_org,p_location,source_key,item->>'external_id',p_cutoff,trim(item->>'previous_plan'),'EUR',(item->>'overdue_amount')::integer,
    (item->>'paid_from')::date,(item->>'paid_through')::date,item->>'discipline',due,item->>'fingerprint',auth.uid(),now());
   perform private.sync_student_incidents(target);saved=saved+1;
  end loop;
  perform private.audit(p_org,'students.opening_imported',source_key);
 end if;
 return report||jsonb_build_object('items',items,'ready',ready_count,'existing',existing_count,'invalid',invalid_count,'created',case when saved>0 then new_students else 0 end,
  'blocked_reason',blocked,'opening',jsonb_build_object('saved',saved,'debt_total',debt_total,'new_debt',new_debt,'coverage_total',coverage_total,'new_coverage',new_coverage,'review_token',token));
end $$;
revoke all on function public.import_student_opening(uuid,uuid,text,date,jsonb,boolean,boolean,boolean,text) from public,anon;
grant execute on function public.import_student_opening(uuid,uuid,text,date,jsonb,boolean,boolean,boolean,text) to authenticated;

alter function private.student_position(uuid,timestamptz,text) rename to student_position_before_opening;
create function private.student_position(p_student uuid,p_at timestamptz default now(),p_discipline text default null) returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare result jsonb; opening public.student_opening_positions; day date;
begin
 result=private.student_position_before_opening(p_student,p_at,p_discipline);
 select * into opening from public.student_opening_positions where student_id=p_student;
 if opening.student_id is null then return result;end if;
 day=(result->>'local_date')::date;
 if opening.coverage_revoked_at is null and day between opening.paid_from and opening.paid_through
  and (p_discipline is null or p_discipline=opening.discipline)
  and exists(select 1 from public.students where id=p_student and active)
  and result->>'reason' in ('no_plan','no_coverage','ended','sync_stale') then
  result=result||jsonb_build_object('decision','allowed','reason','covered','valid_until',opening.paid_through+1);
 end if;
 return result||jsonb_build_object('opening',jsonb_build_object('source',opening.source,'plan',opening.previous_plan,'cutoff',opening.cutoff_on,
  'paid_from',opening.paid_from,'paid_through',opening.paid_through,'overdue_amount',opening.overdue_amount,'coverage_revoked',opening.coverage_revoked_at is not null));
end $$;
revoke all on function private.student_position(uuid,timestamptz,text) from public,anon,authenticated;

create function private.guard_imported_contract() returns trigger language plpgsql security definer set search_path='' as $$
declare opening public.student_opening_positions;
begin
 select * into opening from public.student_opening_positions where student_id=new.student_id;
 if opening.student_id is not null and (select interval from public.membership_plans where id=new.plan_id)<>'enrolment' and opening.coverage_revoked_at is null and new.starts_on<=opening.paid_through then
  raise exception 'opening_period_overlap';
 end if;
 return new;
end $$;
-- Contract kind is also read from the plan so trigger ordering cannot weaken the check.
create trigger zz_imported_contract_guard before insert or update of starts_on,student_id,plan_id on public.student_contracts
 for each row execute function private.guard_imported_contract();

create function public.revoke_opening_coverage(p_student uuid,p_reason text) returns void language plpgsql security definer set search_path='' as $$
declare opening public.student_opening_positions;
begin
 select * into opening from public.student_opening_positions where student_id=p_student for update;
 perform private.assert_access(opening.organization_id,opening.location_id,'finance');
 if length(trim(coalesce(p_reason,''))) not between 3 and 300 then raise exception 'invalid_reason';end if;
 if opening.coverage_revoked_at is not null then return;end if;
 update public.student_opening_positions set coverage_revoked_at=now(),coverage_revocation_reason=trim(p_reason) where student_id=p_student;
 perform private.audit(opening.organization_id,'students.opening_coverage_revoked',p_student::text);
 perform private.sync_student_incidents(p_student);
end $$;
revoke all on function public.revoke_opening_coverage(uuid,text) from public,anon;
grant execute on function public.revoke_opening_coverage(uuid,text) to authenticated;

alter function public.export_organization_page(uuid,text,integer) rename to export_organization_before_opening;
alter function public.export_organization_before_opening(uuid,text,integer) set schema private;
revoke all on function private.export_organization_before_opening(uuid,text,integer) from public,anon,authenticated,service_role;
create function public.export_organization_page(p_org uuid,p_table text default null,p_offset integer default 0) returns jsonb language plpgsql security definer set search_path='' as $$
declare result jsonb;
begin
 if not private.can_access(p_org,null,'billing') then raise exception 'access_denied';end if;
 if p_table is null then
  result=private.export_organization_before_opening(p_org,p_table,p_offset);
  return jsonb_set(result,'{tables}',(result->'tables')||'["student_opening_positions"]'::jsonb);
 end if;
 if p_table<>'student_opening_positions' then return private.export_organization_before_opening(p_org,p_table,p_offset);end if;
 if p_offset is null or p_offset<0 then raise exception 'invalid_export';end if;
 select coalesce(jsonb_agg(to_jsonb(r)-'fingerprint'),'[]'::jsonb) into result from(
  select * from public.student_opening_positions where organization_id=p_org order by student_id limit 500 offset p_offset
 ) r;
 return result;
end $$;
revoke all on function public.export_organization_page(uuid,text,integer) from public,anon;
grant execute on function public.export_organization_page(uuid,text,integer) to authenticated;
