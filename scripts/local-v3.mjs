// Runs only against the isolated Supabase CLI stack. Never loads hosted credentials.
import {readFileSync} from 'node:fs';
import {spawn} from 'node:child_process';
import {parseEnv} from 'node:util';
const env={...process.env};
for(const file of ['.env.local','.env.services.local','.env']){
 try{for(const line of readFileSync(file,'utf8').split(/\r?\n/)){const key=line.match(/^\s*(?:export\s+)?([A-Z][A-Z0-9_]*)\s*=/)?.[1];if(key)env[key]='';}}catch{}
}
const local=Object.fromEntries(readFileSync('.local/supabase.env','utf8').split(/\r?\n/).flatMap(line=>{const m=line.match(/^([A-Z_]+)="(.*)"$/);return m?[[m[1],m[2]]]:[];}));
if(local.API_URL!=='http://127.0.0.1:54321'||!local.SERVICE_ROLE_KEY||!local.ANON_KEY)throw new Error('Local Supabase status is missing. Save `supabase status -o env` to .local/supabase.env first.');
Object.assign(env,{APP_ENV:'development',APP_URL:'http://127.0.0.1:3001',NEXT_PUBLIC_SUPABASE_URL:local.API_URL,NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:local.ANON_KEY,SUPABASE_SECRET_KEY:local.SERVICE_ROLE_KEY,SUPABASE_PROJECT_REF:'gymindex-local',E2E_PRIVATE_ENABLED:'1',MAIL_PROVIDER:'local',PAYMENTS_PROVIDER:'disabled',NEXT_DIST_DIR:'.next-v3'});
// This dedicated, ignored file is populated by the owner from the new Sandbox app.
Object.assign(env,{OBJECT_STORAGE_PROVIDER:'local',LOCAL_UPLOAD_DIR:'.local-data/uploads'});
// Never import Square credentials from hosted settings, archives or backups.
for(const key of Object.keys(env))if(key.startsWith('SQUARE_')||key.startsWith('STRIPE_')||key==='TUITION_PAYMENTS_PROVIDER'||key==='SAAS_PAYMENTS_PROVIDER')env[key]='';
try{
 const square=parseEnv(readFileSync('.env.square.local','utf8'));
 for(const key of ['SQUARE_APPLICATION_ID','SQUARE_APPLICATION_SECRET','SQUARE_ENCRYPTION_KEY','SQUARE_WEBHOOK_SIGNATURE_KEY','SQUARE_WEBHOOK_URL','TUITION_PAYMENTS_PROVIDER'])if(square[key])env[key]=square[key];
}catch(error){if(error.code!=='ENOENT')throw error;}
// Stripe SaaS has its own Sandbox file, independent of tuition and hosted settings.
try{
 const stripe=parseEnv(readFileSync('.env.stripe.local','utf8'));
 if(stripe.STRIPE_SECRET_KEY&&!/^sk_test_/.test(stripe.STRIPE_SECRET_KEY))throw new Error('Only a dedicated Stripe Sandbox key is allowed.');
 for(const key of ['STRIPE_SECRET_KEY','STRIPE_EXPECTED_ACCOUNT_ID','STRIPE_WEBHOOK_SECRET','STRIPE_CONNECT_WEBHOOK_SECRET','STRIPE_PRICE_MONTH_BASE','STRIPE_PRICE_MONTH_EXTRA','STRIPE_PRICE_YEAR_BASE','STRIPE_PRICE_YEAR_EXTRA','STRIPE_PORTAL_CONFIGURATION'])if(stripe[key])env[key]=stripe[key];
 if(stripe.STRIPE_SECRET_KEY)env.SAAS_PAYMENTS_PROVIDER='stripe_sandbox';
}catch(error){if(error.code!=='ENOENT')throw error;}
try{env.CRON_SECRET=readFileSync('.local/billing-cron-secret','utf8').trim();}catch{}
const [mode,...rawArgs]=process.argv.slice(2);
const args=rawArgs.filter(arg=>arg!=='--payments-disabled');
if(rawArgs.includes('--payments-disabled')){for(const key of Object.keys(env))if(key.startsWith('SQUARE_')||key.startsWith('STRIPE_'))env[key]='';env.SAAS_PAYMENTS_PROVIDER='disabled';env.TUITION_PAYMENTS_PROVIDER='disabled';}
if(mode==='https'){env.APP_URL='https://localhost:3002';env.NEXT_DIST_DIR='.next-square-https';}
if(['build','start','verify'].includes(mode))env.NEXT_DIST_DIR='.next-build-v3';
const command=mode==='test'?['node_modules/@playwright/test/cli.js','test','--config','playwright.v3.config.ts',...args]:mode==='script'?args:mode==='verify'?['scripts/verify-release.mjs']:mode==='build'?['node_modules/next/dist/bin/next','build']:mode==='start'?['node_modules/next/dist/bin/next','start','--hostname','127.0.0.1','--port','3001']:['node_modules/next/dist/bin/next','dev','--hostname','127.0.0.1','--port',mode==='https'?'3002':'3001',...(mode==='https'?['--experimental-https','--experimental-https-key','.local/tls/localhost-key.pem','--experimental-https-cert','.local/tls/localhost.pem']:[])];
const child=spawn(process.execPath,command,{env,stdio:'inherit'});child.on('exit',code=>process.exit(code??1));
