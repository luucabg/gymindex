// Explicit integration run. Calls the real Square Sandbox through the local payer API.
import {createClient} from '@supabase/supabase-js';
import {readFile,writeFile} from 'node:fs/promises';
import {createHash,randomBytes,randomUUID} from 'node:crypto';
import assert from 'node:assert/strict';
import {drainBilling} from '../src/lib/payments/worker.ts';
if(!process.argv.includes('--execute-sandbox')||process.env.APP_URL!=='http://127.0.0.1:3001'||process.env.NEXT_PUBLIC_SUPABASE_URL!=='http://127.0.0.1:54321')throw new Error('Explicit isolated Sandbox run required');
const fixture=JSON.parse(await readFile('.local/square-fixture.json','utf8'));
const db=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,{auth:{persistSession:false,autoRefreshToken:false}});
const admin=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.SUPABASE_SECRET_KEY,{auth:{persistSession:false,autoRefreshToken:false}});
assert.equal((await db.auth.signInWithPassword(fixture)).error,null);
async function rpc(name,args){const r=await db.rpc(name,args);if(r.error)throw new Error(name+': '+r.error.message);return r.data;}
fixture.contracts??=[];
for(const location of fixture.locations){
 for(const scenario of ['child-a','child-b','child-c','once','enrolment','monthly-75','monthly-120','once-direct','enrolment-direct','dispute','decline','browser-sca']){
  if(fixture.contracts.some(c=>c.country===location.country&&c.scenario===scenario))continue;
  const student=randomUUID(),plan=randomUUID(),contract=randomUUID(),kind=scenario.startsWith('child')||(scenario.startsWith('monthly')||scenario==='browser-sca')?'month':scenario==='dispute'||scenario==='decline'||scenario.startsWith('once')?'once':'enrolment';
  await rpc('save_student',{p_org:fixture.org,p_location:location.location,p_id:student,p_name:'Synthetic '+scenario,p_discipline:'BJJ',p_grade:'White',p_active:true});
  await rpc('create_membership_plan',{p_org:fixture.org,p_location:location.location,p_id:plan,p_name:'Sandbox '+kind,p_amount:scenario==='monthly-75'?7500:scenario==='monthly-120'?12000:scenario==='dispute'?8803:1200,p_interval:kind});
  const day=new Intl.DateTimeFormat('sv-SE',{timeZone:location.country==='ES'?'Europe/Madrid':'Europe/Dublin'}).format(new Date());
  await rpc('create_student_contract',{p_id:contract,p_plan:plan,p_student:student,p_payer_name:'Synthetic parent',p_payer_email:'parent@example.test',p_start:day,p_terms:'Sandbox test membership. No real charges.',p_provider:'square'});
  const token=randomBytes(32).toString('hex');await rpc('issue_payer_link',{p_contract:contract,p_hash:createHash('sha256').update(token).digest('hex')});
  fixture.contracts.push({country:location.country,scenario,student,contract,token,kind});
  await writeFile('.local/square-fixture.json',JSON.stringify(fixture,null,2));
 }
}
console.log('Synthetic contracts prepared:',fixture.contracts.length);
if(process.argv.includes('--prepare-only'))process.exit(0);
for(const c of fixture.contracts){
 if(process.argv.includes('--only-worker')||c.completed||['child-b','decline','browser-sca'].includes(c.scenario))continue; // Keep one per country for the browser journey.
 const recovered=await admin.from('payer_checkout_attempts').select('id').eq('contract_id',c.contract).eq('status','complete').maybeSingle();
 if(recovered.data){c.completed=true;await writeFile('.local/square-fixture.json',JSON.stringify(fixture,null,2));console.log(c.country,c.scenario,'recovered by durable worker');continue;}
 let cookie='';
 const call=async(action,data={})=>{
  const response=await fetch(process.env.APP_URL+'/api/payer',{method:'POST',headers:{Origin:process.env.APP_URL,'Content-Type':'application/json',Cookie:cookie},body:JSON.stringify({action,...data})});
  const cookies=response.headers.getSetCookie();if(cookies.length)cookie=cookies.map(c=>c.split(';')[0]).join('; ');
  const value=await response.json();if(!response.ok)throw new Error(c.country+'/'+c.scenario+': '+value.error);return value;
 };
 const {offer}=await call('open',{token:c.token});
 const first=await call('square_prepare',{terms:offer.terms_version,accepted:true,recurring:c.kind==='month'});
 const second=await call('square_prepare',{terms:offer.terms_version,accepted:true,recurring:c.kind==='month'});
 assert.equal(first.square.operation,second.square.operation);
 await call('square_charge',{terms:offer.terms_version,operation:first.square.operation,source:'cnon:card-nonce-ok'});
 c.completed=true;await writeFile('.local/square-fixture.json',JSON.stringify(fixture,null,2));
 console.log(c.country,c.scenario,'real Sandbox request completed');
}
console.log('Worker result:',await drainBilling(admin));
const bindings=(await admin.from('square_contracts').select('contract_id,subscription_id,order_id,payment_id,merchant_id').in('contract_id',fixture.contracts.map(c=>c.contract))).data;
assert.equal(new Set(bindings.filter(b=>b.subscription_id).map(b=>b.subscription_id)).size,bindings.filter(b=>b.subscription_id).length);
console.log('Contract bindings checked:',bindings.length);
