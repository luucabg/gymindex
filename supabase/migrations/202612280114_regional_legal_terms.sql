-- Deploy before the new forms. No changes to previous acceptance records.
alter table public.account_terms_acceptances
 drop constraint account_terms_acceptances_version_check,
 drop constraint account_terms_acceptances_scope_check,
 add constraint account_terms_acceptances_version_check
  check(version in ('2026-10-19','2026-10-31','2026-12-28')),
 add constraint account_terms_acceptances_scope_check
  check(scope in ('account','academy') or (scope='student' and version='2026-12-28'));

create or replace function private.record_signup_terms() returns trigger
language plpgsql security definer set search_path='' as $$
declare
 meta jsonb:=new.raw_user_meta_data;
 accepted_scope text;
begin
 if meta->>'terms_version'='2026-12-28' and meta->>'student_access'='true'
  and meta->>'student_terms_accepted'='true' and meta->>'terms_accepted'='false' then
  accepted_scope:='student';
 elsif meta->>'terms_version' in ('2026-10-19','2026-10-31','2026-12-28')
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
 if p_version is null or p_version not in ('2026-10-19','2026-10-31','2026-12-28')
  or p_locale is null or p_locale not in ('es','en','pt') then raise exception 'invalid_terms';end if;
 insert into public.account_terms_acceptances(user_id,version,scope,locale)
 values(auth.uid(),p_version,'academy',p_locale) on conflict do nothing;
end $$;

-- A published regional notice does not open a market. Apply to new contracts
-- and pilots alike, without changing existing data, access or cancellation.
create function private.check_academy_market() returns trigger
language plpgsql security invoker set search_path='' as $$
begin
 if new.country='RU' and (tg_op='INSERT' or old.country is distinct from new.country) then
  raise exception 'country_unavailable';
 end if;
 return new;
end $$;
revoke all on function private.check_academy_market() from public,anon,authenticated;
create trigger check_academy_market before insert or update of country on public.organizations
 for each row execute function private.check_academy_market();
