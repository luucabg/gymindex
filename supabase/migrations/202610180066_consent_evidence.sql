-- Extend only new evidence. Historical signed snapshots and hashes stay unchanged.
create or replace function private.check_consent_signer_age() returns trigger language plpgsql security definer set search_path='' as $$
declare birth date; today date;
begin
 select birth_date into birth from public.student_profiles where student_id=new.student_id;
 select (now() at time zone timezone)::date into today from public.locations where id=new.location_id;
 if new.signer_role='adult' and birth is not null and birth>(today-interval '18 years')::date then raise exception 'guardian_required';end if;
 new.snapshot=new.snapshot||jsonb_build_object('student_birth_date',birth,'student_id',new.student_id,'organization_id',new.organization_id,
  'location_id',new.location_id,'policy_id',new.policy_id,'expires_at',new.expires_at,'evidence_format',2);
 return new;
end $$;

-- A name correction cannot leave an active permission whose immutable copy names someone else.
create function private.invalidate_changed_student_name() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if new.name is distinct from old.name then
  update public.biometric_consents set revoked_at=now(),revoked_by=auth.uid() where student_id=new.id and revoked_at is null;
  if found then
   perform private.invalidate_biometric_permission(new.organization_id,new.location_id,new.id);
   perform private.audit(new.organization_id,'biometric.student_details_changed',new.id::text);
  end if;
 end if;
 return new;
end $$;
create trigger student_name_consent after update of name on public.students for each row execute function private.invalidate_changed_student_name();
revoke all on function private.invalidate_changed_student_name() from public,anon,authenticated;

-- Serialize with pupil edits before taking the existing policy/signature lock.
-- The location lock matches save_student_details/save_student lock order.
do $$declare definition text;
begin
 select pg_get_functiondef('public.sign_biometric_consent(uuid,uuid,uuid,text,text,text,text,text,boolean,boolean)'::regprocedure) into definition;
 definition=replace(definition,
  'if not student.active or p_explicit',
  'perform 1 from public.locations where id=student.location_id for update;
 select * into student from public.students where id=p_student for update;
 if not student.active or p_explicit');
 execute definition;
end $$;
