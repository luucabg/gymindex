-- Accept normal browser handwriting, with the same bounded PNG format and
-- identity/permission checks. Existing signed evidence is not rewritten.
alter table public.biometric_consents drop constraint biometric_consents_signature_check;
alter table public.biometric_consents add constraint biometric_consents_signature_check
 check(length(signature) between 80 and 262144 and signature ~ '^data:image/png;base64,[A-Za-z0-9+/=]+$');

do $$
declare definition text;
begin
 select pg_get_functiondef('public.submit_remote_biometric_consent(text,text,text,text,text,boolean,boolean)'::regprocedure) into definition;
 if position('not between 80 and 22000' in definition)=0 then raise exception 'Unexpected remote consent signature validation';end if;
 execute replace(definition,'not between 80 and 22000','not between 80 and 262144');
end $$;
