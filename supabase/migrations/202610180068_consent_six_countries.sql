-- Extend allowed values only. Previously signed documents and their hashes remain untouched.
alter table public.biometric_policies drop constraint biometric_policies_country_code_check;
alter table public.biometric_policies add constraint biometric_policies_country_code_check check(country_code in ('ES','IE','DE','PT','BR','GE','OTHER'));
alter table public.biometric_policies drop constraint biometric_policies_locale_check;
alter table public.biometric_policies add constraint biometric_policies_locale_check check(locale in ('es','en','pt','pt-BR','de','ka'));
alter table public.biometric_policies drop constraint biometric_policy_jurisdiction_check;
alter table public.biometric_policies add constraint biometric_policy_jurisdiction_check check(
 (locale not in ('de','pt-BR','ka') or country_code is not null) and
 (country_code is distinct from 'OTHER' or (country_name is not null and supervisory_authority is not null)) and
 (country_code is distinct from 'DE' or supervisory_authority is not null));
create or replace function public.publish_local_biometric_policy(p_id uuid,p_location uuid,p_locale text,p_controller text,p_address text,p_email text,p_terms text,p_months integer,p_reviewed boolean,p_country text,p_country_name text,p_authority text) returns uuid
language plpgsql security definer set search_path='' as $$
declare loc public.locations; prior public.biometric_policies; next_version integer;
begin
 select * into loc from public.locations where id=p_location;
 perform private.assert_access(loc.organization_id,loc.id,'settings');
 if p_country is null or p_country not in ('ES','IE','DE','PT','BR','GE','OTHER') then raise exception 'country_required';end if;
 if p_locale is null or p_locale not in ('es','en','pt','pt-BR','de','ka') then raise exception 'document_language_required';end if;
 if p_country='OTHER' and coalesce(length(btrim(p_country_name)),0) not between 2 and 100 then raise exception 'country_required';end if;
 if p_country in ('DE','OTHER') and coalesce(length(btrim(p_authority)),0) not between 5 and 600 then raise exception 'local_authority_required';end if;
 p_country_name=case when p_country='OTHER' then btrim(p_country_name) else null end;
 p_authority=case when p_country in ('DE','OTHER') then btrim(p_authority) else null end;
 if not loc.active or p_reviewed is distinct from true then raise exception 'policy_review_required';end if;
 perform pg_advisory_xact_lock(hashtextextended(loc.organization_id::text,6));
 select * into prior from public.biometric_policies where id=p_id;
 if found then
  if prior.location_id<>p_location or prior.locale<>p_locale or prior.controller_name<>btrim(p_controller) or prior.controller_address<>btrim(p_address)
   or prior.country_code is distinct from p_country or prior.country_name is distinct from p_country_name or prior.supervisory_authority is distinct from p_authority
   or prior.contact_email<>btrim(p_email) or prior.terms<>btrim(p_terms) or prior.evidence_months<>p_months then raise exception 'retry_conflict';end if;
  return prior.id;
 end if;
 select coalesce(max(version),0)+1 into next_version from public.biometric_policies where location_id=loc.id;
 update public.biometric_policies set active=false where location_id=loc.id and active;
 insert into public.biometric_policies(id,organization_id,location_id,version,locale,controller_name,controller_address,contact_email,terms,evidence_months,created_by,country_code,country_name,supervisory_authority)
 values(p_id,loc.organization_id,loc.id,next_version,p_locale,btrim(p_controller),btrim(p_address),btrim(p_email),btrim(p_terms),p_months,auth.uid(),p_country,p_country_name,p_authority);
 perform private.invalidate_biometric_permission(loc.organization_id,loc.id);
 perform private.audit(loc.organization_id,'biometric.policy_published',p_id::text);
 return p_id;
end $$;


revoke all on function public.publish_local_biometric_policy(uuid,uuid,text,text,text,text,text,integer,boolean,text,text,text) from public,anon,authenticated;
grant execute on function public.publish_local_biometric_policy(uuid,uuid,text,text,text,text,text,integer,boolean,text,text,text) to authenticated;
-- Preserve the current locking/security fixes while adding the exact German declaration for new signatures.
do $migration$ declare definition text; marker text:='case policy.locale';
begin
 select pg_get_functiondef('public.sign_biometric_consent(uuid,uuid,uuid,text,text,text,text,text,boolean,boolean)'::regprocedure) into definition;
 if position(marker in definition)=0 then raise exception 'consent_definition_changed';end if;
 definition=replace(definition,marker,marker||$replacement$ when 'de' then 'Ich willige ausdrücklich in die biometrische Gesichtserkennung zur Anwesenheitserfassung unter diesen Bedingungen ein. Dies ist freiwillig. Ich kann widerrufen und die manuelle Erfassung ohne Nachteile nutzen. Ich erlaube weder die Veröffentlichung von Fotos noch Werbung. Ich habe dieses Dokument gelesen und kann eine Kopie erhalten.'$replacement$);
 execute definition;
end $migration$;

-- Preserve locking, authorization and evidence semantics of the current signing implementation.
do $migration$ declare definition text; marker text:='case policy.locale';
begin
 select pg_get_functiondef('public.sign_biometric_consent(uuid,uuid,uuid,text,text,text,text,text,boolean,boolean)'::regprocedure) into definition;
 if position(marker in definition)=0 or position('when ''ka'' then' in definition)>0 then raise exception 'consent_definition_changed';end if;
 definition=replace(definition,marker,marker||$replacement$ when 'pt-BR' then 'Consinto expressamente no reconhecimento facial biométrico para registrar presença nas condições deste documento. É opcional. Posso revogar o consentimento e usar o registro manual sem penalidade. Não autorizo a publicação de fotos nem publicidade. Li este documento e posso obter uma cópia.' when 'ka' then 'აშკარად ვეთანხმები ბიომეტრიულ სახის ამოცნობას დასწრების აღრიცხვისთვის ამ პირობებით. ეს ნებაყოფლობითია. შემიძლია თანხმობის გაწვევა და ხელით აღრიცხვის გამოყენება სანქციის გარეშე. არ ვაძლევ ნებართვას ფოტოების გამოქვეყნებას ან რეკლამას. წავიკითხე დოკუმენტი და შემიძლია ასლის მიღება.'$replacement$);
 execute definition;
end $migration$;
