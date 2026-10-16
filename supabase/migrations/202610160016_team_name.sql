-- A team name can be corrected without recreating its locations or subscription.
alter table public.locations add column created_at timestamptz not null default now();

create function public.save_organization_name(p_org uuid,p_name text) returns void
language plpgsql security definer set search_path = '' as $$
begin
 perform private.assert_access(p_org,null,'settings');
 if p_name is null or length(trim(p_name)) not between 2 and 100 then raise exception 'invalid_input';end if;
 update public.organizations set name=trim(p_name) where id=p_org;
 perform private.audit(p_org,'organization.renamed',p_org::text);
end $$;
revoke all on function public.save_organization_name(uuid,text) from public,anon,authenticated;
grant execute on function public.save_organization_name(uuid,text) to authenticated;
