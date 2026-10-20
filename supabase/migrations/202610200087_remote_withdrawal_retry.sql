-- An old link may be retried after staff collect a new consent. Only the first
-- withdrawal of this exact evidence may invalidate references, never its replay.
create or replace function public.withdraw_remote_biometric_consent(p_hash text) returns void
language plpgsql security definer set search_path='' as $$
declare r public.biometric_consent_requests;
begin
 select * into r from public.biometric_consent_requests where token_hash=p_hash;
 if r.id is null or r.expires_at<=now() then raise exception 'link_unavailable';end if;
 perform 1 from public.locations where id=r.location_id for update;
 perform pg_advisory_xact_lock(hashtextextended(r.organization_id::text,6));
 select * into r from public.biometric_consent_requests where id=r.id for update;
 if r.consent_id is not null then
  update public.biometric_consents set revoked_at=now() where id=r.consent_id and revoked_at is null;
  if found then perform private.invalidate_biometric_permission(r.organization_id,r.location_id,r.student_id);end if;
 else
  update public.biometric_consent_requests set status='cancelled',submission=null where id=r.id and status<>'cancelled';
 end if;
 perform private.audit(r.organization_id,'biometric.remote_consent_withdrawn',r.id::text);
end $$;
revoke all on function public.withdraw_remote_biometric_consent(text) from public,anon,authenticated;
grant execute on function public.withdraw_remote_biometric_consent(text) to service_role;

-- The same transition guard applies to the existing staff withdrawal route.
create or replace function public.withdraw_biometric_consent(p_id uuid) returns void
language plpgsql security definer set search_path='' as $$
declare consent public.biometric_consents;
begin
 select * into consent from public.biometric_consents where id=p_id;
 perform private.assert_access(consent.organization_id,consent.location_id,'students',false);
 perform pg_advisory_xact_lock(hashtextextended(consent.organization_id::text,6));
 update public.biometric_consents set revoked_at=now(),revoked_by=auth.uid() where id=p_id and revoked_at is null;
 if found then perform private.invalidate_biometric_permission(consent.organization_id,consent.location_id,consent.student_id);end if;
 perform private.audit(consent.organization_id,'biometric.consent_withdrawn',p_id::text);
end $$;
revoke all on function public.withdraw_biometric_consent(uuid) from public,anon;
grant execute on function public.withdraw_biometric_consent(uuid) to authenticated;
