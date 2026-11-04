-- An individually recorded opening period uses the existing coverage ledger.
-- CSV rows keep their source foreign key; individual entries have no CSV ID.
alter table public.student_opening_positions alter column external_id drop not null;
alter table public.student_opening_positions add constraint opening_individual_period
 check(external_id is not null or (paid_from is not null and paid_through is not null and overdue_amount=0 and due_id is null));

create function public.record_student_opening(p_student uuid,p_source text,p_from date,p_through date,p_legacy_stopped boolean default false)
returns void language plpgsql security definer set search_path='' as $$
declare s public.students; prior public.student_opening_positions; day date; source_key text=trim(p_source);
begin
 select * into s from public.students where id=p_student;
 perform private.assert_access(s.organization_id,s.location_id,'finance');
 perform pg_advisory_xact_lock(hashtextextended(p_student::text,4));
 select (now() at time zone timezone)::date into day from public.locations where id=s.location_id and active;
 if not s.active or day is null then raise exception 'invalid_student';end if;
 if source_key is null or length(source_key) not between 2 and 100 or source_key ~ '[[:cntrl:]]' then raise exception 'invalid_opening_source';end if;
 if p_from is null or p_through is null or p_from<date '2000-01-01' or p_from>day or p_through<p_from or p_through>=p_from+366 then raise exception 'invalid_opening_period';end if;
 if not coalesce(p_legacy_stopped,false) then raise exception 'legacy_renewal_required';end if;
 select * into prior from public.student_opening_positions where student_id=p_student;
 if prior.student_id is not null then
  if prior.external_id is null and prior.source=source_key and prior.paid_from=p_from and prior.paid_through=p_through then return;end if;
  raise exception 'opening_conflict';
 end if;
 if exists(select 1 from public.student_contracts where student_id=p_student)
  or exists(select 1 from public.dues where student_id=p_student and not voided)
  or exists(select 1 from public.access_exceptions where student_id=p_student and revoked_at is null) then raise exception 'opening_in_use';end if;
 insert into public.student_opening_positions(student_id,organization_id,location_id,source,external_id,cutoff_on,previous_plan,currency,
  overdue_amount,paid_from,paid_through,discipline,fingerprint,recorded_by,legacy_renewal_stopped_at)
 values(s.id,s.organization_id,s.location_id,source_key,null,day,'','EUR',0,p_from,p_through,s.discipline,
  md5(jsonb_build_object('source',source_key,'from',p_from,'through',p_through)::text),auth.uid(),now());
 perform private.audit(s.organization_id,'students.opening_recorded',s.id::text);
 perform private.sync_student_incidents(s.id);
end $$;
revoke all on function public.record_student_opening(uuid,text,date,date,boolean) from public,anon,service_role;
grant execute on function public.record_student_opening(uuid,text,date,date,boolean) to authenticated;

-- Square monthly subscriptions support a delayed start. Other checkout paths
-- charge immediately, so do not offer or prepare those before the agreed date.
alter function public.payer_offer(text) rename to payer_offer_before_paid_period;
alter function public.payer_offer_before_paid_period(text) set schema private;
revoke all on function private.payer_offer_before_paid_period(text) from public,anon,authenticated,service_role;
create function public.payer_offer(p_hash text) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare result jsonb; l public.payer_links; c public.student_contracts; opening public.student_opening_positions; day date; wait_until date;
begin
 result=private.payer_offer_before_paid_period(p_hash);
 l=private.payer_link(p_hash);select * into c from public.student_contracts where id=l.contract_id;
 select (now() at time zone timezone)::date into day from public.locations where id=c.location_id;
 if c.starts_on>day and (c.provider='stripe' or (c.provider='square' and c.billing_kind='once')) then wait_until=c.starts_on;end if;
 select * into opening from public.student_opening_positions where student_id=c.student_id and coverage_revoked_at is null;
 return result||jsonb_build_object('can_pay',(result->>'can_pay')::boolean and wait_until is null,
  'payment_available_on',wait_until,'scheduled_start',c.starts_on>day,
  'previous_coverage_active',coalesce(c.billing_kind<>'enrolment' and day between opening.paid_from and opening.paid_through,false),
  'previous_paid_through',case when c.billing_kind<>'enrolment' and c.starts_on>opening.paid_through then opening.paid_through end);
end $$;
revoke all on function public.payer_offer(text) from public,anon,authenticated;
grant execute on function public.payer_offer(text) to service_role;

alter function public.claim_payer_checkout(text,text,boolean) rename to claim_payer_checkout_before_paid_period;
alter function public.claim_payer_checkout_before_paid_period(text,text,boolean) set schema private;
revoke all on function private.claim_payer_checkout_before_paid_period(text,text,boolean) from public,anon,authenticated,service_role;
create function public.claim_payer_checkout(p_hash text,p_terms_version text,p_recurring boolean) returns jsonb
language plpgsql security definer set search_path='' as $$
begin
 if public.payer_offer(p_hash)->>'payment_available_on' is not null then raise exception 'contract_not_started';end if;
 return private.claim_payer_checkout_before_paid_period(p_hash,p_terms_version,p_recurring);
end $$;
revoke all on function public.claim_payer_checkout(text,text,boolean) from public,anon,authenticated;
grant execute on function public.claim_payer_checkout(text,text,boolean) to service_role;

alter function public.prepare_square_checkout(text,text,boolean,text[]) rename to prepare_square_checkout_before_paid_period;
alter function public.prepare_square_checkout_before_paid_period(text,text,boolean,text[]) set schema private;
revoke all on function private.prepare_square_checkout_before_paid_period(text,text,boolean,text[]) from public,anon,authenticated,service_role;
create function public.prepare_square_checkout(p_hash text,p_terms text,p_recurring boolean,p_allowed_payers text[] default '{}') returns jsonb
language plpgsql security definer set search_path='' as $$
begin
 if public.payer_offer(p_hash)->>'payment_available_on' is not null then raise exception 'contract_not_started';end if;
 return private.prepare_square_checkout_before_paid_period(p_hash,p_terms,p_recurring,p_allowed_payers);
end $$;
revoke all on function public.prepare_square_checkout(text,text,boolean,text[]) from public,anon,authenticated;
grant execute on function public.prepare_square_checkout(text,text,boolean,text[]) to service_role;
