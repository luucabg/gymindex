import {createClient} from '@supabase/supabase-js';
import {mailConfig} from '../src/lib/mail/delivery.ts';
import {drainMail} from '../src/lib/mail/worker.ts';
try{process.loadEnvFile('.env.local');}catch{}
if(process.env.APP_ENV!=='development')throw new Error('Development environment required');
const config=mailConfig(process.env);
if(!config||!process.env.SUPABASE_SECRET_KEY)throw new Error('Mail integration not configured');
const db=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.SUPABASE_SECRET_KEY,{auth:{persistSession:false,autoRefreshToken:false}});
const result=await drainMail(db,config,process.env.APP_URL||'http://127.0.0.1:3000');
console.log(JSON.stringify(result));
if(result.failed)process.exitCode=1;
