-- Recording options only. No historical ranks or promotion eligibility are changed.
create or replace function public.is_bjj(p_discipline text) returns boolean language sql immutable parallel safe set search_path='' as $$
 select regexp_replace(translate(lower(btrim(p_discipline)),'áéíóúñ','aeioun'),'[[:space:]/-]+','-','g')=any(array['bjj','bjj-gi','jiu-jitsu','jiujitsu','brazilian-jiu-jitsu','jiu-jitsu-brasileno','jiu-jitsu-brasileiro']);
$$;
create or replace function private.check_belt_degrees() returns trigger language plpgsql set search_path='' as $$
declare key text; low integer=0; high integer=20;
begin
 if tg_op='UPDATE' and new.grade is not distinct from old.grade and new.degrees=old.degrees and new.discipline=old.discipline then return new;end if;
 key=public.belt_key(new.grade);
 if btrim(new.grade)='' then high=0;
 elsif public.is_bjj(new.discipline) then
  if key in ('white','blue','purple','brown') then high=4;
  elsif key='black' then high=6;
  elsif key='red-black' then low=7;high=7;
  elsif key='red-white' then low=8;high=8;
  elsif key='red' then low=9;high=10;
  elsif key is not null then high=11;end if;
 end if;
 if new.degrees is null or new.degrees<low or new.degrees>high then raise exception 'invalid_belt_degrees';end if;
 return new;
end $$;
