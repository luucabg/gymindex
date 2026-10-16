-- Invitation creation keeps its 80-per-day and 10-per-organisation/hour limits.
-- Billing notices use a separate queue category; claim_email still enforces
-- the shared limit of 80 first delivery attempts across every template in 24 hours.
create or replace function public.invite_member(p_org uuid,p_email text,p_role text,p_locations uuid[]) returns uuid
language plpgsql security definer set search_path = '' as $$
declare invitation uuid; token text; actor text;
begin
 perform private.assert_access(p_org,null,'settings');actor:=private.member_role(p_org);
 if p_role not in ('admin','manager','instructor') or (actor='admin' and p_role='admin') then raise exception 'access_denied';end if;
 if length(p_email)>254 or p_email !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' then raise exception 'invalid_email';end if;
 if p_role in ('manager','instructor') and cardinality(p_locations)=0 then raise exception 'location_required';end if;
 if cardinality(p_locations)>50 or exists(select 1 from unnest(p_locations) l where not exists(select 1 from public.locations where id=l and organization_id=p_org and active)) then raise exception 'invalid_location';end if;
 perform pg_advisory_xact_lock(927031);
 perform pg_advisory_xact_lock(hashtextextended(p_org::text,1));
 if (select count(*) from public.organization_invitations where organization_id=p_org and created_at>now()-interval '1 hour')>=10 then raise exception 'rate_limited';end if;
 if (select count(*) from public.email_outbox where template='invitation' and created_at>now()-interval '1 day')>=80 then raise exception 'rate_limited';end if;
 -- Lock and revoke outstanding links for the same address before issuing a replacement.
 update public.organization_invitations set status='revoked' where organization_id=p_org and lower(email)=lower(trim(p_email)) and status='pending';
 token:=encode(extensions.gen_random_bytes(32),'hex');
 insert into public.organization_invitations(organization_id,email,role,location_ids,token_hash,invited_by)
 values(p_org,lower(trim(p_email)),p_role,p_locations,encode(extensions.digest(token,'sha256'),'hex'),auth.uid()) returning id into invitation;
 insert into public.email_outbox(organization_id,recipient,template,payload,dedupe_key)
 values(p_org,lower(trim(p_email)),'invitation',jsonb_build_object('token',token,'invitation_id',invitation),invitation::text);
 perform private.audit(p_org,'invitation.created',invitation::text);return invitation;
end $$;

create or replace function public.resend_invitation(p_id uuid) returns uuid language plpgsql security definer set search_path='' as $$
declare invitation public.organization_invitations; replacement uuid; token text;
begin
 select * into invitation from public.organization_invitations where id=p_id for update;
 if invitation.id is null or invitation.status<>'pending' then raise exception 'invitation_invalid';end if;
 if invitation.role='owner' then
  if not private.is_platform() then raise exception 'access_denied';end if;
 else perform private.assert_access(invitation.organization_id,null,'settings');end if;
 if invitation.created_at>now()-interval '1 minute' then raise exception 'rate_limited';end if;
 if invitation.role<>'owner' then
  return public.invite_member(invitation.organization_id,invitation.email,invitation.role,invitation.location_ids);
 end if;
 perform pg_advisory_xact_lock(927031);
 if (select count(*) from public.email_outbox where template='invitation' and created_at>now()-interval '24 hours')>=80 then raise exception 'rate_limited';end if;
 update public.organization_invitations set status='revoked' where id=p_id;
 update public.email_outbox set status='cancelled',payload='{}' where dedupe_key=p_id::text and status in ('pending','failed');
 token:=encode(extensions.gen_random_bytes(32),'hex');
 insert into public.organization_invitations(organization_id,email,role,location_ids,token_hash,invited_by)
 values(invitation.organization_id,invitation.email,invitation.role,invitation.location_ids,encode(extensions.digest(token,'sha256'),'hex'),auth.uid()) returning id into replacement;
 insert into public.email_outbox(organization_id,recipient,template,payload,dedupe_key)
 values(invitation.organization_id,invitation.email,'invitation',jsonb_build_object('token',token,'invitation_id',replacement),replacement::text);
 perform private.audit(invitation.organization_id,'invitation.resent',replacement::text);return replacement;
end $$;
