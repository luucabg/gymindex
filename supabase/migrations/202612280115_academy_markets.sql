-- Deploy before the new forms. No changes to previous acceptance records.
alter table public.account_terms_acceptances
 drop constraint account_terms_acceptances_version_check,
 drop constraint account_terms_acceptances_scope_check,
 add constraint account_terms_acceptances_version_check
  check(version in ('2026-10-19','2026-10-31','2026-12-28','2026-12-28-r2')),
 add constraint account_terms_acceptances_scope_check
  check(scope in ('account','academy') or (scope='student' and version in ('2026-12-28','2026-12-28-r2')));

create or replace function private.record_signup_terms() returns trigger
language plpgsql security definer set search_path='' as $$
declare
 meta jsonb:=new.raw_user_meta_data;
 accepted_scope text;
begin
 if meta->>'terms_version' in ('2026-12-28','2026-12-28-r2') and meta->>'student_access'='true'
  and meta->>'student_terms_accepted'='true' and meta->>'terms_accepted'='false' then
  accepted_scope:='student';
 elsif meta->>'terms_version' in ('2026-10-19','2026-10-31','2026-12-28','2026-12-28-r2')
  and meta->>'terms_accepted'='true' and meta->>'student_access' is distinct from 'true'
  and meta->>'student_terms_accepted' is distinct from 'true' then
  accepted_scope:='account';
 end if;
 if accepted_scope is not null and meta->>'locale' in ('es','en','pt') then
  insert into public.account_terms_acceptances(user_id,version,scope,locale)
  values(new.id,meta->>'terms_version',accepted_scope,meta->>'locale');
 end if;
 return new;
end $$;

create or replace function public.accept_academy_terms(p_version text,p_locale text) returns void
language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null or not exists(select 1 from auth.users where id=auth.uid() and email_confirmed_at is not null and (banned_until is null or banned_until<now())) then raise exception 'access_denied';end if;
 if p_version is null or p_version not in ('2026-10-19','2026-10-31','2026-12-28','2026-12-28-r2')
  or p_locale is null or p_locale not in ('es','en','pt') then raise exception 'invalid_terms';end if;
 insert into public.account_terms_acceptances(user_id,version,scope,locale)
 values(auth.uid(),p_version,'academy',p_locale) on conflict do nothing;
end $$;

-- Document preparation only. Keep the existing location permissions, review,
-- retry, signature and release checks, including the legacy OTHER pathway.
alter table public.biometric_policies
 drop constraint biometric_policies_country_code_check,
 add constraint biometric_policies_country_code_check check (
  country_code in ('ES','IE','PT','DE','FR','PL','IT','NL','BR','GE','US','GB','AT','BE','BG','HR','CY','CZ','DK','EE','FI','GR','HU','LV','LT','LU','MT','RO','SK','SI','SE','MX','CO','AR','OTHER')
  and (country_code is distinct from 'US' or supervisory_authority is not null)
 );

do $migration$
declare
 definition text:=pg_get_functiondef('public.publish_local_biometric_policy(uuid,uuid,text,text,text,text,text,integer,boolean,text,text,text)'::regprocedure);
 original constant text:=$countries$('ES','IE','DE','PT','BR','GE','OTHER')$countries$;
 regional constant text:=$authority$('DE','OTHER')$authority$;
begin
 if position(original in definition)=0 or (length(definition)-length(replace(definition,regional,'')))<>2*length(regional) then
  raise exception 'unexpected_local_policy_definition';
 end if;
 definition:=replace(definition,original,$countries$('ES','IE','PT','DE','FR','PL','IT','NL','BR','GE','US','GB','AT','BE','BG','HR','CY','CZ','DK','EE','FI','GR','HU','LV','LT','LU','MT','RO','SK','SI','SE','MX','CO','AR','OTHER')$countries$);
 execute replace(definition,regional,$authority$('DE','US','OTHER')$authority$);
end $migration$;
