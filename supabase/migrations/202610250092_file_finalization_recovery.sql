-- New finalization leases coexist with the old API during deployment.
-- Legacy processing rows have no lease and are never taken from an old request.
alter table public.stored_objects add column finalize_lease uuid;
alter table public.stored_objects add column finalize_started_at timestamptz;
alter table public.stored_objects add constraint file_finalize_lease_pair
 check ((finalize_lease is null)=(finalize_started_at is null));

create function public.claim_file_finalization(p_id uuid) returns public.stored_objects
language plpgsql security definer set search_path='' as $$
declare object public.stored_objects;
begin
 select * into object from public.stored_objects where id=p_id for update;
 perform private.assert_access(object.organization_id,object.location_id,case object.purpose
  when 'product' then 'inventory' when 'logo' then 'settings' when 'team_logo' then 'settings'
  when 'student_photo' then 'students' else 'attendance' end);
 if object.uploaded_by is distinct from auth.uid() or object.expires_at<=now() then raise exception 'access_denied';end if;
 if object.status='ready' then return object;end if;
 if object.status<>'reserved' and not (object.status='processing' and object.finalize_lease is not null
  and object.finalize_started_at<=now()-interval '2 minutes') then return null;end if;
 update public.stored_objects set status='processing',final_key='private/'||organization_id||'/'||id,
  finalize_lease=gen_random_uuid(),finalize_started_at=now() where id=p_id returning * into object;
 return object;
end $$;

create function public.complete_file_finalization(p_id uuid,p_lease uuid,p_actor uuid,p_key text,
 p_bytes integer,p_width integer,p_height integer,p_mime text) returns void
language plpgsql security definer set search_path='' as $$
declare object public.stored_objects;
begin
 select * into object from public.stored_objects where id=p_id for update;
 if object.id is null or p_lease is null or object.finalize_lease is distinct from p_lease
  or object.status<>'processing' or object.finalize_started_at<=now()-interval '2 minutes'
  or p_key is distinct from 'private/'||object.organization_id||'/'||object.id
  then raise exception 'stale_file_finalization';end if;
 -- Existing completion rechecks permissions, expiration, quotas and photo hooks.
 perform public.complete_file(p_id,p_actor,p_key,p_bytes,p_width,p_height,p_mime);
end $$;

create function public.release_file_finalization(p_id uuid,p_lease uuid,p_retry boolean) returns boolean
language plpgsql security definer set search_path='' as $$
begin
 update public.stored_objects set status=case when p_retry then 'reserved' else 'rejected' end,
  finalize_lease=null,finalize_started_at=null
 where id=p_id and status='processing' and p_lease is not null and finalize_lease=p_lease;
 return found;
end $$;

revoke all on function public.claim_file_finalization(uuid),
 public.complete_file_finalization(uuid,uuid,uuid,text,integer,integer,integer,text),
 public.release_file_finalization(uuid,uuid,boolean) from public,anon,authenticated;
grant execute on function public.claim_file_finalization(uuid) to authenticated;
grant execute on function public.complete_file_finalization(uuid,uuid,uuid,text,integer,integer,integer,text),
 public.release_file_finalization(uuid,uuid,boolean) to service_role;
