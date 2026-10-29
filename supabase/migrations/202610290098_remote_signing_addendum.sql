-- Add one reviewed signing-channel annex without replacing an accepted policy.
-- Processing terms, existing snapshots, deadlines and permissions stay intact.
alter table public.biometric_policies
 add column remote_signing_addendum text check(length(remote_signing_addendum) between 100 and 5000),
 add column remote_signing_added_at timestamptz,
 add column remote_signing_added_by uuid references auth.users(id),
 add constraint biometric_remote_addendum_complete check(
  (remote_signing_addendum is null and remote_signing_added_at is null and remote_signing_added_by is null)
  or (remote_signing_addendum is not null and remote_signing_added_at is not null and remote_signing_added_by is not null and remote_signing_allowed));

create function public.enable_biometric_remote_signing(p_policy uuid,p_addendum text,p_reviewed boolean) returns uuid
language plpgsql security definer set search_path='' as $$
declare p public.biometric_policies;
begin
 select * into p from public.biometric_policies where id=p_policy;
 perform private.assert_access(p.organization_id,p.location_id,'settings');
 if p_reviewed is distinct from true or length(btrim(coalesce(p_addendum,''))) not between 100 and 5000 then raise exception 'policy_review_required';end if;
 perform pg_advisory_xact_lock(hashtextextended(p.organization_id::text,6));
 select * into p from public.biometric_policies where id=p_policy for update;
 if not p.active or not exists(select 1 from public.locations where id=p.location_id and active) then raise exception 'policy_changed';end if;
 if p.remote_signing_allowed then
  if p.remote_signing_addendum is distinct from btrim(p_addendum) then raise exception 'retry_conflict';end if;
  return p.id;
 end if;
 update public.biometric_policies set remote_signing_allowed=true,remote_signing_addendum=btrim(p_addendum),remote_signing_added_at=now(),remote_signing_added_by=auth.uid() where id=p.id;
 perform private.audit(p.organization_id,'biometric.remote_signing_enabled',p.id::text);
 return p.id;
end $$;
revoke all on function public.enable_biometric_remote_signing(uuid,text,boolean) from public,anon,authenticated;
grant execute on function public.enable_biometric_remote_signing(uuid,text,boolean) to authenticated;

-- Exports include the annex and its approval. Signed snapshots already include
-- the policy as it was when that particular request was issued.
do $$ declare definition text;
begin
 select pg_get_functiondef('private.export_organization_before_students(uuid,text,integer)'::regprocedure) into definition;
 if position('"biometric_policies":[' in definition)=0 then raise exception 'consent_export_definition_changed';end if;
 execute replace(definition,'"biometric_policies":[','"biometric_policies":["remote_signing_allowed","remote_signing_addendum","remote_signing_added_at","remote_signing_added_by",');
end $$;
