-- Compatible rollout. Existing evidence and clients retain their accepted version.
alter table public.account_terms_acceptances
 drop constraint account_terms_acceptances_version_check;
alter table public.account_terms_acceptances
 add constraint account_terms_acceptances_version_check check(version in ('2026-10-19','2026-10-31'));

create or replace function private.record_signup_terms() returns trigger
language plpgsql security definer set search_path='' as $$
begin
 if new.raw_user_meta_data->>'terms_version' in ('2026-10-19','2026-10-31')
  and new.raw_user_meta_data->>'terms_accepted'='true'
  and new.raw_user_meta_data->>'locale' in ('es','en','pt') then
  insert into public.account_terms_acceptances(user_id,version,scope,locale)
  values(new.id,new.raw_user_meta_data->>'terms_version','account',new.raw_user_meta_data->>'locale');
 end if;
 return new;
end $$;

create or replace function public.accept_academy_terms(p_version text,p_locale text) returns void
language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null or not exists(select 1 from auth.users where id=auth.uid() and email_confirmed_at is not null and (banned_until is null or banned_until<now())) then raise exception 'access_denied';end if;
 if p_version is null or p_version not in ('2026-10-19','2026-10-31')
  or p_locale is null or p_locale not in ('es','en','pt') then raise exception 'invalid_terms';end if;
 insert into public.account_terms_acceptances(user_id,version,scope,locale)
 values(auth.uid(),p_version,'academy',p_locale) on conflict do nothing;
end $$;
