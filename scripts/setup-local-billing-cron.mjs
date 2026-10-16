// Local Docker stack only. This script never reads hosted environment files.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {randomBytes} from 'node:crypto';
import {execFileSync} from 'node:child_process';
if(!readFileSync('supabase/config.toml','utf8').includes('project_id = "gymindex-local"'))throw new Error('Wrong local project');
const file='.local/billing-cron-secret';if(!existsSync(file))writeFileSync(file,randomBytes(32).toString('hex'),{mode:0o600});
const secret=readFileSync(file,'utf8').trim();if(!/^[a-f0-9]{64}$/.test(secret))throw new Error('Invalid local secret');
const sql=`create extension if not exists pg_cron;create extension if not exists pg_net with schema extensions;
do $$begin if not exists(select 1 from vault.decrypted_secrets where name='gymindex_local_billing_cron') then perform vault.create_secret('${secret}','gymindex_local_billing_cron');end if;end$$;
select cron.schedule('gymindex-local-billing','* * * * *', $job$
select net.http_post(url:='http://host.docker.internal:3001/api/cron/billing',headers:=jsonb_build_object('Content-Type','application/json','Authorization','Bearer '||(select decrypted_secret from vault.decrypted_secrets where name='gymindex_local_billing_cron')),body:='{}'::jsonb,timeout_milliseconds:=55000);
$job$);`;
try{execFileSync('docker',['exec','-i','supabase_db_gymindex-local','psql','-v','ON_ERROR_STOP=1','-U','postgres','-d','postgres'],{input:sql,stdio:['pipe','pipe','pipe'],timeout:30000});}catch{throw new Error('Local scheduler setup failed; no hosted resources were changed.');}
console.log('Local billing schedule installed, once per minute. Restart local-v3 to load its local credential.');
