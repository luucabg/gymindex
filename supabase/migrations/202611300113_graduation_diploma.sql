-- Only the issuing academy and the student's own linked account can obtain a diploma.
create function public.graduation_diploma(p_student uuid, p_history bigint)
returns table (student_name text, academy text, location text, discipline text, grade text,
  degrees integer, grade_color text, effective_on date, professor text)
language sql stable security definer set search_path = '' as $$
  select s.name, o.name, l.name, d.discipline, h.grade, h.degrees, h.grade_color,
         h.effective_on, a.professor_name
  from public.student_grade_history h
  join public.student_grade_attestations a on a.history_id = h.id and a.revoked_at is null
  join public.student_disciplines d on d.id = h.discipline_id and d.organization_id = h.organization_id
  join public.students s on s.id = d.student_id and s.organization_id = h.organization_id
  join public.organizations o on o.id = h.organization_id
  join public.locations l on l.id = h.location_id and l.organization_id = h.organization_id
  where s.id = p_student and h.id = p_history and h.effective_on is not null and trim(h.grade) <> ''
    and private.verified() and (
      (private.can_access(s.organization_id, s.location_id, 'read')
       and private.can_access(h.organization_id, h.location_id, 'read'))
      or (exists (select 1 from public.student_account_links k where k.student_id = s.id and k.user_id = auth.uid())
          and private.student_is_adult(s.id))
    );
$$;
revoke all on function public.graduation_diploma(uuid,bigint) from public, anon;
grant execute on function public.graduation_diploma(uuid,bigint) to authenticated;
