-- An invoice and its service period must become visible together.
create function public.apply_tuition_invoice_period(p_event uuid,p_attempt integer,p_account text,p_subscription text,p_invoice text,p_amount integer,p_due date,p_voided boolean,p_payments jsonb,p_start date,p_end date,p_state text) returns void
language plpgsql security definer set search_path='' as $$
declare c public.student_contracts;
begin
 perform private.assert_event_claim(p_event,p_attempt,p_account);
 select * into c from public.student_contracts where account_id=p_account and stripe_subscription_id=p_subscription for update;
 if c.id is null or (c.cancellation_effective_on is not null and p_start>=c.cancellation_effective_on and not p_voided) then raise exception 'invoice_after_cancellation_requires_review';end if;
 perform public.apply_tuition_invoice(p_account,p_subscription,p_invoice,p_amount,p_due,p_voided,p_payments,p_event,p_attempt);
 perform public.apply_tuition_period(p_event,p_attempt,p_account,p_subscription,p_invoice,p_start,p_end,p_state);
end $$;
revoke all on function public.apply_tuition_invoice_period(uuid,integer,text,text,text,integer,date,boolean,jsonb,date,date,text) from public,anon,authenticated;
grant execute on function public.apply_tuition_invoice_period(uuid,integer,text,text,text,integer,date,boolean,jsonb,date,date,text) to service_role;

-- Resolve an observed attendance issue with a financial review, never by deleting presence.
alter table public.billing_incidents add column resolution_note text;
create function public.resolve_attendance_incident(p_id uuid,p_note text) returns void language plpgsql security definer set search_path='' as $$
declare i public.billing_incidents;
begin
 select * into i from public.billing_incidents where id=p_id for update;perform private.assert_access(i.organization_id,i.location_id,'finance',false);
 if i.kind<>'attendance' or length(trim(coalesce(p_note,''))) not between 5 and 500 then raise exception 'resolution_required';end if;
 update public.billing_incidents set resolved_at=coalesce(resolved_at,now()),acknowledged_at=now(),acknowledged_by=auth.uid(),resolution_note=p_note where id=p_id;
 perform private.audit(i.organization_id,'attendance_incident.resolved',p_id::text);
end $$;
revoke all on function public.resolve_attendance_incident(uuid,text) from public,anon;
grant execute on function public.resolve_attendance_incident(uuid,text) to authenticated;

-- A real attendance is recordable even when the student's administrative state is inactive.
create or replace function public.record_attendance(p_session uuid,p_student uuid,p_present boolean) returns void
language plpgsql security definer set search_path='' as $$
declare session public.class_sessions;
begin
 select * into session from public.class_sessions where id=p_session;perform private.assert_access(session.organization_id,session.location_id,'attendance');
 if session.status='cancelled' then raise exception 'session_cancelled';end if;
 if not exists(select 1 from public.students where id=p_student and organization_id=session.organization_id and location_id=session.location_id) then raise exception 'invalid_student';end if;
 insert into public.attendance_records(organization_id,location_id,session_id,student_id,present,recorded_by)
 values(session.organization_id,session.location_id,p_session,p_student,p_present,auth.uid())
 on conflict(organization_id,session_id,student_id) do update set present=excluded.present,recorded_by=excluded.recorded_by,updated_at=now() where attendance_records.present is distinct from excluded.present;
 if found then perform private.audit(session.organization_id,'attendance.saved',p_session::text||'/'||p_student::text);end if;
end $$;

-- One-off tuition and enrolment are explicit, never inferred from the plan's name.
create function public.create_membership_plan(p_org uuid,p_location uuid,p_id uuid,p_name text,p_amount integer,p_interval text) returns uuid
language plpgsql security definer set search_path='' as $$
begin
 if p_interval not in ('month','once','enrolment') then raise exception 'invalid_interval';end if;
 if exists(select 1 from public.membership_plans where id=p_id and interval<>p_interval) then raise exception 'idempotency_conflict';end if;
 perform public.create_plan(p_org,p_location,p_id,p_name,p_amount);
 update public.membership_plans set interval=p_interval where id=p_id;return p_id;
end $$;
revoke all on function public.create_membership_plan(uuid,uuid,uuid,text,integer,text) from public,anon;
grant execute on function public.create_membership_plan(uuid,uuid,uuid,text,integer,text) to authenticated;
