-- One in-person, supervised capture. Only the restricted operator can issue
-- a permit, separately from the site's legal/technical approval and the
-- subject's consent. No role in the web application can issue or edit one.
create table private.facial_capture_permits (
 id uuid primary key default gen_random_uuid(),
 approval_id uuid not null references private.facial_pilot_approvals on delete cascade,
 operator_id uuid not null references auth.users on delete cascade,
 session_id uuid references public.class_sessions on delete cascade,
 consent_ids uuid[] not null check(array_ndims(consent_ids)=1 and array_lower(consent_ids,1)=1
   and cardinality(consent_ids) between 1 and 20 and array_position(consent_ids,null) is null
   and (session_id is not null or cardinality(consent_ids)=1)),
 issued_at timestamptz not null default now(),
 expires_at timestamptz not null check(isfinite(expires_at) and expires_at>issued_at and expires_at<=issued_at+interval '1 day'),
 object_id uuid unique references public.stored_objects on delete cascade,
 operator_session uuid,
 check ((object_id is null)=(operator_session is null))
);
alter table private.facial_capture_permits enable row level security;
revoke all on private.facial_capture_permits from public,anon,authenticated,service_role;
create index facial_permit_actor on private.facial_capture_permits(operator_id,session_id,expires_at);
create index facial_permit_approval on private.facial_capture_permits(approval_id);
create index facial_permit_session on private.facial_capture_permits(session_id) where session_id is not null;
create index facial_permit_expiry on private.facial_capture_permits(expires_at);

-- Reused at preview, reservation and completion. A matched count by itself
-- is insufficient. Every entry must resolve to a distinct eligible adult.
create function private.supervised_scope(p private.facial_capture_permits)
returns table(org uuid,loc uuid,student uuid,people text[])
language sql stable security definer set search_path='' as $$
 select l.organization_id,l.id,case when p.session_id is null then g.members[1] end,g.names
 from private.facial_pilot_approvals a join public.locations l on l.id=a.location_id
 join public.recognition_locations b on b.organization_id=l.organization_id and b.location_id=l.id
 cross join lateral (
  select array_agg(distinct s.id) as members,array_agg(s.name order by s.name,s.id) as names
  from public.biometric_consents c join public.students s
   on s.id=private.eligible_facial_student(c.id,l.organization_id,l.id)
  where c.id=any(p.consent_ids) and c.signed_at<=p.issued_at
 ) g
 where a.id=p.approval_id and l.active and a.revoked_at is null and a.approved_at<=p.issued_at
 and p.issued_at<=now() and p.expires_at>now() and a.expires_at>now()
 and cardinality(g.members)=cardinality(p.consent_ids)
 and private.recognition_analysis_available(l.id)
 and b.match_threshold between 0 and 100 and b.analysis_remaining>=cardinality(p.consent_ids)+1
 and private.actor_can_access(p.operator_id,l.organization_id,l.id,case when p.session_id is null then 'students' else 'attendance' end)
 and (p.session_id is null or (
   exists(select 1 from public.class_sessions cs where cs.id=p.session_id and cs.organization_id=l.organization_id
     and cs.location_id=l.id and cs.status<>'cancelled')
   and exists(select 1 from public.face_references r where r.location_id=l.id and r.organization_id=l.organization_id
     and r.student_id=any(g.members) and r.status='ready' and private.face_reference_allowed(r))))
$$;
revoke all on function private.supervised_scope(private.facial_capture_permits) from public,anon,authenticated,service_role;

create function public.supervised_capture_permit(p_location uuid,p_student uuid,p_session uuid)
returns table(permit_id uuid,participants text[])
language sql stable security definer set search_path='' as $$
 select p.id,t.people from private.facial_capture_permits p
 cross join lateral private.supervised_scope(p) t
 where auth.jwt()->>'aal'='aal2' and private.verified() and auth.uid()=p.operator_id
 and t.loc=p_location and p.session_id is not distinct from p_session and t.student is not distinct from p_student
 and (p.object_id is null or exists(select 1 from public.stored_objects o
   where o.id=p.object_id and o.expires_at<=now() and o.status<>'ready'))
 order by p.issued_at desc,p.id limit 1
$$;

create function public.reserve_supervised_capture(p_permit uuid,p_attested boolean,p_size integer)
returns table(object_id uuid,object_key text)
language plpgsql security definer set search_path='' as $$
declare p private.facial_capture_permits; t record; obj uuid:=gen_random_uuid(); k text;
begin
 if p_attested is not true or p_size is null or p_size not between 1 and 4000000
  or (auth.jwt()->>'aal') is distinct from 'aal2' or not private.verified() then raise exception 'capture_unavailable';end if;
 select * into p from private.facial_capture_permits where id=p_permit and operator_id=auth.uid() for update;
 if not found or p.object_id is not null and not exists(select 1 from public.stored_objects o where o.id=p.object_id
   and o.expires_at<=now() and o.status<>'ready') then raise exception 'capture_unavailable';end if;
 select * into t from private.supervised_scope(p);
 if not found then raise exception 'capture_unavailable';end if;
 perform private.assert_access(t.org,t.loc,case when p.session_id is null then 'students' else 'attendance' end);
 k:='private/'||t.org||'/'||obj;
 -- Track the final key before transfer. Failed requests are collected by the existing cleanup job.
 insert into public.stored_objects(id,organization_id,location_id,session_id,student_id,uploaded_by,purpose,
 staging_key,final_key,status,expected_bytes,expires_at)
 values(obj,t.org,t.loc,p.session_id,t.student,p.operator_id,'face_reference',
 'staging/'||t.org||'/'||obj,k,'processing',p_size,now()+interval '2 minutes');
 update private.facial_capture_permits set object_id=obj,operator_session=(auth.jwt()->>'session_id')::uuid where id=p.id;
 perform private.audit(t.org,'supervised_capture_reserved',obj::text);
 return query select obj,k;
end $$;

-- The server owns the hash of the re-encoded bytes. The browser never supplies
-- the cohort, approval, storage key, actor or hash to this function.
create function public.finish_supervised_capture(p_object uuid,p_actor uuid,p_hash text,p_width integer,p_height integer,p_bytes integer)
returns void language plpgsql security definer set search_path='' as $$
declare p private.facial_capture_permits; t record; kind text;
begin
 select * into p from private.facial_capture_permits where object_id=p_object and operator_id=p_actor for update;
 if not found or p_hash is null or p_hash !~ '^[0-9a-f]{64}$' or p_width is null or p_height is null or p_bytes is null
  or p_width not between 1 and 8000 or p_height not between 1 and 8000 or p_bytes not between 1 and 5242880
  or not exists(select 1 from auth.sessions s where s.id=p.operator_session and s.user_id=p.operator_id
    and (s.not_after is null or s.not_after>now())) then raise exception 'capture_unavailable';end if;
 select * into t from private.supervised_scope(p);
 if not found then raise exception 'capture_unavailable';end if;
 kind:=case when p.session_id is null then 'reference' else 'class' end;
 update public.stored_objects o set status='ready',bytes=p_bytes,mime='image/webp',width=p_width,height=p_height,
  expires_at=least(now()+interval '24 hours',(select expires_at from private.facial_pilot_approvals where id=p.approval_id))
 where o.id=p_object and o.status='processing' and o.purpose='face_reference' and o.uploaded_by=p_actor
 and o.organization_id=t.org and o.location_id=t.loc and o.session_id is not distinct from p.session_id
 and o.student_id is not distinct from t.student and o.expires_at>now() and o.cleanup_lease is null
 and o.final_key='private/'||t.org||'/'||p_object;
 if not found then raise exception 'capture_unavailable';end if;
 insert into private.facial_capture_checks(object_id,approval_id,kind,content_sha256,consent_ids)
 values(p_object,p.approval_id,kind,p_hash,p.consent_ids);
 if not private.facial_capture_valid(p_object,kind) then raise exception 'capture_unavailable';end if;
 delete from private.facial_capture_permits where id=p.id;
 insert into public.audit_events(organization_id,actor_id,action,resource_id) values(t.org,p_actor,'supervised_capture_saved',p_object::text);
end $$;

create function public.purge_expired_capture_permits() returns void
language sql security definer set search_path='' as $$
 delete from private.facial_capture_permits where expires_at<=now()
$$;

-- Aggregates only. An ordinary student profile photo never proves readiness.
create function public.facial_location_readiness(p_location uuid) returns jsonb
language sql stable security definer set search_path='' as $$
 select jsonb_build_object(
 'location_active',l.active,
 'organization_review',s.enabled and s.provider='rekognition' and s.reviewed_at is not null,
 'location_review',b.enabled and b.reviewed_at is not null and b.match_threshold between 0 and 100,
 'bounded_analysis_allowance',b.analysis_remaining>0 and b.analysis_expires_at>now() and isfinite(b.analysis_expires_at),
 'database_switch_enabled',private.facial_pilot_open(),
 'location_approval',exists(select 1 from private.facial_pilot_approvals a where a.location_id=l.id
   and a.approved_at<=now() and a.expires_at>now() and a.revoked_at is null),
 'analysis_available',private.recognition_analysis_available(l.id),
 'reviewed_local_document',exists(select 1 from public.biometric_policies d where d.organization_id=l.organization_id
   and d.location_id=l.id and d.active and d.country_code is not null and length(trim(d.controller_name))>0
   and length(trim(d.controller_address))>0 and length(trim(d.contact_email))>0),
 'participants_with_current_permission',exists(select 1 from public.biometric_consents c
   where c.organization_id=l.organization_id and c.location_id=l.id and c.signed_at<=now()
   and private.eligible_facial_student(c.id,l.organization_id,l.id) is not null),
 'reference_photo_with_permission',exists(select 1 from public.stored_objects o
   where o.organization_id=l.organization_id and o.location_id=l.id and o.purpose='face_reference' and
   (private.facial_capture_valid(o.id,'reference') or exists(select 1 from public.face_references r
     where r.photo_id=o.id and r.status='ready' and private.face_reference_allowed(r)))))
 from public.locations l left join public.recognition_settings s on s.organization_id=l.organization_id
 left join public.recognition_locations b on b.organization_id=l.organization_id and b.location_id=l.id
 where l.id=p_location
$$;

create function public.available_facial_locations(p_locations uuid[]) returns setof uuid
language sql stable security definer set search_path='' as $$
 select l.id from public.locations l where l.id=any(p_locations) and l.active
 and private.can_access(l.organization_id,l.id,'attendance') and private.recognition_analysis_available(l.id)
$$;
revoke all on function public.supervised_capture_permit(uuid,uuid,uuid),public.reserve_supervised_capture(uuid,boolean,integer),
 public.finish_supervised_capture(uuid,uuid,text,integer,integer,integer),public.purge_expired_capture_permits(),
 public.facial_location_readiness(uuid),public.available_facial_locations(uuid[]) from public,anon,authenticated,service_role;
grant execute on function public.supervised_capture_permit(uuid,uuid,uuid),public.reserve_supervised_capture(uuid,boolean,integer),
 public.available_facial_locations(uuid[]) to authenticated;
grant execute on function public.finish_supervised_capture(uuid,uuid,text,integer,integer,integer),
 public.purge_expired_capture_permits(),public.facial_location_readiness(uuid) to service_role;
