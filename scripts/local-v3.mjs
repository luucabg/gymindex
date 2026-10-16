// Runs only against the isolated Supabase CLI stack. Never loads hosted credentials.
import {readFileSync} from 'node:fs';
import {spawn} from 'node:child_process';
const env={...process.env};
for(const file of ['.env.local','.env.services.local','.env']){
 try{for(const line of readFileSync(file,'utf8').split(/\r?\n/)){const key=line.match(/^\s*(?:export\s+)?([A-Z][A-Z0-9_]*)\s*=/)?.[1];if(key)env[key]='';}}catch{}
}
const local=Object.fromEntries(readFileSync('.local/supabase.env','utf8').split(/\r?\n/).flatMap(line=>{const m=line.match(/^([A-Z_]+)="(.*)"$/);return m?[[m[1],m[2]]]:[];}));
if(local.API_URL!=='http://127.0.0.1:54321'||!local.SERVICE_ROLE_KEY||!local.ANON_KEY)throw new Error('Local Supabase status is missing. Save `supabase status -o env` to .local/supabase.env first.');
Object.assign(env,{APP_ENV:'development',APP_URL:'http://127.0.0.1:3001',NEXT_PUBLIC_SUPABASE_URL:local.API_URL,NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:local.ANON_KEY,SUPABASE_SECRET_KEY:local.SERVICE_ROLE_KEY,SUPABASE_PROJECT_REF:'gymindex-local',E2E_PRIVATE_ENABLED:'1',MAIL_PROVIDER:'local',PAYMENTS_PROVIDER:'disabled',NEXT_DIST_DIR:'.next-v3'});
try{env.CRON_SECRET=readFileSync('.local/billing-cron-secret','utf8').trim();}catch{}
const [mode,...args]=process.argv.slice(2);
if(mode==='build')env.NEXT_DIST_DIR='.next-build-v3';
const command=mode==='test'?['node_modules/@playwright/test/cli.js','test','--config','playwright.v3.config.ts',...args]:mode==='script'?args:mode==='build'?['node_modules/next/dist/bin/next','build']:['node_modules/next/dist/bin/next','dev','--hostname','127.0.0.1','--port','3001'];
const child=spawn(process.execPath,command,{env,stdio:'inherit'});child.on('exit',code=>process.exit(code??1));
