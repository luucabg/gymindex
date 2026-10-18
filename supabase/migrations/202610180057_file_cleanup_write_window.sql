-- Track the destination before uploading, so an interrupted request cannot
-- create a final object that the cleanup worker cannot find.
create or replace function public.claim_file(p_id uuid) returns boolean
language plpgsql security definer set search_path='' as $$
declare object public.stored_objects;
begin
 select * into object from public.stored_objects where id=p_id for update;
 perform private.assert_access(object.organization_id,object.location_id,case object.purpose when 'product' then 'inventory' when 'logo' then 'settings' when 'team_logo' then 'settings' else 'attendance' end);
 if object.uploaded_by<>auth.uid() or object.expires_at<=now() then raise exception 'access_denied';end if;
 if object.status<>'reserved' then return false;end if;
 update public.stored_objects set status='processing',final_key='private/'||organization_id||'/'||id where id=p_id;
 return true;
end $$;

-- Access expires immediately. Physical cleanup waits out the signed upload
-- window and gives an in-flight, bounded finalization request time to stop.
create or replace function public.claim_expired_files(p_limit integer default 10)
returns table(id uuid,staging_key text,final_key text,lease uuid)
language sql security definer set search_path='' as $$
 with batch as (select o.id from public.stored_objects o where o.status<>'deleted'
  and o.expires_at<=now()-interval '1 minute' and o.created_at<=now()-interval '10 minutes'
  and (o.cleanup_retry_at is null or o.cleanup_retry_at<=now()) and (o.cleanup_locked_until is null or o.cleanup_locked_until<=now())
  order by o.expires_at,o.id for update skip locked limit greatest(1,least(coalesce(p_limit,10),50)))
 update public.stored_objects o set cleanup_attempts=cleanup_attempts+1,cleanup_lease=gen_random_uuid(),cleanup_locked_until=now()+interval '2 minutes'
 from batch b where o.id=b.id returning o.id,o.staging_key,o.final_key,o.cleanup_lease;
$$;
