-- One active profile image per location, using the existing private upload pipeline.
alter table public.stored_objects add constraint objects_location_id_unique unique(organization_id,location_id,id);
alter table public.locations add column profile_photo_id uuid;
alter table public.locations add constraint location_photo_scope_fk
 foreign key(organization_id,id,profile_photo_id) references public.stored_objects(organization_id,location_id,id);
create index locations_profile_photo_idx on public.locations(profile_photo_id) where profile_photo_id is not null;

-- Read an active logo only within the user's location scope. Upload management stays owner/admin-only.
create policy active_location_photo_read on public.stored_objects for select to authenticated using(
 purpose='logo' and status='ready' and private.can_access(organization_id,location_id,'read')
 and exists(select 1 from public.locations l where l.organization_id=stored_objects.organization_id
  and l.id=stored_objects.location_id and l.profile_photo_id=stored_objects.id));

create function private.apply_location_photo() returns trigger language plpgsql security definer set search_path='' as $$
declare previous uuid;
begin
 if new.purpose<>'logo' then return new; end if;
 if new.status='reserved' and new.expected_bytes>65536 then raise exception 'profile_image_too_large'; end if;
 if new.session_id is not null then raise exception 'invalid_profile_image'; end if;
 if tg_op='UPDATE' and new.status='ready' and old.status='processing' then
  if new.bytes>65536 or new.width<>256 or new.height<>256 or new.mime<>'image/webp' then raise exception 'invalid_profile_image'; end if;
  select profile_photo_id into previous from public.locations where organization_id=new.organization_id and id=new.location_id for update;
  update public.locations set profile_photo_id=new.id where organization_id=new.organization_id and id=new.location_id;
  if previous is not null and previous<>new.id then
   update public.stored_objects set expires_at=now() where id=previous;
  end if;
  -- Active branding does not silently disappear after the general file retention period.
  new.expires_at='infinity'::timestamptz;
 end if;
 return new;
end $$;
revoke all on function private.apply_location_photo() from public,anon,authenticated;
create trigger location_photo_apply before insert or update on public.stored_objects
 for each row execute function private.apply_location_photo();

create function public.remove_location_photo(p_org uuid,p_location uuid,p_photo uuid) returns void
language plpgsql security definer set search_path='' as $$
declare current_photo uuid;
begin
 perform private.assert_access(p_org,p_location,'settings');
 perform pg_advisory_xact_lock(hashtextextended(p_org::text,3));
 select profile_photo_id into current_photo from public.locations where organization_id=p_org and id=p_location for update;
 if current_photo is null then return; end if;
 if current_photo is distinct from p_photo then raise exception 'photo_changed'; end if;
 update public.locations set profile_photo_id=null where organization_id=p_org and id=p_location;
 update public.stored_objects set expires_at=now() where id=current_photo;
 insert into public.audit_events(organization_id,actor_id,action,resource_id) values(p_org,auth.uid(),'location.photo_removed',p_location::text);
end $$;
revoke all on function public.remove_location_photo(uuid,uuid,uuid) from public,anon,authenticated;
grant execute on function public.remove_location_photo(uuid,uuid,uuid) to authenticated;
