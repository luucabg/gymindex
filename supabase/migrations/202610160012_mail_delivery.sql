alter table public.email_outbox add column first_attempt_at timestamptz;
alter table public.email_outbox add column sent_at timestamptz;

create table public.email_delivery_events (
 id text primary key,
 provider_id text not null,
 status text not null check(status in ('sent','delivered','delivery_delayed','bounced','complained','failed','suppressed')),
 occurred_at timestamptz not null,
 created_at timestamptz not null default now()
);
create index email_delivery_provider_idx on public.email_delivery_events(provider_id,occurred_at desc);
create table public.email_suppressions (
 recipient text primary key,
 reason text not null check(reason in ('bounced','complained','suppressed')),
 created_at timestamptz not null default now()
);
alter table public.email_delivery_events enable row level security;
alter table public.email_suppressions enable row level security;
revoke all on public.email_delivery_events,public.email_suppressions from public,anon,authenticated,service_role;

-- Freeze the content when queued, so retries reuse exactly the same provider request.
create function private.snapshot_invitation_email() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if new.template='invitation' then
  select new.payload||jsonb_build_object('academy',o.name,'locale',o.locale,'role',i.role,'expires',i.expires_at)
  into new.payload from public.organization_invitations i join public.organizations o on o.id=i.organization_id
  where i.id=(new.payload->>'invitation_id')::uuid and i.organization_id=new.organization_id and i.email=new.recipient;
  if new.payload is null then raise exception 'invalid_invitation';end if;
 end if;
 return new;
end $$;
revoke all on function private.snapshot_invitation_email() from public,anon,authenticated,service_role;
create trigger snapshot_invitation_email before insert on public.email_outbox for each row execute function private.snapshot_invitation_email();
update public.email_outbox e set payload=e.payload||jsonb_build_object('academy',o.name,'locale',o.locale,'role',i.role,'expires',i.expires_at)
from public.organization_invitations i join public.organizations o on o.id=i.organization_id
where e.dedupe_key=i.id::text and e.status in ('pending','failed') and e.attempts=0;
-- An old in-flight request has unknown delivery status. Never resend it with changed content.
update public.email_outbox set first_attempt_at=coalesce(locked_at,created_at) where attempts>0;

drop function public.claim_email();
create function public.claim_email(p_org uuid default null,p_recipients text[] default null,p_invitation uuid default null) returns setof public.email_outbox
language plpgsql security definer set search_path='' as $$
begin
 perform pg_advisory_xact_lock(927032);
 update public.email_outbox e set status='cancelled',payload='{}',error_code='recipient_suppressed',locked_at=null
 where e.status in ('pending','failed') and exists(select 1 from public.email_suppressions s where s.recipient=e.recipient);
 update public.email_outbox set status='cancelled',payload='{}',error_code='delivery_uncertain',locked_at=null
 where status in ('pending','failed','processing') and first_attempt_at<now()-interval '22 hours';
 return query update public.email_outbox set status='processing',locked_at=now(),attempts=attempts+1,first_attempt_at=coalesce(first_attempt_at,now()) where id=(
  select e.id from public.email_outbox e where e.attempts<5 and e.available_at<=now()
  and (p_org is null or e.organization_id=p_org) and (p_recipients is null or e.recipient=any(p_recipients))
  and (p_invitation is null or e.dedupe_key=p_invitation::text)
  and (e.status in ('pending','failed') or (e.status='processing' and e.locked_at<now()-interval '5 minutes'))
  and (e.first_attempt_at is not null or (select count(*) from public.email_outbox where first_attempt_at>now()-interval '24 hours')<80)
  order by e.created_at for update skip locked limit 1
 ) returning *;
end $$;

create or replace function public.finish_email(p_id uuid,p_attempt integer,p_sent boolean,p_provider text default null,p_error text default null)
returns void language plpgsql security definer set search_path='' as $$
begin
 if p_sent and (p_provider is null or length(p_provider)>128) then raise exception 'invalid_provider';end if;
 update public.email_outbox set
 status=case when p_sent then 'sent' when p_error in ('invitation_inactive','invalid_template','recipient_not_allowed','mail_http_422','mail_http_403') then 'cancelled' else 'failed' end,
 provider_id=p_provider,error_code=left(p_error,60),sent_at=case when p_sent then now() else null end,
 payload=case when p_sent or p_error in ('invitation_inactive','invalid_template','recipient_not_allowed','mail_http_422','mail_http_403') then '{}'::jsonb else payload end,
 available_at=now()+interval '5 minutes'*least(attempts,5),locked_at=null
 where id=p_id and attempts=p_attempt and status='processing' and locked_at>now()-interval '5 minutes';
 if not found then raise exception 'stale_job';end if;
end $$;

create or replace function public.email_job_context(p_id uuid,p_attempt integer) returns table(valid boolean,locale text)
language sql stable security definer set search_path='' as $$
 select i.status='pending' and i.expires_at>now() and e.first_attempt_at>now()-interval '22 hours'
 and e.locked_at>now()-interval '5 minutes' and e.recipient=i.email and e.organization_id=i.organization_id
 and not exists(select 1 from public.email_suppressions s where s.recipient=e.recipient)
 and (private.actor_can_access(i.invited_by,i.organization_id,null,'settings')
 or (i.role='owner' and exists(select 1 from public.platform_roles pr join auth.users u on u.id=pr.user_id where pr.user_id=i.invited_by and u.email_confirmed_at is not null and (u.banned_until is null or u.banned_until<now())))),o.locale
 from public.email_outbox e join public.organization_invitations i on i.id=(e.payload->>'invitation_id')::uuid
 join public.organizations o on o.id=i.organization_id where e.id=p_id and e.status='processing' and e.attempts=p_attempt;
$$;

create function public.record_email_event(p_id text,p_provider text,p_status text,p_recipient text,p_occurred timestamptz) returns void
language plpgsql security definer set search_path='' as $$
begin
 if length(p_id)>128 or length(p_provider)>128 or length(p_recipient)>254 or p_occurred>now()+interval '5 minutes' then raise exception 'invalid_event';end if;
 insert into public.email_delivery_events(id,provider_id,status,occurred_at) values(p_id,p_provider,p_status,p_occurred) on conflict(id) do nothing;
 if p_status in ('bounced','complained','suppressed') then
  insert into public.email_suppressions(recipient,reason) values(lower(trim(p_recipient)),p_status) on conflict(recipient) do nothing;
 end if;
end $$;

-- Expose only the delivery state after checking the caller's academy permissions.
create function public.invitation_delivery(p_org uuid) returns table(invitation_id uuid,delivery text,sent_at timestamptz)
language plpgsql stable security definer set search_path='' as $$
begin
 if not private.is_platform() then perform private.assert_access(p_org,null,'settings',false);end if;
 return query select i.id,case
  when exists(select 1 from public.email_suppressions s where s.recipient=i.email) then 'suppressed'
  else coalesce((select d.status from public.email_delivery_events d where d.provider_id=e.provider_id
    order by case d.status when 'complained' then 7 when 'bounced' then 6 when 'suppressed' then 5 when 'failed' then 4 when 'delivered' then 3 when 'delivery_delayed' then 2 else 1 end desc,d.occurred_at desc limit 1),e.status,'pending') end,e.sent_at
 from public.organization_invitations i left join public.email_outbox e on e.dedupe_key=i.id::text
 where i.organization_id=p_org order by i.created_at desc limit 30;
end $$;
revoke all on function public.claim_email(uuid,text[],uuid),public.record_email_event(text,text,text,text,timestamptz),public.invitation_delivery(uuid) from public,anon,authenticated;
grant execute on function public.claim_email(uuid,text[],uuid),public.record_email_event(text,text,text,text,timestamptz) to service_role;
grant execute on function public.invitation_delivery(uuid) to authenticated;

create function public.resend_invitation(p_id uuid) returns uuid language plpgsql security definer set search_path='' as $$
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
 if (select count(*) from public.email_outbox where created_at>now()-interval '24 hours')>=80 then raise exception 'rate_limited';end if;
 update public.organization_invitations set status='revoked' where id=p_id;
 update public.email_outbox set status='cancelled',payload='{}' where dedupe_key=p_id::text and status in ('pending','failed');
 token:=encode(extensions.gen_random_bytes(32),'hex');
 insert into public.organization_invitations(organization_id,email,role,location_ids,token_hash,invited_by)
 values(invitation.organization_id,invitation.email,invitation.role,invitation.location_ids,encode(extensions.digest(token,'sha256'),'hex'),auth.uid()) returning id into replacement;
 insert into public.email_outbox(organization_id,recipient,template,payload,dedupe_key)
 values(invitation.organization_id,invitation.email,'invitation',jsonb_build_object('token',token,'invitation_id',replacement),replacement::text);
 perform private.audit(invitation.organization_id,'invitation.resent',replacement::text);return replacement;
end $$;
revoke all on function public.resend_invitation(uuid) from public,anon;
grant execute on function public.resend_invitation(uuid) to authenticated;
