-- The inbox reads one bounded page under the caller's existing RLS policies.
create index incidents_org_recent on public.billing_incidents(organization_id,opened_at desc,id desc);
create function public.billing_incident_page(p_org uuid,p_location uuid default null,p_kind text default '',p_status text default 'open',p_search text default '',p_age text default 'all',p_order text default 'newest',p_page integer default 1)
returns jsonb language plpgsql stable security invoker set search_path='' as $$
declare result jsonb;
begin
 if p_status not in ('open','unreviewed','reviewed','resolved','all') or p_age not in ('all','recent','week','month') or p_order not in ('newest','oldest')
 or length(p_search)>80 or p_kind not in ('','overdue','no_plan','no_coverage','sync_stale','payment_failed','action_required','processing','disputed','cancellation','attendance') then raise exception 'invalid_filter';end if;
 with filtered as materialized (
  select i.*,s.name student_name from public.billing_incidents i join public.students s on s.id=i.student_id
  where i.organization_id=p_org and (p_location is null or i.location_id=p_location)
  and (p_kind='' or i.kind=p_kind) and (p_search='' or position(lower(trim(p_search)) in lower(s.name))>0)
  and (p_status='all' or (p_status='resolved' and i.resolved_at is not null) or (p_status='open' and i.resolved_at is null)
   or (p_status='unreviewed' and i.resolved_at is null and i.acknowledged_at is null) or (p_status='reviewed' and i.resolved_at is null and i.acknowledged_at is not null))
  and (p_age='all' or (p_age='recent' and i.opened_at>=now()-interval '7 days') or (p_age='week' and i.opened_at<now()-interval '7 days') or (p_age='month' and i.opened_at<now()-interval '30 days'))
 ), total as (select count(*) n from filtered), paging as (select n,greatest(1,least(coalesce(p_page,1),ceil(n/30.0)::integer)) page from total), items as (
  select * from filtered order by case when p_order='newest' then opened_at end desc,case when p_order='oldest' then opened_at end asc,id desc
  limit 30 offset (select (page-1)*30 from paging)
 ) select jsonb_build_object('total',n,'page',page,'items',coalesce((select jsonb_agg(to_jsonb(items)) from items),'[]'::jsonb)) into result from paging;
 return result;
end $$;
revoke all on function public.billing_incident_page(uuid,uuid,text,text,text,text,text,integer) from public,anon;
grant execute on function public.billing_incident_page(uuid,uuid,text,text,text,text,text,integer) to authenticated;

-- Refresh the affected student at mutation time, not every student on every render.
-- Time-dependent changes are still handled by the bounded billing cycle.
create function private.refresh_changed_student_incidents() returns trigger language plpgsql security definer set search_path='' as $$
declare student uuid;
begin
 if tg_table_name='students' then student=new.id;
 elsif tg_table_name='dues' then student=new.student_id;
 elsif tg_table_name='payments' then select student_id into student from public.dues where id=new.due_id;
 elsif tg_table_name='refunds' then select d.student_id into student from public.payments p join public.dues d on d.id=p.due_id where p.id=new.payment_id;
 end if;
 if student is not null then perform private.sync_student_incidents(student);end if;
 return new;
end $$;
revoke all on function private.refresh_changed_student_incidents() from public,anon,authenticated,service_role;
create trigger incident_student_changed after insert or update of active,discipline on public.students for each row execute function private.refresh_changed_student_incidents();
create trigger incident_due_changed after insert or update on public.dues for each row execute function private.refresh_changed_student_incidents();
create trigger incident_payment_changed after insert or update on public.payments for each row execute function private.refresh_changed_student_incidents();
create trigger incident_refund_changed after insert or update on public.refunds for each row execute function private.refresh_changed_student_incidents();
