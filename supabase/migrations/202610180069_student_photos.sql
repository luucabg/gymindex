-- Profile photographs are private records, independent of biometric enrolment.
alter table public.stored_objects drop constraint stored_objects_purpose_check;
alter table public.stored_objects add constraint stored_objects_purpose_check check(purpose in ('logo','team_logo','product','class_photo','face_reference','student_photo'));
alter table public.stored_objects add column student_id uuid;
alter table public.stored_objects add constraint student_photo_owner_fk foreign key(organization_id,location_id,student_id) references public.students(organization_id,location_id,id) on delete set null(student_id);
alter table public.students add column photo_id uuid;
alter table public.students add constraint student_photo_scope_fk foreign key(organization_id,photo_id) references public.stored_objects(organization_id,id) on delete set null(photo_id);
create index student_photo_owner_idx on public.stored_objects(student_id) where student_id is not null;

create function public.reserve_student_photo(p_student uuid,p_size integer) returns public.stored_objects
language plpgsql security definer set search_path='' as $$
declare student public.students; object public.stored_objects;
begin
 select * into student from public.students where id=p_student;
 perform private.assert_access(student.organization_id,student.location_id,'students');
 if p_size is null or p_size not between 1 and 65536 then raise exception 'invalid_profile_image';end if;
 perform pg_advisory_xact_lock(hashtextextended(student.organization_id::text,3));
 if (select coalesce(sum(coalesce(bytes,expected_bytes)),0) from public.stored_objects where organization_id=student.organization_id and status in ('reserved','processing','ready'))+p_size>104857600 then raise exception 'storage_quota';end if;
 if (select count(*) from public.stored_objects where organization_id=student.organization_id and created_at>now()-interval '1 hour')>=20 then raise exception 'rate_limited';end if;
 insert into public.stored_objects(organization_id,location_id,student_id,uploaded_by,purpose,staging_key,expected_bytes,expires_at)
 values(student.organization_id,student.location_id,student.id,auth.uid(),'student_photo','staging/'||student.organization_id||'/'||gen_random_uuid(),p_size,now()+interval '1 hour') returning * into object;
 return object;
end $$;

create function private.apply_student_photo() returns trigger language plpgsql security definer set search_path='' as $$
declare previous uuid;
begin
 if new.purpose<>'student_photo' then return new;end if;
 if tg_op='INSERT' and (new.student_id is null or new.session_id is not null or new.expected_bytes>65536) then raise exception 'invalid_profile_image';end if;
 if tg_op='UPDATE' and new.status='ready' and old.status='processing' then
  if new.student_id is null or new.bytes>65536 or new.width<>256 or new.height<>256 or new.mime<>'image/webp'
   or not private.actor_can_access(new.uploaded_by,new.organization_id,new.location_id,'students') then raise exception 'invalid_profile_image';end if;
  select photo_id into previous from public.students where id=new.student_id and organization_id=new.organization_id and location_id=new.location_id for update;
  if not found then raise exception 'invalid_student';end if;
  update public.students set photo_id=new.id where id=new.student_id;
  if previous is not null and previous<>new.id then update public.stored_objects set expires_at=least(expires_at,now()) where id=previous;end if;
  new.expires_at='infinity'::timestamptz;
 end if;
 return new;
end $$;
create trigger student_photo_apply before insert or update on public.stored_objects for each row execute function private.apply_student_photo();

create function public.remove_student_photo(p_student uuid,p_photo uuid) returns void language plpgsql security definer set search_path='' as $$
declare student public.students;
begin
 select * into student from public.students where id=p_student;
 perform private.assert_access(student.organization_id,student.location_id,'students',false);
 perform pg_advisory_xact_lock(hashtextextended(student.organization_id::text,3));
 select * into student from public.students where id=p_student for update;
 if student.photo_id is null then return;end if;
 if student.photo_id is distinct from p_photo then raise exception 'photo_changed';end if;
 update public.students set photo_id=null where id=p_student;
 update public.stored_objects set expires_at=least(expires_at,now()) where id=p_photo;
 perform private.audit(student.organization_id,'student.photo_removed',p_student::text);
end $$;
create function private.expire_student_photos() returns trigger language plpgsql security definer set search_path='' as $$
begin
 update public.stored_objects set expires_at=least(expires_at,now()) where student_id=old.id and status<>'deleted';
 return old;
end $$;
create trigger student_photo_delete before delete on public.students for each row execute function private.expire_student_photos();

-- Preserve current file guards while enforcing the student-write capability.
do $migration$ declare definition text; signature text;
begin
 foreach signature in array array['public.claim_file(uuid)','public.complete_file(uuid,uuid,text,integer,integer,integer,text)'] loop
  select pg_get_functiondef(signature::regprocedure) into definition;
  if position('when ''team_logo'' then ''settings''' in definition)=0 then raise exception 'file_definition_changed';end if;
  execute replace(definition,'when ''team_logo'' then ''settings''','when ''team_logo'' then ''settings'' when ''student_photo'' then ''students''');
 end loop;
end $migration$;
revoke all on function private.apply_student_photo(),private.expire_student_photos(),public.reserve_student_photo(uuid,integer),public.remove_student_photo(uuid,uuid) from public,anon,authenticated;
grant execute on function public.reserve_student_photo(uuid,integer),public.remove_student_photo(uuid,uuid) to authenticated;
