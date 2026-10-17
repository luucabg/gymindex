-- Team branding is independent of every location image.
alter table public.stored_objects alter column location_id drop not null;
alter table public.stored_objects drop constraint stored_objects_purpose_check;
alter table public.stored_objects add constraint stored_objects_purpose_check check(purpose in ('logo','team_logo','product','class_photo','face_reference'));
alter table public.stored_objects add constraint object_location_kind check((purpose='team_logo' and location_id is null) or (purpose<>'team_logo' and location_id is not null));
alter table public.organizations add column logo_id uuid;
alter table public.organizations add constraint organization_logo_scope_fk foreign key(id,logo_id) references public.stored_objects(organization_id,id);
create policy active_team_logo_read on public.stored_objects for select to authenticated using(
 purpose='team_logo' and status='ready' and private.verified() and private.member_role(organization_id) is not null
 and exists(select 1 from public.organizations o where o.id=stored_objects.organization_id and o.logo_id=stored_objects.id));
-- Existing owner/admin policy also covers reservations. Scoped staff see only the active logo.
create policy team_logo_manage_read on public.stored_objects for select to authenticated using(purpose='team_logo' and private.can_access(organization_id,null,'settings'));
create or replace function public.reserve_file(p_org uuid,p_location uuid,p_session uuid,p_purpose text,p_size integer) returns public.stored_objects
language plpgsql security definer set search_path = '' as $$
declare object public.stored_objects;
begin
 perform private.assert_access(p_org,p_location,case p_purpose when 'product' then 'inventory' when 'logo' then 'settings' when 'team_logo' then 'settings' else 'attendance' end);
 if p_purpose='face_reference' then raise exception 'recognition_disabled';end if;
 if p_purpose='class_photo' and p_session is null then raise exception 'session_required';end if;
 perform pg_advisory_xact_lock(hashtextextended(p_org::text,3));
 if (select coalesce(sum(coalesce(bytes,expected_bytes)),0) from public.stored_objects where organization_id=p_org and status in ('reserved','processing','ready'))+p_size>104857600 then raise exception 'storage_quota';end if;
 if (select count(*) from public.stored_objects where organization_id=p_org and created_at>now()-interval '1 hour')>=20 then raise exception 'rate_limited';end if;
 insert into public.stored_objects(organization_id,location_id,session_id,uploaded_by,purpose,staging_key,expected_bytes,expires_at)
 values(p_org,p_location,p_session,auth.uid(),p_purpose,'staging/'||p_org||'/'||gen_random_uuid(),p_size,now()+interval '1 hour') returning * into object;
 return object;
end $$;

create or replace function public.claim_file(p_id uuid) returns boolean language plpgsql security definer set search_path = '' as $$
declare object public.stored_objects;
begin
 select * into object from public.stored_objects where id=p_id for update;
 perform private.assert_access(object.organization_id,object.location_id,case object.purpose when 'product' then 'inventory' when 'logo' then 'settings' when 'team_logo' then 'settings' else 'attendance' end);
 if object.uploaded_by<>auth.uid() or object.expires_at<=now() then raise exception 'access_denied';end if;
 if object.status<>'reserved' then return false;end if;
 update public.stored_objects set status='processing' where id=p_id;return true;
end $$;

-- Trusted validation result only. The caller must first load the reservation with the user's RLS client.
create or replace function public.complete_file(p_id uuid,p_actor uuid,p_key text,p_bytes integer,p_width integer,p_height integer,p_mime text) returns void
language plpgsql security definer set search_path = '' as $$
declare object public.stored_objects;
begin
 select * into object from public.stored_objects where id=p_id for update;
 if object.status<>'processing' or object.uploaded_by<>p_actor or object.expires_at<=now()
  or not private.actor_can_access(p_actor,object.organization_id,object.location_id,case object.purpose when 'product' then 'inventory' when 'logo' then 'settings' when 'team_logo' then 'settings' else 'attendance' end)
  or p_key not like 'private/'||object.organization_id||'/%'
  or p_width not between 1 and 8000 or p_height not between 1 and 8000 or p_width::bigint*p_height>24000000 or p_mime not in ('image/jpeg','image/png','image/webp') then raise exception 'invalid_file';end if;
 perform pg_advisory_xact_lock(hashtextextended(object.organization_id::text,3));
 if (select coalesce(sum(coalesce(bytes,expected_bytes)),0) from public.stored_objects where organization_id=object.organization_id and id<>p_id and status in ('reserved','processing','ready'))+p_bytes>104857600 then raise exception 'storage_quota';end if;
 update public.stored_objects set final_key=p_key,bytes=p_bytes,width=p_width,height=p_height,mime=p_mime,status='ready',
 expires_at=now()+case when purpose='class_photo' then interval '7 days' else interval '180 days' end where id=p_id;
 insert into public.audit_events(organization_id,actor_id,action,resource_id) values(object.organization_id,p_actor,'file.validated',p_id::text);
end $$;


create function private.apply_team_logo() returns trigger language plpgsql security definer set search_path='' as $$
declare previous uuid;
begin
 if new.purpose<>'team_logo' then return new;end if;
 if new.session_id is not null or new.expected_bytes>65536 then raise exception 'invalid_profile_image';end if;
 if tg_op='UPDATE' and new.status='ready' and old.status='processing' then
  if new.bytes>65536 or new.width<>256 or new.height<>256 or new.mime<>'image/webp' then raise exception 'invalid_profile_image';end if;
  select logo_id into previous from public.organizations where id=new.organization_id for update;
  update public.organizations set logo_id=new.id where id=new.organization_id;
  if previous is not null and previous<>new.id then update public.stored_objects set expires_at=now() where id=previous;end if;
  new.expires_at='infinity'::timestamptz;
 end if;
 return new;
end $$;
revoke all on function private.apply_team_logo() from public,anon,authenticated;
create trigger team_logo_apply before insert or update on public.stored_objects for each row execute function private.apply_team_logo();
create function public.remove_team_logo(p_org uuid,p_photo uuid) returns void language plpgsql security definer set search_path='' as $$
declare previous uuid;
begin
 perform private.assert_access(p_org,null,'settings');
 perform pg_advisory_xact_lock(hashtextextended(p_org::text,3));
 select logo_id into previous from public.organizations where id=p_org for update;
 if previous is null then return;end if;
 if previous is distinct from p_photo then raise exception 'photo_changed';end if;
 update public.organizations set logo_id=null where id=p_org;
 update public.stored_objects set expires_at=now() where id=previous;
 perform private.audit(p_org,'team.logo_removed',p_org::text);
end $$;
revoke all on function public.remove_team_logo(uuid,uuid) from public,anon,authenticated;
grant execute on function public.remove_team_logo(uuid,uuid) to authenticated;
