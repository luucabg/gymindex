-- Reading an existing enrolment is allowed during the SaaS read-only period.
-- Finance capability and tenant/location scope remain mandatory. No write changes.
create or replace function public.student_enrolment_status(p_student uuid) returns boolean
language plpgsql stable security definer set search_path='' as $$
declare s public.students;
begin
 select * into s from public.students where id=p_student;
 perform private.assert_access(s.organization_id,s.location_id,'finance',false);
 return private.enrolment_recorded(p_student);
end $$;
revoke all on function public.student_enrolment_status(uuid) from public,anon;
grant execute on function public.student_enrolment_status(uuid) to authenticated;
