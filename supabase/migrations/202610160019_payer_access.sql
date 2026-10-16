create table public.payer_links (
 id uuid primary key default gen_random_uuid(),organization_id uuid not null,location_id uuid not null,contract_id uuid not null,
 token_hash text not null unique check(token_hash ~ '^[a-f0-9]{64}$'),created_by uuid not null references auth.users(id),
 created_at timestamptz not null default now(),expires_at timestamptz not null default now()+interval '7 days',revoked_at timestamptz,
 foreign key(organization_id,contract_id) references public.student_contracts(organization_id,id),
 foreign key(organization_id,location_id) references public.locations(organization_id,id)
);
create index payer_links_contract on public.payer_links(contract_id,created_at desc);
create table public.payer_checkout_attempts (
 id uuid primary key references public.billing_operations(id),contract_id uuid not null references public.student_contracts(id),
 status text not null default 'creating' check(status in ('creating','open','complete','expired')),
 external_id text,created_at timestamptz not null default now()
);
create unique index payer_one_checkout on public.payer_checkout_attempts(contract_id) where status<>'expired';
create table public.payer_identity_codes (
 id uuid primary key,link_id uuid not null references public.payer_links(id),code_hash text not null check(code_hash ~ '^[a-f0-9]{64}$'),
 attempts integer not null default 0,created_at timestamptz not null default now(),expires_at timestamptz not null default now()+interval '10 minutes',
 verified_until timestamptz,used_at timestamptz
);
create index payer_codes_link on public.payer_identity_codes(link_id,created_at desc);
alter table public.payer_links enable row level security;
alter table public.payer_checkout_attempts enable row level security;
alter table public.payer_identity_codes enable row level security;
revoke all on public.payer_links,public.payer_checkout_attempts,public.payer_identity_codes from public,anon,authenticated,service_role;
grant select on public.payer_checkout_attempts to service_role;

create function public.issue_payer_link(p_contract uuid,p_hash text) returns timestamptz
language plpgsql security definer set search_path='' as $$
declare c public.student_contracts;expiry timestamptz;
begin
 select * into c from public.student_contracts where id=p_contract for update;
 perform private.assert_access(c.organization_id,c.location_id,'finance',false);
 if (select count(*) from public.payer_links where contract_id=p_contract and created_at>now()-interval '1 minute')>=3 then raise exception 'rate_limited';end if;
 update public.payer_links set revoked_at=now() where contract_id=p_contract and revoked_at is null;
 insert into public.payer_links(organization_id,location_id,contract_id,token_hash,created_by)
 values(c.organization_id,c.location_id,c.id,p_hash,auth.uid()) returning expires_at into expiry;
 perform private.audit(c.organization_id,'payer.link_issued',c.id::text);return expiry;
end $$;
create function public.revoke_payer_links(p_contract uuid) returns void language plpgsql security definer set search_path='' as $$
declare c public.student_contracts;
begin
 select * into c from public.student_contracts where id=p_contract;perform private.assert_access(c.organization_id,c.location_id,'finance',false);
 update public.payer_links set revoked_at=coalesce(revoked_at,now()) where contract_id=p_contract;
 perform private.audit(c.organization_id,'payer.links_revoked',c.id::text);
end $$;
create function private.payer_link(p_hash text) returns public.payer_links language plpgsql stable security definer set search_path='' as $$
declare l public.payer_links;
begin
 select * into l from public.payer_links where token_hash=p_hash and revoked_at is null and expires_at>now();
 if l.id is null then raise exception 'invalid_payer_link';end if;return l;
end $$;
create function public.payer_offer(p_hash text) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare l public.payer_links;c public.student_contracts;plan public.membership_plans;pos jsonb;
begin
 l=private.payer_link(p_hash);select * into c from public.student_contracts where id=l.contract_id;
 select * into plan from public.membership_plans where id=c.plan_id;pos=private.student_position(c.student_id);
 return jsonb_build_object('academy',(select name from public.organizations where id=c.organization_id),'location',(select name from public.locations where id=c.location_id),
 'plan',plan.name,'amount',c.amount,'currency',c.currency,'interval',plan.interval,'terms',c.terms_text,'terms_version',c.terms_version,'provider',c.provider,
 'state',case when c.cancellation_received_at is not null then 'cancellation' when pos->>'decision'='allowed' then 'covered' when exists(select 1 from public.payer_checkout_attempts where contract_id=c.id and status='complete') then 'pending' else 'unconfirmed' end,
 'coverage_end',pos->>'valid_until','cancellation_on',c.cancellation_effective_on,'cancellation_received_at',c.cancellation_received_at,
 'can_pay',c.status='pending' and c.cancellation_received_at is null and c.provider<>'manual',
 'can_verify',exists(select 1 from public.payers where id=c.payer_id and email is not null),
 'expires_at',l.expires_at);
end $$;
create function public.claim_payer_checkout(p_hash text,p_terms_version text,p_recurring boolean) returns jsonb
language plpgsql security definer set search_path='' as $$
declare l public.payer_links;c public.student_contracts;a public.payer_checkout_attempts;op public.billing_operations;plan public.membership_plans;
begin
 l=private.payer_link(p_hash);select * into c from public.student_contracts where id=l.contract_id for update;select * into plan from public.membership_plans where id=c.plan_id;
 if c.provider<>'stripe' or c.cancellation_received_at is not null or c.status<>'pending' or c.terms_version is distinct from p_terms_version or (plan.interval='month' and not p_recurring) then raise exception 'checkout_not_allowed';end if;
 select * into a from public.payer_checkout_attempts where contract_id=c.id and status<>'expired';
 if a.id is null then
  insert into public.billing_operations(organization_id,location_id,actor_id,kind,target_id,request)
  values(c.organization_id,c.location_id,l.created_by,'tuition_checkout',c.id,jsonb_build_object('account_id',c.account_id,'amount',c.amount)) returning * into op;
  insert into public.payer_checkout_attempts(id,contract_id) values(op.id,c.id) returning * into a;
 end if;
 if a.status='complete' then raise exception 'checkout_already_complete';end if;
 if a.status='creating' and a.created_at<now()-interval '23 hours' then raise exception 'reconciliation_required';end if;
 update public.student_contracts set terms_accepted_at=coalesce(terms_accepted_at,now()) where id=c.id;
 perform private.audit(c.organization_id,'payer.terms_accepted',c.id::text);
 return jsonb_build_object('operation_id',a.id,'contract_id',c.id,'account_id',c.account_id,'customer_id',c.stripe_customer_id,
  'payer_name',(select name from public.payers where id=c.payer_id),'payer_email',(select email from public.payers where id=c.payer_id),
  'amount',c.amount,'interval',plan.interval,'plan',plan.name,'external_id',a.external_id,'created_at',a.created_at);
end $$;
create function public.finish_payer_checkout(p_operation uuid,p_external text,p_status text) returns void language plpgsql security definer set search_path='' as $$
begin
 if p_status not in ('open','complete','expired') or p_external !~ '^cs_test_' then raise exception 'invalid_checkout';end if;
 update public.payer_checkout_attempts set external_id=p_external,status=p_status
 where id=p_operation and (external_id is null or external_id=p_external) and status not in ('complete','expired');
 if not found and not exists(select 1 from public.payer_checkout_attempts where id=p_operation and external_id=p_external and status=p_status) then raise exception 'checkout_conflict';end if;
 perform public.complete_billing_operation(p_operation,p_external,null);
end $$;

alter table public.email_outbox drop constraint email_outbox_template_check;
alter table public.email_outbox add constraint email_outbox_template_check check(template in ('invitation','receipt','payer_code','cancellation_receipt','billing_digest'));
create function public.request_payer_code(p_hash text,p_id uuid,p_code text,p_locale text) returns void language plpgsql security definer set search_path='' as $$
declare l public.payer_links;c public.student_contracts;recipient text;
begin
 l=private.payer_link(p_hash);select * into c from public.student_contracts where id=l.contract_id for update;
 select email into recipient from public.payers where id=c.payer_id;
 if recipient is null or p_code !~ '^[0-9]{6}$' or p_locale not in ('es','en','pt') then raise exception 'payer_verification_unavailable';end if;
 if exists(select 1 from public.payer_identity_codes where link_id=l.id and created_at>now()-interval '1 minute') or
  (select count(*) from public.payer_identity_codes x join public.payer_links y on y.id=x.link_id where y.contract_id=c.id and x.created_at>now()-interval '1 hour')>=5 then raise exception 'rate_limited';end if;
 update public.payer_identity_codes set used_at=now() where link_id=l.id and used_at is null;
 insert into public.payer_identity_codes(id,link_id,code_hash) values(p_id,l.id,encode(extensions.digest(p_code||p_id::text||p_hash,'sha256'),'hex'));
 insert into public.email_outbox(organization_id,recipient,template,payload,dedupe_key)
 values(c.organization_id,recipient,'payer_code',jsonb_build_object('challenge',p_id,'code',p_code,'locale',p_locale,'academy',(select name from public.organizations where id=c.organization_id)),'payer-code:'||p_id::text);
end $$;
create function public.verify_payer_code(p_hash text,p_id uuid,p_code text) returns boolean language plpgsql security definer set search_path='' as $$
declare l public.payer_links;c public.payer_identity_codes;
begin
 l=private.payer_link(p_hash);select * into c from public.payer_identity_codes where id=p_id and link_id=l.id for update;
 if c.id is null or c.used_at is not null or c.expires_at<=now() or c.attempts>=5 then return false;end if;
 update public.payer_identity_codes set attempts=attempts+1 where id=c.id;
 if c.code_hash<>encode(extensions.digest(p_code||p_id::text||p_hash,'sha256'),'hex') then return false;end if;
 update public.payer_identity_codes set verified_until=now()+interval '15 minutes',used_at=now() where id=c.id;return true;
end $$;
create function public.payer_management_context(p_hash text,p_challenge uuid) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare l public.payer_links;c public.student_contracts;
begin
 l=private.payer_link(p_hash);
 if not exists(select 1 from public.payer_identity_codes where id=p_challenge and link_id=l.id and verified_until>now()) then raise exception 'payer_verification_required';end if;
 select * into c from public.student_contracts where id=l.contract_id;
 return jsonb_build_object('contract_id',c.id,'customer_id',c.stripe_customer_id,'subscription_id',c.stripe_subscription_id,'account_id',c.account_id,'provider',c.provider);
end $$;
create function public.payer_cancellation(p_hash text,p_challenge uuid,p_id uuid,p_kind text,p_reason text default '') returns jsonb
language plpgsql security definer set search_path='' as $$
declare ctx jsonb;n public.contract_notices;c public.student_contracts;recipient text;
begin
 ctx=public.payer_management_context(p_hash,p_challenge);
 n=private.receive_cancellation((ctx->>'contract_id')::uuid,p_id,p_kind,null,p_reason,'payer');
 select * into c from public.student_contracts where id=n.contract_id;select email into recipient from public.payers where id=c.payer_id;
 insert into public.email_outbox(organization_id,recipient,template,payload,dedupe_key) values(c.organization_id,recipient,'cancellation_receipt',
  jsonb_build_object('notice_id',n.id,'locale',(select locale from public.organizations where id=c.organization_id),'received_at',n.received_at,'effective_on',n.effective_on),'cancellation:'||n.id::text) on conflict(dedupe_key) do nothing;
 return jsonb_build_object('received_at',n.received_at,'effective_on',n.effective_on,'receipt_id',n.id);
end $$;

alter function public.email_job_context(uuid,integer) rename to invitation_email_job_context;
create function public.email_job_context(p_id uuid,p_attempt integer) returns table(valid boolean,locale text)
language plpgsql stable security definer set search_path='' as $$
declare e public.email_outbox;
begin
 select * into e from public.email_outbox where id=p_id and status='processing' and attempts=p_attempt and locked_at>now()-interval '5 minutes';
 if e.id is null then return;end if;
 if e.template='invitation' then return query select * from public.invitation_email_job_context(p_id,p_attempt);return;end if;
 if e.template='payer_code' then
  return query select exists(select 1 from public.payer_identity_codes c join public.payer_links l on l.id=c.link_id join public.student_contracts sc on sc.id=l.contract_id join public.payers p on p.id=sc.payer_id
   where c.id=(e.payload->>'challenge')::uuid and c.expires_at>now() and c.used_at is null and l.expires_at>now() and l.revoked_at is null and p.email=e.recipient),e.payload->>'locale';
 elsif e.template='cancellation_receipt' then return query select exists(select 1 from public.contract_notices n join public.student_contracts c on c.id=n.contract_id join public.payers p on p.id=c.payer_id where n.id=(e.payload->>'notice_id')::uuid and p.email=e.recipient),e.payload->>'locale';
 elsif e.template='billing_digest' then return query select exists(select 1 from public.organization_memberships m join auth.users u on u.id=m.user_id where m.organization_id=e.organization_id and m.status='active' and m.role in ('owner','admin') and u.email=e.recipient and u.email_confirmed_at is not null and (u.banned_until is null or u.banned_until<now())),e.payload->>'locale';
 end if;
end $$;
revoke all on function private.payer_link(text) from public,anon,authenticated,service_role;
revoke all on function public.issue_payer_link(uuid,text),public.revoke_payer_links(uuid) from public,anon;
grant execute on function public.issue_payer_link(uuid,text),public.revoke_payer_links(uuid) to authenticated;
revoke all on function public.payer_offer(text),public.claim_payer_checkout(text,text,boolean),public.finish_payer_checkout(uuid,text,text),public.request_payer_code(text,uuid,text,text),public.verify_payer_code(text,uuid,text),public.payer_management_context(text,uuid),public.payer_cancellation(text,uuid,uuid,text,text),public.email_job_context(uuid,integer) from public,anon,authenticated;
grant execute on function public.payer_offer(text),public.claim_payer_checkout(text,text,boolean),public.finish_payer_checkout(uuid,text,text),public.request_payer_code(text,uuid,text,text),public.verify_payer_code(text,uuid,text),public.payer_management_context(text,uuid),public.payer_cancellation(text,uuid,uuid,text,text),public.email_job_context(uuid,integer) to service_role;
