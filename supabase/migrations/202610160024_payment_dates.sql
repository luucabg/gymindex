-- The form collects a local calendar date, not a fabricated noon-UTC timestamp.
create function public.record_payment_on_date(p_due uuid,p_id uuid,p_amount integer,p_method text,p_day date,p_reference text) returns uuid
language plpgsql security definer set search_path='' as $$
declare d public.dues;zone text;today date;at timestamptz;
begin
 select * into d from public.dues where id=p_due;perform private.assert_access(d.organization_id,d.location_id,'finance');
 select timezone into zone from public.locations where id=d.location_id;today=(now() at time zone zone)::date;
 if p_day is null or p_day>today then raise exception 'invalid_payment_date';end if;
 at=case when p_day=today then now() else p_day::timestamp at time zone zone end;
 return public.record_payment(p_due,p_id,p_amount,p_method,at,p_reference);
end $$;
revoke all on function public.record_payment_on_date(uuid,uuid,integer,text,date,text) from public,anon;
grant execute on function public.record_payment_on_date(uuid,uuid,integer,text,date,text) to authenticated;
