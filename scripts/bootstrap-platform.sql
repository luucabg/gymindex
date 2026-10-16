-- Maintenance only. Run against the explicitly selected development project.
-- psql -v selected_user_uuid=UUID_CHOSEN_BY_OWNER -f scripts/bootstrap-platform.sql
-- No public bootstrap route exists. MFA is still required by platform policies.
begin;
select set_config('gymindex.bootstrap_user', :'selected_user_uuid', true);
do $$
declare chosen uuid := current_setting('gymindex.bootstrap_user')::uuid;
begin
 if not exists(select 1 from auth.users where id=chosen and email_confirmed_at is not null and (banned_until is null or banned_until<now())) then
   raise exception 'A verified, explicitly selected Auth user is required';
 end if;
 insert into public.platform_roles(user_id) values(chosen) on conflict do nothing;
 insert into public.audit_events(actor_id,action,resource_id) values(chosen,'platform.bootstrap',chosen::text);
end $$;
commit;
-- Revocation: delete the selected UUID from platform_roles in an audited maintenance transaction.
