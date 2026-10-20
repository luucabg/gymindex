-- Preserve every accepted snapshot, hash and original fixed deadline.
alter table public.biometric_policies add column validity_mode text not null default 'fixed'
 check(validity_mode in ('fixed','until_withdrawn'));
alter table public.biometric_consents add column valid_until timestamptz;
update public.biometric_consents set valid_until=expires_at;
alter table public.biometric_consents alter column expires_at drop not null;
comment on column public.biometric_consents.valid_until is 'Permission deadline. NULL means continuing consent, subject to withdrawal, active student and current policy.';
comment on column public.biometric_consents.expires_at is 'Evidence erasure deadline. NULL while continuing consent is active; starts when permission ends.';

-- Retain the old RPC for old clients. The new contract makes the choice explicit.
create function public.publish_biometric_policy_v2(p_id uuid,p_location uuid,p_locale text,p_controller text,p_address text,p_email text,p_terms text,p_months integer,p_reviewed boolean,p_country text,p_country_name text,p_authority text,p_validity text) returns uuid
language plpgsql security definer set search_path='' as $$
declare loc public.locations; prior public.biometric_policies; result uuid;
begin
 select * into loc from public.locations where id=p_location;
 perform private.assert_access(loc.organization_id,loc.id,'settings');
 if p_validity is null or p_validity not in ('fixed','until_withdrawn') then raise exception 'consent_validity_required';end if;
 perform pg_advisory_xact_lock(hashtextextended(loc.organization_id::text,6));
 select * into prior from public.biometric_policies where id=p_id;
 if found and prior.validity_mode<>p_validity then raise exception 'retry_conflict';end if;
 result=public.publish_local_biometric_policy(p_id,p_location,p_locale,p_controller,p_address,p_email,p_terms,p_months,p_reviewed,p_country,p_country_name,p_authority);
 if prior.id is null then update public.biometric_policies set validity_mode=p_validity where id=result;end if;
 return result;
end $$;
revoke all on function public.publish_biometric_policy_v2(uuid,uuid,text,text,text,text,text,integer,boolean,text,text,text,text) from public,anon,authenticated;
grant execute on function public.publish_biometric_policy_v2(uuid,uuid,text,text,text,text,text,integer,boolean,text,text,text,text) to authenticated;

-- Runs before the existing signer/identity trigger so its immutable snapshot has
-- the correct deadlines. Later updates never rewrite the signed snapshot.
create function private.biometric_consent_lifetime() returns trigger
language plpgsql security definer set search_path='' as $$
declare mode text; months integer;
begin
 if tg_op='INSERT' then
  select validity_mode into mode from public.biometric_policies where id=new.policy_id;
  if mode='until_withdrawn' then new.valid_until=null;new.expires_at=null;
  else new.valid_until=new.expires_at;end if;
  new.snapshot=new.snapshot||jsonb_build_object('valid_until',new.valid_until);
 elsif coalesce(old.snapshot->'policy'->>'validity_mode','fixed')='until_withdrawn' then
  if new.revoked_at is not null and old.revoked_at is null then new.valid_until=coalesce(new.valid_until,new.revoked_at);end if;
  if old.expires_at is null and new.valid_until is not null then
   months=(old.snapshot->'policy'->>'evidence_months')::integer;
   new.expires_at=new.valid_until+make_interval(months=>months);
  end if;
 end if;
 return new;
end $$;
create trigger biometric_consent_lifetime before insert or update of revoked_at,valid_until on public.biometric_consents for each row execute function private.biometric_consent_lifetime();
revoke all on function private.biometric_consent_lifetime() from public,anon,authenticated;

-- A changed policy or a pupil's departure ends only the new continuing permits.
-- Old finite authorisations retain exactly their original retention deadline.
create function private.end_continuing_biometric_consent() returns trigger
language plpgsql security definer set search_path='' as $$
begin
 if tg_table_name='biometric_policies' then
  if old.active and not new.active then
   update public.biometric_consents set valid_until=now() where policy_id=new.id and valid_until is null and revoked_at is null;
  end if;
 elsif old.active and not new.active then
  update public.biometric_consents set valid_until=now() where student_id=new.id and valid_until is null and revoked_at is null;
  perform private.invalidate_biometric_permission(new.organization_id,new.location_id,new.id);
 end if;
 return new;
end $$;
create trigger continuing_consent_policy_end after update of active on public.biometric_policies for each row execute function private.end_continuing_biometric_consent();
create trigger continuing_consent_student_end after update of active on public.students for each row execute function private.end_continuing_biometric_consent();
revoke all on function private.end_continuing_biometric_consent() from public,anon,authenticated;

drop policy biometric_consent_read on public.biometric_consents;
create policy biometric_consent_read on public.biometric_consents for select to authenticated
 using((expires_at is null or expires_at>now()) and private.can_access(organization_id,location_id,'students'));

-- Keep every existing scope, lock, age check, locale and provider gate. Modify
-- only the consent date predicate; storage/object expiry must stay finite.
do $migration$ declare definition text; signature text; marker text; replacement text;
begin
 foreach signature in array array[
  'private.has_current_biometric_consent(uuid)',
  'private.check_signed_biometric_permission()',
  'private.face_reference_allowed(public.face_references)',
  'public.request_face_enrollment(uuid)',
  'public.sign_biometric_consent(uuid,uuid,uuid,text,text,text,text,text,boolean,boolean)'
 ] loop
  select pg_get_functiondef(signature::regprocedure) into definition;
  if signature='public.request_face_enrollment(uuid)' then
   marker='bc.expires_at>now()';replacement='(bc.expires_at is null or bc.expires_at>now()) and (bc.valid_until is null or bc.valid_until>now())';
  elsif signature like 'public.sign_biometric_consent%' then
   marker='and expires_at>now()';replacement='and (expires_at is null or expires_at>now()) and (valid_until is null or valid_until>now())';
  else
   marker='c.expires_at>now()';replacement='(c.expires_at is null or c.expires_at>now()) and (c.valid_until is null or c.valid_until>now())';
  end if;
  if position(marker in definition)=0 or position('valid_until' in definition)>0 then raise exception 'consent_definition_changed: %',signature;end if;
  execute replace(definition,marker,replacement);
 end loop;
 select pg_get_functiondef('private.export_organization_before_students(uuid,text,integer)'::regprocedure) into definition;
 if position('"biometric_consents":["id",' in definition)=0 or position('"biometric_policies":["id",' in definition)=0 then raise exception 'consent_export_definition_changed';end if;
 definition=replace(definition,'"biometric_consents":["id",','"biometric_consents":["valid_until","id",');
 definition=replace(definition,'"biometric_policies":["id",','"biometric_policies":["validity_mode","id",');
 execute definition;
end $migration$;
