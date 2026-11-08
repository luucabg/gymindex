-- Keep retention review alerts stable across bounded batches. No account,
-- deadline, consent, payment or deletion guard is changed by this migration.
create or replace function public.advance_trial_retention() returns jsonb language plpgsql security definer set search_path='' as $$
declare t public.trial_retention; a public.saas_accounts; stage text; problem text; n integer=0;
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
   else update public.trial_retention set state='held',hold_reason=problem,checked_at=now() where organization_id=t.organization_id;
   end if;
  else update public.trial_retention set checked_at=now() where organization_id=t.organization_id;end if;
 end loop;
 -- Report persistent holds across all batches. A healthy batch cannot resolve
 -- an account that was deliberately retained by an earlier batch.
 return jsonb_build_object('processed',n,'held',(select count(*) from public.trial_retention where state='held'));
end $$;
revoke all on function public.advance_trial_retention() from public,anon,authenticated;
grant execute on function public.advance_trial_retention() to service_role;

create or replace function private.operation_notice_message(p_id uuid) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare notice private.operation_notices;config private.operation_monitor_config;title text;label text;body text;retention_review boolean;
begin
 select * into notice from private.operation_notices where id=p_id;
 select * into config from private.operation_monitor_config where singleton;
 if notice.id is null then raise exception 'notice_not_found';end if;
 retention_review=notice.task='billing' and (notice.snapshot->>'error_code'='trial_retention_requires_review'
  or (notice.kind='recovered' and exists(select 1 from private.operation_notices n where n.episode=notice.episode
   and n.kind='opened' and n.snapshot->>'error_code'='trial_retention_requires_review')));
 label=case when retention_review then 'Conservación de datos' else case notice.task when 'mail' then 'Correos' when 'billing' then 'Conciliación de cobros' when 'files' then 'Limpieza de archivos' else 'Procesamiento facial' end end;
 title=case when notice.kind='opened' then 'Revisar: ' else 'Recuperado: ' end||label;
 body=title||E'\n\nEntorno: '||coalesce(config.environment,'sin configurar')||E'\nComprobado: '||
  to_char(notice.created_at at time zone 'UTC','YYYY-MM-DD HH24:MI:SS')||E' UTC\nPendientes: '||coalesce(notice.snapshot#>>'{backlog,pending}','0')||
  E'\nFallidos: '||coalesce(notice.snapshot#>>'{backlog,failed}','0');
 if notice.kind='opened' then
  if retention_review then
   body=body||E'\n\nHay cuentas de prueba pendientes de revisión antes de su borrado. Sus datos se conservan por seguridad. Revisa los registros que deben conservarse y el aviso previo de borrado en el panel de operación.';
  else body=body||E'\n\nRevisa el proceso y su cola antes de reintentar. No repitas cargos para resolver el aviso.';end if;
 else body=body||E'\n\nLa comprobación actual ya no detecta la incidencia anterior.';end if;
 body=body||E'\n\nPanel de operación: '||coalesce(config.origin,'')||E'/es/platform\nIdentificador: '||notice.id::text;
 return jsonb_build_object('from','gymindex <no-reply@gymindex.app>','to',jsonb_build_array(config.recipient),
  'subject','[gymindex '||coalesce(config.environment,'sin configurar')||'] '||title,'text',body,
  'tags',jsonb_build_array(jsonb_build_object('name','gymindex_environment','value',config.environment)));
end $$;
revoke all on function private.operation_notice_message(uuid) from public,anon,authenticated,service_role;
