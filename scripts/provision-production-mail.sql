-- Explicitly apply only to the verified gymindex production project.
-- Reuses Vault and the existing mail endpoint. Never changes staging allowlists.
begin;
do $$ begin
 if not exists(select 1 from private.saas_provider_policy where environment='live' and account_id='acct_1URcU0L1q22tuLIq') then
  raise exception 'gymindex_production_required';
 end if;
 if not exists(select 1 from vault.secrets where name='gymindex_mail_cron') then
  raise exception 'existing_cron_credential_required';
 end if;
end $$;
create or replace function private.dispatch_due_mail() returns bigint
language plpgsql security definer set search_path='' as $$
declare request_id bigint;
begin
 if not exists(select 1 from public.email_outbox where lower(recipient) not like '%.test'
  and (delivery_provider is null or delivery_provider='resend') and attempts<5 and available_at<=now()
  and (status in ('pending','failed') or (status='processing' and locked_at<now()-interval '5 minutes'))) then return null;end if;
 select net.http_post(url:='https://gymindex.app/api/cron/mail',
  headers:=jsonb_build_object('Content-Type','application/json','Authorization','Bearer '||(select decrypted_secret from vault.decrypted_secrets where name='gymindex_mail_cron')),
  body:='{}'::jsonb,timeout_milliseconds:=50000) into request_id;
 return request_id;
end $$;
revoke all on function private.dispatch_due_mail() from public,anon,authenticated,service_role;
select cron.schedule('gymindex-mail-retry','*/5 * * * *','select private.dispatch_due_mail()');
commit;
