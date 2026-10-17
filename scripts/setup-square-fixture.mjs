import {createClient} from '@supabase/supabase-js';
import {randomBytes,randomUUID} from 'node:crypto';
import {writeFile,readFile} from 'node:fs/promises';
if(process.env.NEXT_PUBLIC_SUPABASE_URL!=='http://127.0.0.1:54321'||process.env.APP_ENV!=='development')throw new Error('Local fixture only');
const path='.local/square-fixture.json';
try{await readFile(path);console.log('Existing local fixture retained.');process.exit(0);}catch{}
const options={auth:{persistSession:false,autoRefreshToken:false}};
const admin=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.SUPABASE_SECRET_KEY,options);
const email=`square-v4-${randomUUID()}@example.test`,password=randomBytes(24).toString('base64url');
const created=await admin.auth.admin.createUser({email,password,email_confirm:true});if(created.error)throw new Error('fixture_identity_failed');
const db=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,options);
if((await db.auth.signInWithPassword({email,password})).error)throw new Error('fixture_login_failed');
async function rpc(name,args){const r=await db.rpc(name,args);if(r.error)throw new Error(name+': '+r.error.message);return r.data;}
const org=await rpc('create_organization',{p_name:'Square V4 synthetic team',p_country:'ES',p_timezone:'Europe/Madrid',p_locale:'es',p_disciplines:['BJJ']});
const fixture={email,password,org,slug:(await db.from('organizations').select('slug').eq('id',org).single()).data.slug,locations:[]};
for(const country of ['ES','IE']){
 const location=randomUUID(),entity=randomUUID();
 await rpc('save_location',{p_org:org,p_id:location,p_name:'Sandbox '+country,p_timezone:country==='ES'?'Europe/Madrid':'Europe/Dublin'});
 await rpc('save_billing_entity',{p_org:org,p_location:location,p_id:entity,p_name:'Synthetic recipient '+country,p_country:country});
 fixture.locations.push({country,location,entity});
}
await rpc('save_onboarding',{p_org:org,p_step:5});
await writeFile(path,JSON.stringify(fixture,null,2));console.log('Synthetic local fixture created; credentials retained only in ignored local file.');
