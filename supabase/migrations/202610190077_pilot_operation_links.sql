-- Search the full platform dataset before paginating. Platform access includes MFA.
create function public.platform_academy_page(p_search text default '',p_page integer default 0,p_selected uuid default null) returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare result jsonb;page integer:=greatest(0,least(coalesce(p_page,0),100000));
begin
 if not private.is_platform() then raise exception 'access_denied' using errcode='42501';end if;
 with directory as (
  select o.id organization_id,o.name,o.created_at,s.status,coalesce(s.pilot_ends_at,s.current_period_end,s.trial_ends_at) expires_at,
   (select count(*) from public.locations l where l.organization_id=o.id and l.active) locations,
   (select u.email::text from public.organization_memberships m join auth.users u on u.id=m.user_id where m.organization_id=o.id and m.role='owner' and m.status='active' order by m.user_id limit 1) owner_email
  from public.organizations o join public.saas_accounts s on s.organization_id=o.id
 ), filtered as (
  select * from directory where strpos(lower(name||' '||coalesce(owner_email,'')),lower(left(trim(coalesce(p_search,'')),100)))>0
 ), batch as (select * from filtered order by created_at desc,organization_id limit 25 offset page*25)
 select jsonb_build_object('items',coalesce((select jsonb_agg(to_jsonb(b)-'created_at' order by b.created_at desc,b.organization_id) from batch b),'[]'::jsonb),
  'total',(select count(*) from filtered),'page',page,
  'selected',(select to_jsonb(d)-'created_at' from directory d where d.organization_id=p_selected)) into result;
 return result;
end $$;

-- Names only, filtered by location and existing inventory permissions. Includes inactive
-- students: administrative enrolment status does not prevent buying equipment.
create function public.stock_buyer_options(p_location uuid,p_search text default '') returns table(id uuid,name text)
language plpgsql stable security definer set search_path='' as $$
declare org uuid;
begin
 select l.organization_id into org from public.locations l where l.id=p_location;
 if org is null or not private.can_access(org,p_location,'inventory') then raise exception 'access_denied' using errcode='42501';end if;
 return query select s.id,s.name from public.students s where s.organization_id=org and s.location_id=p_location
  and strpos(lower(s.name),lower(left(trim(coalesce(p_search,'')),80)))>0 order by s.name,s.id limit 26;
end $$;
revoke all on function public.platform_academy_page(text,integer,uuid),public.stock_buyer_options(uuid,text) from public,anon;
grant execute on function public.platform_academy_page(text,integer,uuid),public.stock_buyer_options(uuid,text) to authenticated;
