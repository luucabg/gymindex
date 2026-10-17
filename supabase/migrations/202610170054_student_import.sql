-- A source ID identifies an imported record within one location, never a person by name.
create table public.student_import_rows (
 organization_id uuid not null,
 location_id uuid not null,
 source text not null check(length(source) between 2 and 80),
 external_id text not null check(length(external_id) between 1 and 80),
 student_id uuid not null,
 fingerprint text not null,
 batch_id uuid not null,
 created_at timestamptz not null default now(),
 primary key(organization_id,location_id,source,external_id),
 foreign key(organization_id,location_id,student_id) references public.students(organization_id,location_id,id)
);
create index student_import_student_idx on public.student_import_rows(student_id);
create index students_import_name_idx on public.students(organization_id,location_id,lower(trim(name)));
alter table public.student_import_rows enable row level security;
revoke all on public.student_import_rows from anon,authenticated;
grant select on public.student_import_rows to authenticated;
create policy student_import_read on public.student_import_rows for select to authenticated
 using(private.can_access(organization_id,location_id,'students'));

create function public.import_students(p_org uuid,p_location uuid,p_source text,p_rows jsonb,p_confirm boolean default false,p_names_reviewed boolean default false)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 row jsonb; item jsonb; items jsonb='[]'; payload jsonb; previous public.student_import_rows;
 source_key text=lower(trim(p_source)); external_key text; student_name text; discipline_name text; grade_name text; active_text text;
 row_status text; same_name boolean; fingerprint text; target uuid; batch uuid=gen_random_uuid();
 ready_count int=0; existing_count int=0; invalid_count int=0; warning_count int=0; active_new int=0; created_count int=0; available int; blocked text;
begin
 perform private.assert_access(p_org,p_location,'students',coalesce(p_confirm,false));
 if source_key is null or length(source_key) not between 2 and 80 or source_key ~ '[[:cntrl:]]'
  or p_rows is null or jsonb_typeof(p_rows)<>'array' or octet_length(p_rows::text)>262144 then raise exception 'invalid_import';end if;
 if jsonb_array_length(p_rows) not between 1 and 250 then raise exception 'invalid_import';end if;
 -- The same lock is used by save_student. Capacity and retry checks stay atomic.
 if p_confirm then
  perform 1 from public.locations where id=p_location and organization_id=p_org and active for update;
 else
  perform 1 from public.locations where id=p_location and organization_id=p_org and active;
 end if;
 if not found then raise exception 'invalid_location';end if;
 select greatest(0,500-count(*)) into available from public.students where organization_id=p_org and location_id=p_location and active;
 for row in select value from jsonb_array_elements(p_rows) loop
  if jsonb_typeof(row)<>'object' or exists(select 1 from jsonb_each(row) e where e.key not in ('line','external_id','name','discipline','grade','active')) then raise exception 'invalid_import';end if;
  external_key=trim(coalesce(row->>'external_id',''));student_name=trim(coalesce(row->>'name',''));grade_name=trim(coalesce(row->>'grade',''));active_text=coalesce(row->>'active','true');
  select d into discipline_name from public.organizations o cross join lateral unnest(o.disciplines) d where o.id=p_org and lower(d)=lower(trim(row->>'discipline')) limit 1;
  row_status='ready';same_name=false;target=null;
  if external_key !~ '^[A-Za-z0-9][A-Za-z0-9_./:-]{0,79}$' then row_status='invalid_id';
  elsif (select count(*) from jsonb_array_elements(p_rows) r where trim(r->>'external_id')=external_key)>1 then row_status='duplicate_id';
  elsif length(student_name) not between 2 and 120 or student_name ~ '[[:cntrl:]]' then row_status='invalid_name';
  elsif discipline_name is null then row_status='invalid_discipline';
  elsif length(grade_name)>60 or grade_name ~ '[[:cntrl:]]' then row_status='invalid_grade';
  elsif active_text not in ('true','false') then row_status='invalid_active';
  end if;
  payload=jsonb_build_object('name',student_name,'discipline',discipline_name,'grade',grade_name,'active',active_text);
  fingerprint=md5(payload::text);
  if row_status='ready' then
   select * into previous from public.student_import_rows r where r.organization_id=p_org and r.location_id=p_location and r.source=source_key and r.external_id=external_key;
   if found then
    target=previous.student_id;row_status=case when previous.fingerprint=fingerprint then 'existing' else 'conflict' end;
   else
    same_name=exists(select 1 from public.students s where s.organization_id=p_org and s.location_id=p_location and lower(trim(s.name))=lower(student_name))
     or (select count(*) from jsonb_array_elements(p_rows) r where lower(trim(r->>'name'))=lower(student_name))>1;
    ready_count=ready_count+1;
    if active_text='true' then active_new=active_new+1;end if;
    if same_name then warning_count=warning_count+1;end if;
   end if;
  end if;
  if row_status='existing' then existing_count=existing_count+1;elsif row_status<>'ready' then invalid_count=invalid_count+1;end if;
  items=items||jsonb_build_array(jsonb_build_object('line',row->'line','external_id',external_key,'name',student_name,'discipline',coalesce(discipline_name,row->>'discipline',''),'grade',grade_name,'active',active_text,'status',row_status,'warning',same_name,'student_id',target));
 end loop;
 if active_new>available then blocked='student_limit';
 elsif p_confirm and warning_count>0 and not coalesce(p_names_reviewed,false) then blocked='review_names';end if;
 if p_confirm and blocked is null then
  for item in select value from jsonb_array_elements(items) loop
   if item->>'status'<>'ready' then continue;end if;
   target=public.save_student(p_org,p_location,gen_random_uuid(),item->>'name',item->>'discipline',item->>'grade',(item->>'active')::boolean);
   payload=jsonb_build_object('name',item->>'name','discipline',item->>'discipline','grade',item->>'grade','active',item->>'active');
   insert into public.student_import_rows(organization_id,location_id,source,external_id,student_id,fingerprint,batch_id)
    values(p_org,p_location,source_key,item->>'external_id',target,md5(payload::text),batch);
   created_count=created_count+1;
  end loop;
  if created_count>0 then perform private.audit(p_org,'students.imported',batch::text);end if;
 end if;
 return jsonb_build_object('items',items,'ready',ready_count,'existing',existing_count,'invalid',invalid_count,'warnings',warning_count,'created',created_count,'available',available,'blocked_reason',blocked);
end $$;
revoke all on function public.import_students(uuid,uuid,text,jsonb,boolean,boolean) from public,anon;
grant execute on function public.import_students(uuid,uuid,text,jsonb,boolean,boolean) to authenticated;
