// Explicit one-time setup for the approved isolated project. Never used by the app.
import {readFileSync,writeFileSync,unlinkSync} from 'node:fs';
import {parseEnv} from 'node:util';
import {resolve} from 'node:path';
import {spawnSync} from 'node:child_process';
import {paymentStaging} from '../src/lib/payments/staging-policy.mjs';

const dir='.local/payment-staging',ref=new URL(paymentStaging.database).hostname.split('.')[0];
const runtime=parseEnv(readFileSync('.env.payment-staging.local','utf8'));
if(runtime.APP_URL!==paymentStaging.origin||runtime.NEXT_PUBLIC_SUPABASE_URL!==paymentStaging.database||!runtime.CRON_SECRET||runtime.CRON_SECRET.length<32)throw Error('Approved isolated configuration required');
if(readFileSync(`${dir}/supabase/.temp/project-ref`,'utf8').trim()!==ref)throw Error('Wrong database link');
const publicCheck=await fetch(`${paymentStaging.origin}/api/cron/billing`,{method:'POST',redirect:'error'});
if(publicCheck.status!==401)throw Error('Public endpoint must reject missing authorization before scheduling');
const check=await fetch(`${paymentStaging.origin}/api/cron/billing`,{method:'POST',redirect:'error',headers:{authorization:`Bearer ${runtime.CRON_SECRET}`}});
if(check.status!==200)throw Error('Reconciliation endpoint is not ready');
const quote=value=>"'"+value.replaceAll("'","''")+"'";
const billing=readFileSync('scripts/provision-billing-cron.sql','utf8').replaceAll('https://gymindex.app',paymentStaging.origin);
const recipients=(runtime.MAIL_ALLOWED_RECIPIENTS||'').split(',').map(value=>value.trim().toLowerCase()).filter(Boolean);
const mailEnabled=runtime.MAIL_PROVIDER==='resend';
if(mailEnabled&&(!runtime.RESEND_API_KEY||!runtime.RESEND_WEBHOOK_SECRET||!recipients.length))throw Error('Staging mail requires credentials and an explicit recipient allowlist');
const mail=mailEnabled?`
create or replace function private.dispatch_due_mail() returns bigint language plpgsql security definer set search_path='' as $job$
declare request_id bigint;
begin
 if not exists(select 1 from public.email_outbox where recipient=any(array[${recipients.map(quote).join(',')}])
  and attempts<5 and available_at<=now() and (status in ('pending','failed') or (status='processing' and locked_at<now()-interval '5 minutes'))) then return null;end if;
 select net.http_post(url:='${paymentStaging.origin}/api/cron/mail',
  headers:=jsonb_build_object('Content-Type','application/json','Authorization','Bearer '||(select decrypted_secret from vault.decrypted_secrets where name='gymindex_mail_cron')),
  body:='{}'::jsonb,timeout_milliseconds:=50000) into request_id;
 return request_id;
end $job$;
revoke all on function private.dispatch_due_mail() from public,anon,authenticated,service_role;
select cron.schedule('gymindex-mail-retry','*/5 * * * *','select private.dispatch_due_mail()');
select cron.schedule('gymindex-mail-history-cleanup','20 3 * * *',$cleanup$
 delete from cron.job_run_details where jobid in(select jobid from cron.job where jobname in ('gymindex-mail-retry','gymindex-mail-history-cleanup')) and end_time<now()-interval '7 days';
$cleanup$);
`:'';
const sql=`create extension if not exists pg_cron with schema pg_catalog;
create extension if not exists pg_net with schema extensions;
do $$ begin
 if exists(select 1 from vault.decrypted_secrets where name='gymindex_mail_cron' and decrypted_secret<>${quote(runtime.CRON_SECRET)}) then raise exception 'Existing credential differs; no automatic rotation';end if;
 if not exists(select 1 from vault.secrets where name='gymindex_mail_cron') then perform vault.create_secret(${quote(runtime.CRON_SECRET)},'gymindex_mail_cron');end if;
end $$;
${billing}
${mail}
select cron.schedule('gymindex-class-schedules','7 * * * *','select private.refresh_class_schedules()');
`;
const file=resolve(`${dir}/schedule-secret.local.sql`);
try{
 writeFileSync(file,sql,{mode:0o600});
 const result=spawnSync(process.execPath,['node_modules/supabase/dist/supabase.js','db','query','--linked','--project-ref',ref,'--workdir',dir,'--file',file],{env:{...process.env,SUPABASE_DB_PASSWORD:JSON.parse(readFileSync(`${dir}/database.local.json`)).password},encoding:'utf8',timeout:60000});
 // A failed SQL diagnostic may contain the statement and its credential.
 if(result.status!==0){
  let diagnostic=(result.stderr||'')+'\n'+(result.stdout||'');
  for(const value of [...Object.values(runtime),JSON.parse(readFileSync(`${dir}/database.local.json`)).password])if(value&&value.length>=12)diagnostic=diagnostic.replaceAll(value,'[redacted]');
  writeFileSync(`${dir}/scheduler-error.local.log`,diagnostic,{mode:0o600});
  throw Error('Staging scheduler setup failed; redacted diagnostic saved locally');
 }
 console.log(JSON.stringify({origin:paymentStaging.origin,project:ref,billingSchedule:'2-59/5 * * * *',mailSchedule:mailEnabled?'*/5 * * * *':null,endpointVerified:true,scheduledDeliveryVerified:false}));
}finally{unlinkSync(file);}
