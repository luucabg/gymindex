create table private.retired_organization_sports (
  organization_id uuid not null references public.organizations(id) on delete cascade,
  discipline text not null,
  primary key (organization_id, discipline)
);
alter table private.retired_organization_sports enable row level security;
revoke all on private.retired_organization_sports from public, anon, authenticated, service_role;

create function public.organization_sport_usage(p_org uuid)
returns table(discipline text, schedules bigint, upcoming bigint, students bigint, contracts bigint)
language plpgsql stable security definer set search_path = '' as $$
begin
  perform private.assert_access(p_org, null, 'settings', false);
  return query
  select sport.name,
    (select count(*) from public.class_schedules s
      where s.organization_id=p_org and s.active and lower(btrim(s.discipline))=lower(btrim(sport.name))),
    (select count(*) from public.class_sessions s
      where s.organization_id=p_org and s.status='scheduled' and s.starts_at>=now() and lower(btrim(s.discipline))=lower(btrim(sport.name))),
    (select count(*) from public.student_disciplines d join public.students s on s.id=d.student_id
      where d.organization_id=p_org and d.active and s.active and lower(btrim(d.discipline))=lower(btrim(sport.name))),
    (select count(*) from public.student_contracts c
      where c.organization_id=p_org and c.status<>'cancelled' and lower(btrim(c.discipline))=lower(btrim(sport.name)))
  from public.organizations o cross join lateral unnest(o.disciplines) sport(name)
  where o.id=p_org;
end $$;

create function public.save_organization_sports(p_org uuid, p_expected text[], p_disciplines text[])
returns void language plpgsql security definer set search_path = '' as $$
declare previous text[]; updated text[];
begin
  perform private.assert_access(p_org, null, 'settings');
  if p_disciplines is null or cardinality(p_disciplines) not between 1 and 12
    or exists(select 1 from unnest(p_disciplines) d where d is null or length(btrim(d)) not between 1 and 60)
    or cardinality(p_disciplines)<>(select count(distinct lower(btrim(d))) from unnest(p_disciplines) d)
  then raise exception 'invalid_sports'; end if;

  select disciplines into strict previous from public.organizations where id=p_org for update;
  select array_agg(coalesce((select old from unnest(previous) old where lower(btrim(old))=lower(btrim(d)) limit 1), btrim(d)) order by position)
    into updated from unnest(p_disciplines) with ordinality as sport(d, position);
  if previous=updated then return; end if;
  if previous is distinct from p_expected then raise exception 'sports_changed'; end if;
  if exists(select 1 from public.organization_sport_usage(p_org) s
    where not(s.discipline=any(updated)) and (s.schedules+s.upcoming+s.students+s.contracts)>0)
  then raise exception 'sport_in_use'; end if;

  insert into private.retired_organization_sports(organization_id, discipline)
    select p_org, lower(btrim(sport)) from unnest(previous) sport where not(sport=any(updated))
    on conflict do nothing;
  delete from private.retired_organization_sports
    where organization_id=p_org and discipline in (select lower(btrim(sport)) from unnest(updated) sport);
  update public.organizations set disciplines=updated where id=p_org;
  perform private.audit(p_org, 'organization.sports_updated', p_org::text);
end $$;

-- A catalog edit holds FOR UPDATE. A new use takes FOR KEY SHARE before it can commit.
create function private.guard_organization_sport() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op='UPDATE' and new.discipline is not distinct from old.discipline then
    if tg_table_name='class_sessions' then
      if old.status='scheduled' and old.starts_at>=now() then return new; end if;
    elsif tg_table_name='student_contracts' then
      if old.status<>'cancelled' then return new; end if;
    elsif old.active then return new;
    end if;
  end if;
  if tg_table_name='student_disciplines' then
    if not exists(select 1 from public.students where id=new.student_id and active) then return new; end if;
  end if;
  perform 1 from public.organizations where id=new.organization_id for key share;
  if exists(select 1 from private.retired_organization_sports
    where organization_id=new.organization_id and discipline=lower(btrim(new.discipline)))
  then raise exception 'invalid_discipline'; end if;
  return new;
end $$;

create trigger class_schedule_sport before insert or update of discipline, active on public.class_schedules
for each row when (new.active) execute function private.guard_organization_sport();
create trigger standalone_class_sport before insert or update of discipline, starts_at, status on public.class_sessions
for each row when (new.schedule_id is null and new.status='scheduled' and new.starts_at>=now()) execute function private.guard_organization_sport();
create trigger student_discipline_sport before insert or update of discipline, active on public.student_disciplines
for each row when (new.active) execute function private.guard_organization_sport();
create trigger student_contract_sport before insert or update of discipline on public.student_contracts
for each row when (new.discipline is not null and new.status<>'cancelled') execute function private.guard_organization_sport();

revoke all on function private.guard_organization_sport() from public, anon, authenticated, service_role;
revoke all on function public.organization_sport_usage(uuid), public.save_organization_sports(uuid,text[],text[]) from public, anon, authenticated, service_role;
grant execute on function public.organization_sport_usage(uuid), public.save_organization_sports(uuid,text[],text[]) to authenticated;
