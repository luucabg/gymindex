-- Opt-in for NEW trials only. Keep disabled where subscribing is unavailable.
create table private.trial_policy (id boolean primary key default true check(id), enabled boolean not null default false);
insert into private.trial_policy default values;
create table public.trial_retention (
 organization_id uuid primary key references public.organizations(id),
 trial_ends_at timestamptz not null, delete_after timestamptz not null,
 state text not null default 'scheduled' check(state in ('scheduled','held','purging','converted')),
 hold_reason text, enrolled_at timestamptz not null default now(), checked_at timestamptz,
 check(delete_after>=trial_ends_at+interval '14 days')
);
create index trial_retention_due on public.trial_retention(delete_after,organization_id) where state<>'converted';
alter table public.trial_retention enable row level security;
create policy trial_retention_read on public.trial_retention for select to authenticated using(private.member_role(organization_id) is not null or private.is_platform());
grant select on public.trial_retention to authenticated;
create function private.enroll_trial() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if new.status='trialing' and (select enabled from private.trial_policy where id) then
  insert into public.trial_retention(organization_id,trial_ends_at,delete_after) values(new.organization_id,new.trial_ends_at,new.trial_ends_at+interval '14 days');
 end if;return new;
end $$;
create trigger enroll_trial after insert on public.saas_accounts for each row execute function private.enroll_trial();
create function public.configure_trial_policy(p_enabled boolean) returns void language sql security definer set search_path='' as $$
 update private.trial_policy set enabled=p_enabled where id;
$$;
revoke all on function public.configure_trial_policy(boolean) from public,anon,authenticated;
grant execute on function public.configure_trial_policy(boolean) to service_role;

-- Freeze the free-period boundary in the existing idempotent billing operation.
create function private.snapshot_saas_trial() returns trigger language plpgsql security definer set search_path='' as $$
declare a public.saas_accounts;
begin
 if new.kind='saas_checkout' then
  select * into a from public.saas_accounts where organization_id=new.organization_id for update;
  if exists(select 1 from public.trial_retention where organization_id=new.organization_id and state='purging') then raise exception 'account_closed';end if;
  if a.status='trialing' and a.trial_ends_at>now() and a.stripe_subscription_id is null then
   new.request=new.request||jsonb_build_object('free_until',ceil(extract(epoch from a.trial_ends_at))::bigint);
  end if;
 end if;return new;
end $$;
create trigger snapshot_saas_trial before insert on public.billing_operations for each row execute function private.snapshot_saas_trial();

alter table public.email_outbox drop constraint email_outbox_template_check;
alter table public.email_outbox add constraint email_outbox_template_check check(template in ('invitation','receipt','payer_code','cancellation_receipt','billing_digest','trial_notice'));
alter function public.email_job_context(uuid,integer) rename to email_job_context_before_trials;
revoke all on function public.email_job_context_before_trials(uuid,integer) from public,anon,authenticated,service_role;
create function public.email_job_context(p_id uuid,p_attempt integer) returns table(valid boolean,locale text)
language plpgsql stable security definer set search_path='' as $$
declare e public.email_outbox;
begin
 select * into e from public.email_outbox where id=p_id and status='processing' and attempts=p_attempt and locked_at>now()-interval '5 minutes';
 if e.id is null then return;end if;
 if e.template<>'trial_notice' then return query select * from public.email_job_context_before_trials(p_id,p_attempt);return;end if;
 return query select exists(select 1 from public.trial_retention t join public.saas_accounts a using(organization_id)
 join public.organization_memberships m using(organization_id) join auth.users u on u.id=m.user_id
 where t.organization_id=e.organization_id and t.state in ('scheduled','held') and a.status='trialing' and a.stripe_subscription_id is null
 and m.role='owner' and m.status='active' and u.email=e.recipient and u.email_confirmed_at is not null
 and (u.banned_until is null or u.banned_until<now()) and t.delete_after::text=e.payload->>'delete_after'), e.payload->>'locale';
end $$;
revoke all on function public.email_job_context(uuid,integer) from public,anon,authenticated;
grant execute on function public.email_job_context(uuid,integer) to service_role;

-- One bounded pass, driven by the existing hosted billing scheduler.
create function public.advance_trial_retention() returns jsonb language plpgsql security definer set search_path='' as $$
declare t public.trial_retention; a public.saas_accounts; stage text; problem text; n integer=0; held integer=0;
begin
 if not (select enabled from private.trial_policy where id) then return jsonb_build_object('processed',0,'held',0);end if;
 for t in select * from public.trial_retention where state in ('scheduled','held') and trial_ends_at<=now()+interval '2 days'
 order by checked_at nulls first,organization_id limit 25 for update skip locked loop
  select * into a from public.saas_accounts where organization_id=t.organization_id for update;
  n=n+1;
  if a.status<>'trialing' or a.stripe_subscription_id is not null then
   update public.trial_retention set state='converted',hold_reason=null,checked_at=now() where organization_id=t.organization_id;continue;
  end if;
  stage=case when now()>=t.delete_after-interval '3 days' then 'final' when now()>=t.delete_after-interval '7 days' then 'week' when now()>=t.trial_ends_at then 'ended' else 'ending' end;
  insert into public.email_outbox(organization_id,recipient,template,payload,dedupe_key)
  select t.organization_id,u.email,'trial_notice',jsonb_build_object('locale',o.locale,'academy',o.name,'slug',o.slug,'timezone',o.timezone,'stage',stage,'trial_ends_at',t.trial_ends_at::text,'delete_after',t.delete_after::text),
  'trial:'||t.organization_id||':'||stage||':'||u.id||':'||extract(epoch from t.delete_after)::text
  from public.organization_memberships m join auth.users u on u.id=m.user_id join public.organizations o on o.id=m.organization_id
  where m.organization_id=t.organization_id and m.role='owner' and m.status='active' and u.email_confirmed_at is not null and (u.banned_until is null or u.banned_until<now())
  on conflict(dedupe_key) do nothing;
  problem=null;
  if t.delete_after<=now() then
   -- Never remove external billing relationships, ledger evidence or signed consent automatically.
   if a.stripe_customer_id is not null or exists(select 1 from public.billing_operations where organization_id=t.organization_id)
    or exists(select 1 from public.payment_connections where organization_id=t.organization_id)
    or exists(select 1 from public.square_connections where organization_id=t.organization_id)
    or exists(select 1 from public.student_contracts where organization_id=t.organization_id)
    or exists(select 1 from public.dues where organization_id=t.organization_id)
    or exists(select 1 from public.stock_transactions where organization_id=t.organization_id)
    or exists(select 1 from public.biometric_consents where organization_id=t.organization_id) then problem='records_require_review';
   elsif not exists(select 1 from public.email_outbox e join public.organization_memberships m on m.organization_id=e.organization_id
    join auth.users u on u.id=m.user_id and u.email=e.recipient
    where e.organization_id=t.organization_id and e.template='trial_notice' and e.payload->>'stage'='final'
    and e.payload->>'delete_after'=t.delete_after::text and e.status='sent' and e.sent_at<=now()-interval '3 days'
    and m.role='owner' and m.status='active' and not exists(select 1 from public.email_suppressions s where s.recipient=e.recipient)) then problem='notice_requires_review';
   end if;
   if problem is null then
    update public.trial_retention set state='purging',hold_reason=null,checked_at=now() where organization_id=t.organization_id;
    update public.stored_objects set expires_at=least(expires_at,now()) where organization_id=t.organization_id and status<>'deleted';
   else held=held+1;update public.trial_retention set state='held',hold_reason=problem,checked_at=now() where organization_id=t.organization_id;
   end if;
  else update public.trial_retention set checked_at=now() where organization_id=t.organization_id;end if;
 end loop;
 return jsonb_build_object('processed',n,'held',held);
end $$;
revoke all on function public.advance_trial_retention() from public,anon,authenticated;
grant execute on function public.advance_trial_retention() to service_role;

-- Explicit deletion order. Unknown dependencies abort the entire transaction.
create function public.purge_closed_trials() returns integer language plpgsql security definer set search_path='' as $$
declare target uuid; removed integer=0; tab text;
begin
 if not (select enabled from private.trial_policy where id) then return 0;end if;
 for target in select t.organization_id from public.trial_retention t join public.saas_accounts a using(organization_id)
 where t.state='purging' and t.delete_after<=now() and a.status='trialing' and a.stripe_customer_id is null
 order by t.organization_id limit 5 for update of t,a skip locked loop
  if exists(select 1 from public.stored_objects where organization_id=target and status<>'deleted') then continue;end if;
  -- The account lock also serializes checkout preparation. Expired trials cannot write ordinary data.
  if exists(select 1 from public.billing_operations where organization_id=target) or exists(select 1 from public.dues where organization_id=target)
   or exists(select 1 from public.student_contracts where organization_id=target) or exists(select 1 from public.square_connections where organization_id=target)
   or exists(select 1 from public.payment_connections where organization_id=target) or exists(select 1 from public.stock_transactions where organization_id=target)
   or exists(select 1 from public.biometric_consents where organization_id=target) then raise exception 'trial_purge_conflict';end if;
  update public.organizations set logo_id=null where id=target;
  update public.locations set profile_photo_id=null where organization_id=target;
  foreach tab in array array['attendance_access_checks','attendance_records','recognition_candidates','recognition_jobs','recognition_permissions','access_exceptions','billing_incidents','student_import_rows','stock_movements','stock_orders','stock_levels','product_variants','stored_objects','class_sessions','class_schedules','students','membership_plans','payers','biometric_policies','location_billing_entities','billing_entities','staff_location_scopes','organization_invitations','onboarding_progress','recognition_settings','email_outbox','audit_events','organization_memberships','locations','trial_retention','saas_accounts'] loop
   execute format('delete from public.%I where organization_id=$1',tab) using target;
  end loop;
  delete from public.organizations where id=target;
  removed=removed+1;
 end loop;
 return removed;
end $$;
revoke all on function public.purge_closed_trials() from public,anon,authenticated;
grant execute on function public.purge_closed_trials() to service_role;

-- Allowlisted business data only. Keys, auth tokens and outbox payloads never leave the server.
create function public.export_organization_page(p_org uuid,p_table text default null,p_offset integer default 0) returns jsonb
language plpgsql security definer set search_path='' as $$
declare spec constant jsonb='{"organizations":["id","slug","name","country","locale","currency","timezone","disciplines","created_by","created_at","logo_id"],"locations":["id","organization_id","name","timezone","active","created_at","profile_photo_id","payment_grace_days"],"organization_memberships":["organization_id","user_id","role","status"],"staff_location_scopes":["organization_id","user_id","location_id"],"students":["id","organization_id","location_id","name","discipline","grade","active","created_at"],"student_import_rows":["organization_id","location_id","source","external_id","student_id","batch_id","created_at"],"class_schedules":["id","organization_id","location_id","title","discipline","weekdays","start_time","duration_minutes","reminder_minutes","active","generated_through"],"class_sessions":["id","organization_id","location_id","title","discipline","starts_at","duration_minutes","status","instructor_id","schedule_id","scheduled_date","schedule_exception","schedule_removed","reminder_minutes","photo_status"],"attendance_records":["organization_id","location_id","session_id","student_id","present","method","recorded_by","updated_at"],"attendance_access_checks":["organization_id","location_id","session_id","student_id","decision","reason","checked_at","valid_until"],"access_exceptions":["id","organization_id","location_id","student_id","starts_on","ends_on","discipline","kind","reason","actor_id","created_at","revoked_at"],"billing_entities":["id","organization_id","name","country","preferred_tuition_provider"],"location_billing_entities":["organization_id","location_id","billing_entity_id"],"membership_plans":["id","organization_id","location_id","billing_entity_id","name","amount","currency","interval","active"],"payers":["id","organization_id","location_id","name","email"],"student_contracts":["id","organization_id","location_id","student_id","plan_id","payer_id","amount","currency","status","created_at","provider","starts_on","renews","terms_version","terms_text","terms_accepted_at","provider_status","last_synced_at","provider_period_end","cancellation_received_at","cancellation_effective_on","cancellation_sync_pending","discipline","billing_kind"],"contract_notices":["id","organization_id","location_id","contract_id","kind","received_at","effective_on","reason","terms_version","source","recorded_by"],"dues":["id","organization_id","location_id","student_id","billing_entity_id","concept","amount","currency","due_on","contract_id","provider_invoice_id","voided","created_at","void_reason","service_period_start","service_period_end","collection_state"],"payments":["id","organization_id","location_id","due_id","amount","currency","method","paid_at","reference","provider_reference","recorded_by","created_at"],"refunds":["id","organization_id","location_id","payment_id","amount","reason","provider_reference","recorded_by","created_at"],"payment_disputes":["id","organization_id","location_id","payment_id","provider","environment","external_id","amount","status","updated_at"],"billing_incidents":["id","organization_id","location_id","student_id","kind","subject","opened_at","last_seen_at","resolved_at","acknowledged_at","acknowledged_by","contact_note","resolution_note"],"product_variants":["id","organization_id","name","variant","sku","price","active"],"stock_levels":["organization_id","location_id","variant_id","on_hand","reserved"],"stock_movements":["id","organization_id","location_id","variant_id","delta","kind","reason","order_id","transfer_id","created_at","actor_id"],"stock_orders":["id","organization_id","location_id","variant_id","student_id","quantity","unit_price","returned","state","expires_at","created_at","created_by"],"stock_transactions":["id","organization_id","location_id","order_id","kind","amount","method","reason","created_at","actor_id"],"biometric_policies":["id","organization_id","location_id","version","active","locale","controller_name","controller_address","contact_email","terms","evidence_months","created_at","created_by"],"biometric_consents":["id","organization_id","location_id","student_id","policy_id","snapshot","signer_name","signer_role","identity_last4","witness_name","witnessed_by","signed_at","signature","record_hash","expires_at","revoked_at","revoked_by"],"recognition_permissions":["organization_id","location_id","student_id","state","evidence_ref","updated_at","updated_by"],"stored_objects":["id","organization_id","location_id","session_id","uploaded_by","purpose","status","expected_bytes","bytes","mime","width","height","created_at","expires_at"]}'::jsonb; fields text; ordering text; result jsonb;
begin
 if not private.can_access(p_org,null,'billing') then raise exception 'access_denied';end if;
 if p_table is null then
  if (select count(*) from public.audit_events where organization_id=p_org and actor_id=auth.uid() and action='organization.exported' and created_at>now()-interval '1 hour')>=5 then raise exception 'rate_limited';end if;
  perform private.audit(p_org,'organization.exported',p_org::text);
  return jsonb_build_object('tables',(select jsonb_agg(key order by key) from jsonb_object_keys(spec) key),'format','gymindex-export-v1','exported_at',now(),'files_included',false);
 end if;
 if not spec ? p_table or p_offset<0 or p_offset is null then raise exception 'invalid_export';end if;
 select string_agg(format('%I',value),',') into fields from jsonb_array_elements_text(spec->p_table);
 select string_agg(format('%I',a.attname),',' order by k.ord) into ordering from pg_catalog.pg_constraint c
 cross join lateral unnest(c.conkey) with ordinality k(attnum,ord) join pg_catalog.pg_attribute a on a.attrelid=c.conrelid and a.attnum=k.attnum
 where c.contype='p' and c.conrelid=format('public.%I',p_table)::regclass;
 if ordering is null then raise exception 'invalid_export';end if;
 execute format('select coalesce(jsonb_agg(to_jsonb(r)),''[]''::jsonb) from (select %s from public.%I where %I=$1 order by %s limit 500 offset $2) r',fields,p_table,case when p_table='organizations' then 'id' else 'organization_id' end,ordering) into result using p_org,p_offset;
 return result;
end $$;
revoke all on function public.export_organization_page(uuid,text,integer) from public,anon;
grant execute on function public.export_organization_page(uuid,text,integer) to authenticated;
revoke all on function private.enroll_trial(),private.snapshot_saas_trial() from public,anon,authenticated,service_role;
