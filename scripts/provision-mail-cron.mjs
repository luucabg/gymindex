// Explicit provisioning of the selected development project; never part of an app request.
import {readFile,writeFile,mkdir,rm} from 'node:fs/promises';
import {parseEnv} from 'node:util';
import {execFileSync} from 'node:child_process';
import path from 'node:path';

const env=parseEnv(await readFile('.env.services.local','utf8'));
const origin=process.argv[2],ref=env.SUPABASE_PROJECT_REF;
if(origin!=='https://gymindex.app'||ref!=='wittvlzhyhxenabconnd'||!env.CRON_SECRET||env.CRON_SECRET.length<32)throw new Error('Explicit gymindex development configuration required');
const recipients=(env.MAIL_ALLOWED_RECIPIENTS||'').split(',').map(v=>v.trim().toLowerCase()).filter(Boolean);
if(!recipients.length)throw new Error('Development recipient allowlist required');
const sqlString=value=>"'"+value.replaceAll("'","''")+"'";
const sql=`
create extension if not exists pg_cron with schema pg_catalog;
create extension if not exists pg_net with schema extensions;
do $setup$ declare existing uuid;begin
 select id into existing from vault.secrets where name='gymindex_mail_cron';
 if existing is null then perform vault.create_secret(${sqlString(env.CRON_SECRET)},'gymindex_mail_cron');
 else perform vault.update_secret(existing,${sqlString(env.CRON_SECRET)});end if;
end $setup$;
create or replace function private.dispatch_due_mail() returns bigint language plpgsql security definer set search_path='' as $job$
declare request_id bigint;
begin
 if not exists(select 1 from public.email_outbox where recipient=any(array[${recipients.map(sqlString).join(',')}])
  and attempts<5 and available_at<=now() and (status in ('pending','failed') or (status='processing' and locked_at<now()-interval '5 minutes'))) then return null;end if;
 select net.http_post(url:='${origin}/api/cron/mail',
  headers:=jsonb_build_object('Content-Type','application/json','Authorization','Bearer '||(select decrypted_secret from vault.decrypted_secrets where name='gymindex_mail_cron')),
  body:='{}'::jsonb,timeout_milliseconds:=50000) into request_id;
 return request_id;
end $job$;
revoke all on function private.dispatch_due_mail() from public,anon,authenticated,service_role;
select cron.schedule('gymindex-mail-retry','*/5 * * * *','select private.dispatch_due_mail()');
select cron.schedule('gymindex-mail-history-cleanup','20 3 * * *',$cleanup$
 delete from cron.job_run_details where jobid in(select jobid from cron.job where jobname in ('gymindex-mail-retry','gymindex-mail-history-cleanup')) and end_time<now()-interval '7 days';
$cleanup$);
`;
const file=path.resolve('.local/mail-cron-setup.sql');
if(path.dirname(file)!==path.resolve('.local'))throw new Error('Invalid setup path');
await mkdir('.local',{recursive:true});
try{
 await writeFile(file,sql,{mode:0o600});
 execFileSync(process.execPath,['node_modules/supabase/dist/supabase.js','db','query','--linked','--project-ref',ref,'--file',file],{stdio:'pipe',timeout:60000});
 console.log('Development mail retries scheduled every five minutes. Idle runs make no HTTP requests.');
}catch{console.error('Mail scheduler setup failed. Provider output omitted to protect credentials.');process.exitCode=1;}
finally{await rm(file,{force:true});}
