-- Remote signatures are pending evidence, never biometric permission until staff
-- verify identity and authority. Existing policies and signed copies stay intact.
alter table public.biometric_policies add column remote_signing_allowed boolean not null default false;
create function public.publish_biometric_policy_v3(p_id uuid,p_location uuid,p_locale text,p_controller text,p_address text,p_email text,p_terms text,p_months integer,p_reviewed boolean,p_country text,p_country_name text,p_authority text,p_validity text,p_remote boolean) returns uuid
language plpgsql security definer set search_path='' as $$
declare prior public.biometric_policies; result uuid;
begin
 select * into prior from public.biometric_policies where id=p_id;
 result=public.publish_biometric_policy_v2(p_id,p_location,p_locale,p_controller,p_address,p_email,p_terms,p_months,p_reviewed,p_country,p_country_name,p_authority,p_validity);
 if prior.id is not null and prior.remote_signing_allowed is distinct from coalesce(p_remote,false) then raise exception 'retry_conflict';end if;
 if prior.id is null then update public.biometric_policies set remote_signing_allowed=coalesce(p_remote,false) where id=result;end if;
 return result;
end $$;

create table public.biometric_consent_requests (
 id uuid primary key, organization_id uuid not null references public.organizations(id) on delete cascade,
 location_id uuid not null, student_id uuid not null, policy_id uuid not null,
 recipient text not null check(length(recipient) between 5 and 254 and recipient ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'),
 signer_role text not null check(signer_role in ('adult','guardian')),
 token_hash text not null unique check(token_hash ~ '^[a-f0-9]{64}$'),
 created_by uuid not null references auth.users(id),created_at timestamptz not null default now(),expires_at timestamptz not null default now()+interval '7 days',
 status text not null default 'sent' check(status in ('sent','awaiting_review','approved','cancelled')),
 snapshot jsonb not null, submission jsonb, signed_at timestamptz, consent_id uuid references public.biometric_consents(id) on delete set null,
 foreign key(organization_id,location_id,student_id) references public.students(organization_id,location_id,id) on delete cascade,
 foreign key(organization_id,location_id,policy_id) references public.biometric_policies(organization_id,location_id,id) on delete cascade
);
create index biometric_request_student on public.biometric_consent_requests(student_id,created_at desc);
create index biometric_request_expiry on public.biometric_consent_requests(expires_at);
alter table public.biometric_consent_requests enable row level security;
create policy biometric_request_read on public.biometric_consent_requests for select to authenticated
 using(expires_at>now() and private.can_access(organization_id,location_id,'students'));
-- Neither the bearer credential nor the signature is exposed by staff list queries.
grant select(id,organization_id,location_id,student_id,policy_id,recipient,signer_role,created_at,expires_at,status,signed_at,consent_id) on public.biometric_consent_requests to authenticated;

create function private.remote_consent_current(r public.biometric_consent_requests) returns boolean
language sql stable security definer set search_path='' as $$
 select r.expires_at>now() and r.status<>'cancelled' and exists(
  select 1 from public.students s join public.biometric_policies p on p.id=r.policy_id
  left join public.student_profiles sp on sp.student_id=s.id
  where s.id=r.student_id and s.organization_id=r.organization_id and s.location_id=r.location_id and s.active
  and p.organization_id=s.organization_id and p.location_id=s.location_id and p.active and p.remote_signing_allowed
  and s.name=r.snapshot->>'student_name' and to_jsonb(sp.birth_date) is not distinct from r.snapshot->'student_birth_date'
  and private.actor_can_access(r.created_by,s.organization_id,s.location_id,'students'));
$$;

create function public.issue_biometric_consent_request(p_id uuid,p_student uuid,p_policy uuid,p_email text,p_role text,p_locale text) returns uuid
language plpgsql security definer set search_path='' as $$
declare s public.students; p public.biometric_policies; r public.biometric_consent_requests; birth date; academy text; document jsonb; token text;
begin
 select * into s from public.students where id=p_student;
 perform private.assert_access(s.organization_id,s.location_id,'students');
 perform 1 from public.locations where id=s.location_id for update;
 perform pg_advisory_xact_lock(hashtextextended(s.organization_id::text,6));
 select * into s from public.students where id=p_student for update;
 select * into p from public.biometric_policies where id=p_policy and location_id=s.location_id and organization_id=s.organization_id and active and remote_signing_allowed;
 if p.id is null or not s.active then raise exception 'policy_changed';end if;
 if p_locale is null or p_locale not in ('es','en','pt') or p_role is null or p_role not in ('adult','guardian') then raise exception 'invalid_request';end if;
 select * into r from public.biometric_consent_requests where id=p_id;
 if found then
  if r.student_id<>p_student or r.policy_id<>p_policy or r.recipient is distinct from lower(btrim(p_email)) or r.signer_role<>p_role or r.created_by<>auth.uid() then raise exception 'retry_conflict';end if;
  return r.id;
 end if;
 select birth_date into birth from public.student_profiles where student_id=s.id;
 if birth is null then raise exception 'birth_date_required';end if;
 if p_role='adult' and not private.student_is_adult(s.id) then raise exception 'guardian_required';end if;
 if private.has_current_biometric_consent(s.id) then raise exception 'already_signed';end if;
 if exists(select 1 from public.biometric_consent_requests where student_id=s.id and status in ('sent','awaiting_review') and expires_at>now()) then raise exception 'request_pending';end if;
 if (select count(*) from public.biometric_consent_requests where organization_id=s.organization_id and created_at>now()-interval '1 hour')>=30 then raise exception 'request_limit';end if;
 select name into academy from public.organizations where id=s.organization_id;
 token=encode(extensions.gen_random_bytes(32),'hex');
 document=jsonb_build_object('policy',to_jsonb(p)-'active','student_name',s.name,'student_birth_date',birth,'organization_name',academy,'location_name',(select name from public.locations where id=s.location_id),'declaration',case p.locale when 'es' then 'Consiento expresamente el reconocimiento facial biométrico para registrar la asistencia en estas condiciones. Es opcional. Puedo retirar el consentimiento y utilizar el registro manual sin penalización. No autorizo la publicación de fotografías ni publicidad. He leído este documento y puedo obtener una copia.' when 'en' then 'I explicitly consent to biometric facial recognition for attendance under these conditions. This is optional. I can withdraw consent and use manual attendance without a penalty. This does not authorise publication of photographs or advertising. I have read this document and can obtain a copy.' when 'pt' then 'Consinto expressamente no reconhecimento facial biométrico para registar presenças nas condições deste documento. É facultativo. Posso retirar o consentimento e usar o registo manual sem penalização. Não autorizo a publicação de fotografias nem publicidade. Li este documento e posso obter uma cópia.' when 'de' then 'Ich willige ausdrücklich in die biometrische Gesichtserkennung zur Anwesenheitserfassung unter diesen Bedingungen ein. Dies ist freiwillig. Ich kann widerrufen und die manuelle Erfassung ohne Nachteile nutzen. Ich erlaube weder die Veröffentlichung von Fotos noch Werbung. Ich habe dieses Dokument gelesen und kann eine Kopie erhalten.' when 'ka' then 'აშკარად ვეთანხმები ბიომეტრიულ სახის ამოცნობას დასწრების აღრიცხვისთვის ამ პირობებით. ეს ნებაყოფლობითია. შემიძლია თანხმობის გაწვევა და ხელით აღრიცხვის გამოყენება სანქციის გარეშე. არ ვაძლევ ნებართვას ფოტოების გამოქვეყნებას ან რეკლამას. წავიკითხე დოკუმენტი და შემიძლია ასლის მიღება.' when 'pt-BR' then 'Consinto expressamente no reconhecimento facial biométrico para registrar presença nas condições deste documento. É opcional. Posso revogar o consentimento e usar o registro manual sem penalidade. Não autorizo a publicação de fotos nem publicidade. Li este documento e posso obter uma cópia.' end);
 insert into public.biometric_consent_requests(id,organization_id,location_id,student_id,policy_id,recipient,signer_role,token_hash,created_by,snapshot)
 values(p_id,s.organization_id,s.location_id,s.id,p.id,lower(btrim(p_email)),p_role,encode(extensions.digest(token,'sha256'),'hex'),auth.uid(),document);
 insert into public.email_outbox(organization_id,recipient,template,payload,dedupe_key)
 values(s.organization_id,lower(btrim(p_email)),'biometric_invitation',jsonb_build_object('request_id',p_id,'token',token,'locale',p_locale,'academy',academy,'expires',now()+interval '7 days'),'biometric-request:'||p_id);
 perform private.audit(s.organization_id,'biometric.request_sent',p_id::text);
 return p_id;
end $$;

-- Capability-scoped functions are service-only. User requests never gain an
-- administrative DB client; these functions derive all scope from the hash.
create function public.remote_biometric_consent(p_hash text) returns jsonb
language plpgsql security definer set search_path='' as $$
declare r public.biometric_consent_requests; c public.biometric_consents;
begin
 select * into r from public.biometric_consent_requests where token_hash=p_hash;
 if r.id is null or not private.remote_consent_current(r) then raise exception 'link_unavailable';end if;
 if r.consent_id is not null then select * into c from public.biometric_consents where id=r.consent_id and (expires_at is null or expires_at>now());end if;
 return jsonb_build_object('id',r.id,'role',r.signer_role,'status',r.status,'snapshot',r.snapshot,'submission',r.submission,'signed_at',r.signed_at,'record',case when c.id is not null then to_jsonb(c) else null end);
end $$;

create function public.submit_remote_biometric_consent(p_hash text,p_signer text,p_identity text,p_relationship text,p_signature text,p_explicit boolean,p_read boolean) returns void
language plpgsql security definer set search_path='' as $$
declare r public.biometric_consent_requests; signed_input jsonb;
begin
 select * into r from public.biometric_consent_requests where token_hash=p_hash;
 if r.id is null then raise exception 'link_unavailable';end if;
 perform 1 from public.locations where id=r.location_id for update;
 perform pg_advisory_xact_lock(hashtextextended(r.organization_id::text,6));
 select * into r from public.biometric_consent_requests where id=r.id for update;
 if not private.remote_consent_current(r) then raise exception 'link_unavailable';end if;
 if p_explicit is distinct from true or p_read is distinct from true or length(btrim(coalesce(p_signer,''))) not between 2 and 160 or upper(btrim(coalesce(p_identity,''))) !~ '^[A-Z0-9]{4}$' or length(coalesce(p_signature,'')) not between 80 and 22000 or p_signature !~ '^data:image/png;base64,[A-Za-z0-9+/=]+$' then raise exception 'consent_required';end if;
 if r.signer_role='guardian' and length(btrim(coalesce(p_relationship,''))) not between 2 and 80 then raise exception 'guardian_required';end if;
 if r.signer_role='adult' and (not private.student_is_adult(r.student_id) or btrim(p_signer)<>r.snapshot->>'student_name') then raise exception 'signer_mismatch';end if;
 signed_input=jsonb_build_object('signer_name',btrim(p_signer),'identity_last4',upper(btrim(p_identity)),'relationship',case when r.signer_role='guardian' then btrim(p_relationship) else '' end,'signature',p_signature);
 if r.status in ('awaiting_review','approved') then
  if r.submission is distinct from signed_input then raise exception 'retry_conflict';end if;return;
 end if;
 if private.has_current_biometric_consent(r.student_id) then raise exception 'already_signed';end if;
 update public.biometric_consent_requests set submission=signed_input,signed_at=now(),status='awaiting_review' where id=r.id;
 perform private.audit(r.organization_id,'biometric.remote_signature_received',r.id::text);
end $$;

create function public.review_remote_biometric_consent(p_id uuid,p_accept boolean,p_witness text,p_identity text,p_method text,p_note text) returns uuid
language plpgsql security definer set search_path='' as $$
declare r public.biometric_consent_requests; document jsonb; p public.biometric_policies;
begin
 select * into r from public.biometric_consent_requests where id=p_id;
 perform private.assert_access(r.organization_id,r.location_id,'students',coalesce(p_accept,true));
 perform 1 from public.locations where id=r.location_id for update;
 perform pg_advisory_xact_lock(hashtextextended(r.organization_id::text,6));
 select * into r from public.biometric_consent_requests where id=p_id for update;
 if p_accept is distinct from true then
  if r.status='approved' then raise exception 'withdraw_signed_consent';end if;
  update public.biometric_consent_requests set status='cancelled',submission=null where id=r.id;
  update public.email_outbox set status='cancelled',payload='{}' where dedupe_key='biometric-request:'||r.id and status in ('pending','failed');
  perform private.audit(r.organization_id,'biometric.request_cancelled',r.id::text);return null;
 end if;
 if r.status='approved' then return r.consent_id;end if;
 if r.status<>'awaiting_review' or not private.remote_consent_current(r) then raise exception 'link_unavailable';end if;
 if length(btrim(coalesce(p_witness,''))) not between 2 and 160 or upper(btrim(p_identity)) is distinct from r.submission->>'identity_last4' or p_method is null or p_method not in ('in_person','video_call','existing_verified_records') or length(btrim(coalesce(p_note,''))) not between 12 and 500 then raise exception 'identity_check_required';end if;
 if private.has_current_biometric_consent(r.student_id) then raise exception 'already_signed';end if;
 select * into p from public.biometric_policies where id=r.policy_id;
 update public.biometric_consents set revoked_at=now(),revoked_by=auth.uid() where student_id=r.student_id and revoked_at is null;
 document=r.snapshot||jsonb_build_object('signed_at',r.signed_at,'record_id',r.id,'signature_method','remote_reviewed','recipient',r.recipient,'signer_relationship',r.submission->>'relationship','verified_at',now(),'verification_method',p_method,'verification_note',btrim(p_note),'witnessed_by',auth.uid(),
  'submission_hash',encode(extensions.digest(r.snapshot::text||r.submission::text||r.signed_at::text,'sha256'),'hex'));
 insert into public.biometric_consents(id,organization_id,location_id,student_id,policy_id,snapshot,signer_name,signer_role,identity_last4,witness_name,witnessed_by,signed_at,signature,expires_at)
 values(r.id,r.organization_id,r.location_id,r.student_id,r.policy_id,document,r.submission->>'signer_name',r.signer_role,r.submission->>'identity_last4',btrim(p_witness),auth.uid(),r.signed_at,r.submission->>'signature',r.signed_at+make_interval(months=>p.evidence_months));
 update public.biometric_consent_requests set status='approved',consent_id=r.id where id=r.id;
 perform private.invalidate_biometric_permission(r.organization_id,r.location_id,r.student_id);
 perform private.audit(r.organization_id,'biometric.remote_consent_verified',r.id::text);
 return r.id;
end $$;

-- Read a pending signature using the staff member's own RLS permissions.
create function public.withdraw_remote_biometric_consent(p_hash text) returns void
language plpgsql security definer set search_path='' as $$
declare r public.biometric_consent_requests;
begin
 select * into r from public.biometric_consent_requests where token_hash=p_hash;
 if r.id is null or r.expires_at<=now() then raise exception 'link_unavailable';end if;
 perform 1 from public.locations where id=r.location_id for update;
 perform pg_advisory_xact_lock(hashtextextended(r.organization_id::text,6));
 select * into r from public.biometric_consent_requests where id=r.id for update;
 if r.consent_id is not null then
  update public.biometric_consents set revoked_at=coalesce(revoked_at,now()) where id=r.consent_id;
  perform private.invalidate_biometric_permission(r.organization_id,r.location_id,r.student_id);
 else update public.biometric_consent_requests set status='cancelled',submission=null where id=r.id;end if;
 perform private.audit(r.organization_id,'biometric.remote_consent_withdrawn',r.id::text);
end $$;

create function public.remote_biometric_review_document(p_id uuid) returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare r public.biometric_consent_requests;
begin
 select * into r from public.biometric_consent_requests where id=p_id;
 perform private.assert_access(r.organization_id,r.location_id,'students',false);
 if not private.remote_consent_current(r) then raise exception 'link_unavailable';end if;
 return jsonb_build_object('id',r.id,'role',r.signer_role,'status',r.status,'snapshot',r.snapshot,'submission',r.submission,'signed_at',r.signed_at);
end $$;

alter table public.email_outbox drop constraint email_outbox_template_check;
alter table public.email_outbox add constraint email_outbox_template_check check(template in ('invitation','receipt','payer_code','cancellation_receipt','billing_digest','trial_notice','saas_notice','student_invitation','biometric_invitation'));
alter function public.email_job_context(uuid,integer) rename to email_job_context_before_biometrics;
alter function public.email_job_context_before_biometrics(uuid,integer) set schema private;
revoke all on function private.email_job_context_before_biometrics(uuid,integer) from public,anon,authenticated,service_role;
create function public.email_job_context(p_id uuid,p_attempt integer) returns table(valid boolean,locale text)
language plpgsql stable security definer set search_path='' as $$
declare e public.email_outbox;
begin
 select * into e from public.email_outbox where id=p_id and status='processing' and attempts=p_attempt and locked_at>now()-interval '5 minutes';
 if e.id is null then return;end if;
 if e.template<>'biometric_invitation' then return query select * from private.email_job_context_before_biometrics(p_id,p_attempt);return;end if;
 return query select r.status='sent' and r.recipient=e.recipient and r.organization_id=e.organization_id and private.remote_consent_current(r)
  and not exists(select 1 from public.email_suppressions s where s.recipient=e.recipient),e.payload->>'locale'
  from public.biometric_consent_requests r where r.id=(e.payload->>'request_id')::uuid;
end $$;

-- Reuse hosted cleanup. Expired unsigned/pending evidence and bearer payloads
-- are erased; accepted consent keeps its own immutable retention lifecycle.
alter function public.purge_expired_biometric_consents() rename to purge_biometric_consents_before_requests;
alter function public.purge_biometric_consents_before_requests() set schema private;
revoke all on function private.purge_biometric_consents_before_requests() from public,anon,authenticated,service_role;
create function public.purge_expired_biometric_consents() returns integer
language plpgsql security definer set search_path='' as $$
declare removed integer; request_id uuid;
begin
 removed=private.purge_biometric_consents_before_requests();
 for request_id in select id from public.biometric_consent_requests where expires_at<=now() order by expires_at,id limit 50 for update skip locked loop
  update public.email_outbox set payload='{}',status=case when status in ('pending','failed') then 'cancelled' else status end where dedupe_key='biometric-request:'||request_id;
  delete from public.biometric_consent_requests where id=request_id and expires_at<=now();
 end loop;
 return removed;
end $$;

revoke all on function private.remote_consent_current(public.biometric_consent_requests),public.publish_biometric_policy_v3(uuid,uuid,text,text,text,text,text,integer,boolean,text,text,text,text,boolean),public.issue_biometric_consent_request(uuid,uuid,uuid,text,text,text),public.remote_biometric_consent(text),public.submit_remote_biometric_consent(text,text,text,text,text,boolean,boolean),public.review_remote_biometric_consent(uuid,boolean,text,text,text,text),public.remote_biometric_review_document(uuid),public.email_job_context(uuid,integer),public.purge_expired_biometric_consents() from public,anon,authenticated;
grant execute on function public.publish_biometric_policy_v3(uuid,uuid,text,text,text,text,text,integer,boolean,text,text,text,text,boolean),public.issue_biometric_consent_request(uuid,uuid,uuid,text,text,text),public.review_remote_biometric_consent(uuid,boolean,text,text,text,text),public.remote_biometric_review_document(uuid) to authenticated;
grant execute on function public.remote_biometric_consent(text),public.submit_remote_biometric_consent(text,text,text,text,text,boolean,boolean),public.email_job_context(uuid,integer),public.purge_expired_biometric_consents() to service_role;
revoke all on function public.withdraw_remote_biometric_consent(text) from public,anon,authenticated;
grant execute on function public.withdraw_remote_biometric_consent(text) to service_role;
