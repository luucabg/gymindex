create table public.email_outbox (
 id uuid primary key default gen_random_uuid(),
 organization_id uuid references public.organizations(id),
 recipient text not null,
 template text not null check(template in ('invitation','receipt')),
 payload jsonb not null,
 dedupe_key text not null unique,
 status text not null default 'pending' check(status in ('pending','processing','sent','failed','cancelled')),
 attempts integer not null default 0,
 available_at timestamptz not null default now(),
 locked_at timestamptz,
 provider_id text,
 error_code text,
 created_at timestamptz not null default now()
);
create index outbox_pending_idx on public.email_outbox(status,available_at);
alter table public.email_outbox enable row level security;
-- Payloads may contain invitation tokens and are never exposed through user APIs.
revoke all on public.email_outbox from anon,authenticated;

create function public.invite_member(p_org uuid,p_email text,p_role text,p_locations uuid[]) returns uuid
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
 if (select count(*) from public.email_outbox where created_at>now()-interval '1 day')>=80 then raise exception 'rate_limited';end if;
 -- Lock and revoke outstanding links for the same address before issuing a replacement.
 update public.organization_invitations set status='revoked' where organization_id=p_org and lower(email)=lower(trim(p_email)) and status='pending';
 token:=encode(extensions.gen_random_bytes(32),'hex');
 insert into public.organization_invitations(organization_id,email,role,location_ids,token_hash,invited_by)
 values(p_org,lower(trim(p_email)),p_role,p_locations,encode(extensions.digest(token,'sha256'),'hex'),auth.uid()) returning id into invitation;
 insert into public.email_outbox(organization_id,recipient,template,payload,dedupe_key)
 values(p_org,lower(trim(p_email)),'invitation',jsonb_build_object('token',token,'invitation_id',invitation),invitation::text);
 perform private.audit(p_org,'invitation.created',invitation::text);return invitation;
end $$;

create function public.accept_invitation(p_token text) returns uuid language plpgsql security definer set search_path = '' as $$
declare invitation public.organization_invitations; user_email text; loc uuid;
begin
 if not private.verified() or length(p_token)<>64 then raise exception 'invitation_invalid';end if;
 select * into invitation from public.organization_invitations where token_hash=encode(extensions.digest(p_token,'sha256'),'hex') for update;
 select lower(email) into user_email from auth.users where id=auth.uid();
 if invitation.id is null or invitation.status<>'pending' or invitation.expires_at<=now() or invitation.email<>user_email then raise exception 'invitation_invalid';end if;
 if invitation.role='owner' then
   if exists(select 1 from public.organization_memberships where organization_id=invitation.organization_id and role='owner' and status='active') then raise exception 'invitation_invalid';end if;
 elsif not exists(select 1 from public.organization_memberships where organization_id=invitation.organization_id and user_id=invitation.invited_by and status='active' and role in ('owner','admin')) then raise exception 'invitation_invalid';end if;
 if exists(select 1 from public.organization_memberships where organization_id=invitation.organization_id and user_id=auth.uid() and status='active') then raise exception 'already_member';end if;
 insert into public.organization_memberships(organization_id,user_id,role,status) values(invitation.organization_id,auth.uid(),invitation.role,'active')
 on conflict(organization_id,user_id) do update set role=excluded.role,status='active';
 delete from public.staff_location_scopes where organization_id=invitation.organization_id and user_id=auth.uid();
 foreach loc in array invitation.location_ids loop
   if not exists(select 1 from public.locations where organization_id=invitation.organization_id and id=loc and active) then raise exception 'invitation_invalid';end if;
   insert into public.staff_location_scopes values(invitation.organization_id,auth.uid(),loc);
 end loop;
 update public.organization_invitations set status='accepted',accepted_by=auth.uid() where id=invitation.id;
 update public.email_outbox set payload='{}',status=case when status='sent' then status else 'cancelled' end where dedupe_key=invitation.id::text;
 perform private.audit(invitation.organization_id,'invitation.accepted',invitation.id::text);
 return invitation.organization_id;
end $$;

create function public.revoke_invitation(p_id uuid) returns void language plpgsql security definer set search_path = '' as $$
declare invitation public.organization_invitations;
begin
 select * into invitation from public.organization_invitations where id=p_id for update;
 perform private.assert_access(invitation.organization_id,null,'settings',false);
 if invitation.role='owner' or (invitation.role='admin' and private.member_role(invitation.organization_id)<>'owner') then raise exception 'access_denied';end if;
 update public.organization_invitations set status='revoked' where id=p_id and status='pending';
 update public.email_outbox set status='cancelled',payload='{}' where dedupe_key=p_id::text and status in ('pending','failed');
 perform private.audit(invitation.organization_id,'invitation.revoked',p_id::text);
end $$;

create function public.team_directory(p_org uuid) returns table(user_id uuid,email text,role text,status text)
language plpgsql security definer set search_path = '' as $$
begin
 perform private.assert_access(p_org,null,'settings',false);
 return query select m.user_id,u.email::text,m.role,m.status from public.organization_memberships m join auth.users u on u.id=m.user_id where m.organization_id=p_org order by m.role,u.email;
end $$;

create function public.create_pilot(p_name text,p_email text,p_country text,p_timezone text,p_locale text)
returns uuid language plpgsql security definer set search_path = '' as $$
declare org uuid; invitation uuid; token text;
begin
 if not private.is_platform() then raise exception 'access_denied' using errcode='42501';end if;
 if length(p_email)>254 or p_email !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' then raise exception 'invalid_email';end if;
 if not exists(select 1 from pg_timezone_names where name=p_timezone) then raise exception 'invalid_timezone';end if;
 perform pg_advisory_xact_lock(hashtextextended(lower(trim(p_email)),2));
 if exists(select 1 from public.organization_invitations where email=lower(trim(p_email)) and role='owner' and status='pending') then raise exception 'invitation_pending';end if;
 if (select count(*) from public.audit_events where actor_id=auth.uid() and action='pilot.created' and created_at>now()-interval '1 day')>=5 then raise exception 'rate_limited';end if;
 insert into public.organizations(name,country,timezone,locale) values(p_name,p_country,p_timezone,p_locale) returning id into org;
 insert into public.saas_accounts(organization_id,status,pilot_ends_at) values(org,'pilot',now()+interval '30 days');
 token:=encode(extensions.gen_random_bytes(32),'hex');
 insert into public.organization_invitations(organization_id,email,role,token_hash,invited_by) values(org,lower(trim(p_email)),'owner',encode(extensions.digest(token,'sha256'),'hex'),auth.uid()) returning id into invitation;
 insert into public.email_outbox(organization_id,recipient,template,payload,dedupe_key) values(org,lower(trim(p_email)),'invitation',jsonb_build_object('token',token,'invitation_id',invitation),invitation::text);
 perform private.audit(null,'pilot.created',org::text);return org;
end $$;

create function public.platform_overview() returns table(organization_id uuid,name text,status text,expires_at timestamptz,locations bigint,owner_email text)
language plpgsql security definer set search_path = '' as $$
begin
 if not private.is_platform() then raise exception 'access_denied' using errcode='42501';end if;
 return query select o.id,o.name,s.status,coalesce(s.pilot_ends_at,s.current_period_end,s.trial_ends_at),
 (select count(*) from public.locations l where l.organization_id=o.id and l.active),
 (select u.email::text from public.organization_memberships m join auth.users u on u.id=m.user_id where m.organization_id=o.id and m.role='owner' and m.status='active' limit 1)
 from public.organizations o join public.saas_accounts s on s.organization_id=o.id order by o.created_at desc limit 200;
end $$;

revoke execute on function public.invite_member(uuid,text,text,uuid[]),public.accept_invitation(text),public.revoke_invitation(uuid),public.team_directory(uuid),public.create_pilot(text,text,text,text,text),public.platform_overview() from public,anon,authenticated;
grant execute on function public.invite_member(uuid,text,text,uuid[]),public.accept_invitation(text),public.revoke_invitation(uuid),public.team_directory(uuid),public.create_pilot(text,text,text,text,text),public.platform_overview() to authenticated;
