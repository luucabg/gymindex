-- Mail completion redacts payloads. The existing server-generated dedupe key
-- preserves the final-notice deadline and owner without retaining email content.
create or replace function public.advance_trial_retention() returns jsonb language plpgsql security definer set search_path='' as $$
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
    where e.organization_id=t.organization_id and e.template='trial_notice'
    and e.dedupe_key='trial:'||t.organization_id||':final:'||m.user_id||':'||extract(epoch from t.delete_after)::text
    and e.status='sent' and e.sent_at<=now()-interval '3 days'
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

