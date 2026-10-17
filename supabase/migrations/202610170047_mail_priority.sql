-- Local file delivery has no external provider quota. Real mail retains its daily cap.
alter table public.email_outbox add column delivery_provider text check(delivery_provider in ('resend','local'));
update public.email_outbox set delivery_provider=case when provider_id like 'local:%' then 'local' else 'resend' end where first_attempt_at is not null;
create index email_external_budget on public.email_outbox(first_attempt_at) where delivery_provider='resend';
drop function public.claim_email(uuid,text[],uuid);
create function public.claim_email(p_org uuid default null,p_recipients text[] default null,p_invitation uuid default null,p_provider text default 'resend',p_message text default null) returns setof public.email_outbox
language plpgsql security definer set search_path='' as $$
declare used integer;
begin
 if p_provider not in ('resend','local') or p_provider is null then raise exception 'invalid_provider';end if;
 perform pg_advisory_xact_lock(927032);
 update public.email_outbox e set status='cancelled',payload='{}',error_code='recipient_suppressed',locked_at=null
 where e.status in ('pending','failed') and exists(select 1 from public.email_suppressions s where s.recipient=e.recipient);
 update public.email_outbox set status='cancelled',payload='{}',error_code='delivery_uncertain',locked_at=null
 where status in ('pending','failed','processing') and first_attempt_at<now()-interval '22 hours';
 update public.email_outbox e set status='cancelled',payload='{}',error_code='code_expired',locked_at=null
 where e.template='payer_code' and e.status in ('pending','failed') and not exists(
  select 1 from public.payer_identity_codes c where c.id::text=e.payload->>'challenge' and c.expires_at>now() and c.used_at is null);
 select count(*) into used from public.email_outbox where delivery_provider='resend' and first_attempt_at>now()-interval '24 hours';
 return query update public.email_outbox set status='processing',locked_at=now(),attempts=attempts+1,
 first_attempt_at=coalesce(first_attempt_at,now()),delivery_provider=coalesce(delivery_provider,p_provider) where id=(
  select e.id from public.email_outbox e where e.attempts<5 and e.available_at<=now()
  and (e.delivery_provider is null or e.delivery_provider=p_provider)
  and (p_provider<>'local' or e.recipient like '%@example.test')
  and (p_org is null or e.organization_id=p_org) and (p_recipients is null or e.recipient=any(p_recipients))
  and (p_invitation is null or e.dedupe_key=p_invitation::text) and (p_message is null or e.dedupe_key=p_message)
  and (e.status in ('pending','failed') or (e.status='processing' and e.locked_at<now()-interval '5 minutes'))
  and (p_provider='local' or e.first_attempt_at is not null or used<case when e.template in ('payer_code','invitation') then 80 else 60 end)
  order by case e.template when 'payer_code' then 0 when 'invitation' then 1 else 2 end,e.created_at,e.id
  for update skip locked limit 1
 ) returning *;
end $$;
revoke all on function public.claim_email(uuid,text[],uuid,text,text) from public,anon,authenticated;
grant execute on function public.claim_email(uuid,text[],uuid,text,text) to service_role;
