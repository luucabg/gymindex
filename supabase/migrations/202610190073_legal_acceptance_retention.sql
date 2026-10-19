-- Future trials only. Existing deadlines, holds and policy opt-outs remain intact.
create or replace function private.enroll_trial() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if new.status='trialing' and (select enabled from private.trial_policy where id) then
  insert into public.trial_retention(organization_id,trial_ends_at,delete_after)
  values(new.organization_id,new.trial_ends_at,new.trial_ends_at+interval '30 days');
 end if;
 return new;
end $$;

-- Evidence of an affirmative action, never backfilled from mutable user metadata.
create table public.account_terms_acceptances (
 user_id uuid not null references auth.users(id) on delete cascade,
 version text not null check(version='2026-10-19'),
 scope text not null check(scope in ('account','academy')),
 locale text not null check(locale in ('es','en','pt')),
 accepted_at timestamptz not null default now(),
 primary key(user_id,version,scope)
);
alter table public.account_terms_acceptances enable row level security;
create policy account_terms_read on public.account_terms_acceptances for select to authenticated using(user_id=auth.uid());
grant select on public.account_terms_acceptances to authenticated;
revoke insert,update,delete on public.account_terms_acceptances from anon,authenticated;

create function private.record_signup_terms() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if new.raw_user_meta_data->>'terms_version'='2026-10-19'
  and new.raw_user_meta_data->>'terms_accepted'='true'
  and new.raw_user_meta_data->>'locale' in ('es','en','pt') then
  insert into public.account_terms_acceptances(user_id,version,scope,locale)
  values(new.id,'2026-10-19','account',new.raw_user_meta_data->>'locale');
 end if;
 return new;
end $$;
create trigger record_signup_terms after insert on auth.users for each row execute function private.record_signup_terms();

create function public.accept_academy_terms(p_version text,p_locale text) returns void
language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null or not exists(select 1 from auth.users where id=auth.uid() and email_confirmed_at is not null and (banned_until is null or banned_until<now())) then raise exception 'access_denied';end if;
 if p_version is distinct from '2026-10-19' or p_locale is null or p_locale not in ('es','en','pt') then raise exception 'invalid_terms';end if;
 insert into public.account_terms_acceptances(user_id,version,scope,locale)
 values(auth.uid(),p_version,'academy',p_locale) on conflict do nothing;
end $$;
revoke all on function public.accept_academy_terms(text,text) from public,anon;
grant execute on function public.accept_academy_terms(text,text) to authenticated;
revoke all on function private.record_signup_terms() from public,anon,authenticated;
