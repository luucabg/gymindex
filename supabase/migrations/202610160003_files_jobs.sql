create table public.recognition_settings (
 organization_id uuid primary key references public.organizations(id),
 enabled boolean not null default false,
 provider text not null default 'disabled' check(provider in ('disabled','fixture','rekognition')),
 reviewed_at timestamptz
);
alter table public.recognition_settings enable row level security;
create policy recognition_settings_read on public.recognition_settings for select to authenticated using(private.member_role(organization_id) is not null);
grant select on public.recognition_settings to authenticated;

create table public.stored_objects (
 id uuid primary key default gen_random_uuid(), organization_id uuid not null, location_id uuid not null,
 session_id uuid, uploaded_by uuid not null references auth.users(id),
 purpose text not null check(purpose in ('logo','product','class_photo','face_reference')),
 staging_key text not null unique, final_key text unique,
 status text not null default 'reserved' check(status in ('reserved','processing','ready','rejected','deleted')),
 expected_bytes integer not null check(expected_bytes between 1 and 5242880),
 bytes integer check(bytes between 1 and 5242880), mime text, width integer, height integer,
 created_at timestamptz not null default now(), expires_at timestamptz not null,
 unique(organization_id,id),
 foreign key(organization_id,location_id) references public.locations(organization_id,id),
 foreign key(organization_id,location_id,session_id) references public.class_sessions(organization_id,location_id,id)
);
create index objects_org_idx on public.stored_objects(organization_id,location_id,status);
create function private.actor_can_access(actor uuid,org uuid,loc uuid,capability text) returns boolean
language sql stable security definer set search_path = '' as $$
 select exists(select 1 from public.organization_memberships m join auth.users u on u.id=m.user_id
 where m.user_id=actor and m.organization_id=org and m.status='active' and u.email_confirmed_at is not null
 and (u.banned_until is null or u.banned_until<now())
 and (capability in ('read','attendance') or (capability in ('students','finance','inventory') and m.role<>'instructor')
 or (capability='settings' and m.role in ('owner','admin')) or (capability='billing' and m.role='owner'))
 and (m.role in ('owner','admin') or exists(select 1 from public.staff_location_scopes s where s.organization_id=org and s.user_id=actor and s.location_id=loc)));
$$;
create or replace function private.can_access(org uuid,loc uuid default null,capability text default 'read') returns boolean
language sql stable security definer set search_path = '' as $$
 select private.verified() and private.actor_can_access(auth.uid(),org,loc,capability);
$$;
revoke all on function private.actor_can_access(uuid,uuid,uuid,text) from public,anon,authenticated;
alter table public.stored_objects enable row level security;
create policy objects_read on public.stored_objects for select to authenticated using(
 private.can_access(organization_id,location_id,case purpose when 'product' then 'inventory' when 'logo' then 'settings' else 'attendance' end));
grant select on public.stored_objects to authenticated;

create function public.reserve_file(p_org uuid,p_location uuid,p_session uuid,p_purpose text,p_size integer) returns public.stored_objects
language plpgsql security definer set search_path = '' as $$
declare object public.stored_objects;
begin
 perform private.assert_access(p_org,p_location,case p_purpose when 'product' then 'inventory' when 'logo' then 'settings' else 'attendance' end);
 if p_purpose='face_reference' then raise exception 'recognition_disabled';end if;
 if p_purpose='class_photo' and p_session is null then raise exception 'session_required';end if;
 perform pg_advisory_xact_lock(hashtextextended(p_org::text,3));
 if (select coalesce(sum(coalesce(bytes,expected_bytes)),0) from public.stored_objects where organization_id=p_org and status in ('reserved','processing','ready'))+p_size>104857600 then raise exception 'storage_quota';end if;
 if (select count(*) from public.stored_objects where organization_id=p_org and created_at>now()-interval '1 hour')>=20 then raise exception 'rate_limited';end if;
 insert into public.stored_objects(organization_id,location_id,session_id,uploaded_by,purpose,staging_key,expected_bytes,expires_at)
 values(p_org,p_location,p_session,auth.uid(),p_purpose,'staging/'||p_org||'/'||gen_random_uuid(),p_size,now()+interval '1 hour') returning * into object;
 return object;
end $$;

create function public.claim_file(p_id uuid) returns boolean language plpgsql security definer set search_path = '' as $$
declare object public.stored_objects;
begin
 select * into object from public.stored_objects where id=p_id for update;
 perform private.assert_access(object.organization_id,object.location_id,case object.purpose when 'product' then 'inventory' when 'logo' then 'settings' else 'attendance' end);
 if object.uploaded_by<>auth.uid() or object.expires_at<=now() then raise exception 'access_denied';end if;
 if object.status<>'reserved' then return false;end if;
 update public.stored_objects set status='processing' where id=p_id;return true;
end $$;

-- Trusted validation result only. The caller must first load the reservation with the user's RLS client.
create function public.complete_file(p_id uuid,p_actor uuid,p_key text,p_bytes integer,p_width integer,p_height integer,p_mime text) returns void
language plpgsql security definer set search_path = '' as $$
declare object public.stored_objects;
begin
 select * into object from public.stored_objects where id=p_id for update;
 if object.status<>'processing' or object.uploaded_by<>p_actor or object.expires_at<=now()
  or not private.actor_can_access(p_actor,object.organization_id,object.location_id,case object.purpose when 'product' then 'inventory' when 'logo' then 'settings' else 'attendance' end)
  or p_key not like 'private/'||object.organization_id||'/%'
  or p_width not between 1 and 8000 or p_height not between 1 and 8000 or p_width::bigint*p_height>24000000 or p_mime not in ('image/jpeg','image/png','image/webp') then raise exception 'invalid_file';end if;
 perform pg_advisory_xact_lock(hashtextextended(object.organization_id::text,3));
 if (select coalesce(sum(coalesce(bytes,expected_bytes)),0) from public.stored_objects where organization_id=object.organization_id and id<>p_id and status in ('reserved','processing','ready'))+p_bytes>104857600 then raise exception 'storage_quota';end if;
 update public.stored_objects set final_key=p_key,bytes=p_bytes,width=p_width,height=p_height,mime=p_mime,status='ready',
 expires_at=now()+case when purpose='class_photo' then interval '7 days' else interval '180 days' end where id=p_id;
 insert into public.audit_events(organization_id,actor_id,action,resource_id) values(object.organization_id,p_actor,'file.validated',p_id::text);
end $$;

create function public.reject_file(p_id uuid) returns void language sql security definer set search_path = '' as $$
 update public.stored_objects set status='rejected' where id=p_id and status in ('reserved','processing');
$$;
create function public.claim_email() returns setof public.email_outbox language plpgsql security definer set search_path = '' as $$
begin
 return query update public.email_outbox set status='processing',locked_at=now(),attempts=attempts+1 where id=(
 select id from public.email_outbox where attempts<5 and available_at<=now() and (status in ('pending','failed') or (status='processing' and locked_at<now()-interval '5 minutes'))
 order by created_at for update skip locked limit 1) returning *;
end $$;
create function public.finish_email(p_id uuid,p_attempt integer,p_sent boolean,p_provider text default null,p_error text default null) returns void
language sql security definer set search_path = '' as $$
 update public.email_outbox set status=case when p_sent then 'sent' else 'failed' end,provider_id=p_provider,error_code=left(p_error,60),
 payload=case when p_sent then '{}'::jsonb else payload end,available_at=now()+interval '5 minutes',locked_at=null
 where id=p_id and status='processing' and attempts=p_attempt;
$$;
revoke execute on function public.reserve_file(uuid,uuid,uuid,text,integer),public.claim_file(uuid) from public,anon,authenticated;
grant execute on function public.reserve_file(uuid,uuid,uuid,text,integer),public.claim_file(uuid) to authenticated;
revoke execute on function public.complete_file(uuid,uuid,text,integer,integer,integer,text),public.reject_file(uuid),public.claim_email(),public.finish_email(uuid,integer,boolean,text,text) from public,anon,authenticated;
grant execute on function public.complete_file(uuid,uuid,text,integer,integer,integer,text),public.reject_file(uuid),public.claim_email(),public.finish_email(uuid,integer,boolean,text,text) to service_role;
grant select,update on public.email_outbox,public.stored_objects to service_role;
