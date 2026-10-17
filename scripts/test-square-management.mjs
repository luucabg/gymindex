// Real Sandbox API checks; all identities and mail are local synthetic fixtures.
import {createClient} from '@supabase/supabase-js';
import {readFile,readdir,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {squareConnection} from '../src/lib/payments/square-connection.ts';
import {squareConfig} from '../src/lib/payments/square-config.ts';
import {openSquareSecret} from '../src/lib/payments/square-secrets.ts';
import {drainBilling} from '../src/lib/payments/worker.ts';
import {drainMail} from '../src/lib/mail/worker.ts';
if(!process.argv.includes('--execute-sandbox')||process.env.APP_URL!=='http://127.0.0.1:3001'||process.env.NEXT_PUBLIC_SUPABASE_URL!=='http://127.0.0.1:54321')throw new Error('Explicit isolated Sandbox run required');
const f=JSON.parse(await readFile('.local/square-fixture.json','utf8'));
const db=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.SUPABASE_SECRET_KEY,{auth:{persistSession:false}});
const binding=async id=>{const r=await db.from('square_contracts').select('*').eq('contract_id',id).single();assert.equal(r.error,null);return r.data;};
const country=process.argv.includes('--ireland')?'IE':'ES',c=f.contracts.find(c=>c.country===country&&c.scenario==='monthly-75'),b=await binding(c.contract),api=await squareConnection(db,b.billing_entity_id,b.square_location_id);
let cookie='';
async function call(action,data={}){const r=await fetch(process.env.APP_URL+'/api/payer',{method:'POST',headers:{Origin:process.env.APP_URL,'Content-Type':'application/json',Cookie:cookie},body:JSON.stringify({action,...data})});const cs=r.headers.getSetCookie();if(cs.length){const values=new Map(cookie.split('; ').filter(Boolean).map(s=>s.split('=')));for(const v of cs){const [k,...parts]=v.split(';')[0].split('=');values.set(k,parts.join('='));}cookie=[...values].map(([k,v])=>k+'='+v).join('; ');}const value=await r.json();if(!r.ok)throw new Error(action+': '+value.error);return value;}
const countPayments=async()=>{const dues=await db.from('dues').select('id').eq('contract_id',c.contract);return(await db.from('payments').select('id',{count:'exact',head:true}).in('due_id',dues.data.map(d=>d.id))).count;};
const before=await countPayments(),original=await api.subscription(b.subscription_id);
if(country==='ES'){
 const {offer}=await call('open',{token:c.token});
 await mkdir('.local/mail-square',{recursive:true});const prior=new Set(await readdir('.local/mail-square'));
 await call('code',{terms:offer.terms_version});
 const mail=await drainMail(db,{provider:'local',directory:'.local/mail-square'},process.env.APP_URL,f.org,10);assert.equal(mail.failed,0);
 let code;for(const file of await readdir('.local/mail-square'))if(!prior.has(file)){const m=JSON.parse(await readFile('.local/mail-square/'+file,'utf8'));if(m.to==='parent@example.test')code=m.text.match(/Código: (\d{6})/)?.[1]||code;}
 if(!code&&process.argv.includes('--queue-code')){
  const challenge=new Map(cookie.split('; ').map(s=>s.split('='))).get('gymindex_payer_verification');
  const queued=await db.from('email_outbox').select('payload,status').eq('dedupe_key','payer-code:'+challenge).single();
  assert.equal(queued.error,null);code=queued.data.payload.code;
  console.log('Synthetic OTP read from local queue; email delivery NOT verified, status '+queued.data.status);
 }
 assert.ok(code,'Synthetic local verification email missing; --queue-code explicitly tests verification without delivery');await call('verify',{terms:offer.terms_version,code});
 await call('square_card_prepare',{terms:offer.terms_version});
 assert.equal((await call('square_card_update',{terms:offer.terms_version,source:'cnon:card-nonce-ok',accepted:true})).updated,true);
 assert.equal((await binding(c.contract)).subscription_id,b.subscription_id);assert.equal(await countPayments(),before);
 console.log('ES: verified card change, same subscription, no extra payment');
 await call('cancel',{terms:offer.terms_version,kind:'end_of_period',reason:'Synthetic Sandbox cancellation'});
 console.log('ES: cancellation accepted via verified payer flow');
}else if(!original.canceled_date){await api.cancelAtPeriodEnd(b.subscription_id);console.log('IE: external cancellation accepted by Square Sandbox');}
const event=await db.rpc('ingest_square_event',{p_merchant:b.merchant_id,p_event:'management:'+c.contract+':'+Date.now(),p_type:'subscription.updated',p_object:b.subscription_id});assert.equal(event.error,null);
console.log('Reconciliation:',await drainBilling(db));
const updated=await api.subscription(b.subscription_id);assert.ok(updated.canceled_date);assert.equal(await countPayments(),before);
const contract=await db.from('student_contracts').select('cancellation_received_at,cancellation_sync_pending,renews').eq('id',c.contract).single();assert.ok(contract.data.cancellation_received_at);assert.equal(contract.data.cancellation_sync_pending,false);assert.equal(contract.data.renews,false);
console.log(country+': provider cancellation confirmed, payment count preserved');
if(country==='ES'){
 const once=f.contracts.find(c=>c.country==='ES'&&c.scenario==='once-direct'),ob=await binding(once.contract);
 const context=await db.rpc('square_connection_context',{p_entity:ob.billing_entity_id}),config=squareConfig();
 const tokens=JSON.parse(openSquareSecret(context.data.encrypted_tokens,ob.billing_entity_id+':oauth',config.key));
 const response=await fetch('https://connect.squareupsandbox.com/v2/refunds',{method:'POST',headers:{Authorization:'Bearer '+tokens.access_token,'Square-Version':'2026-09-16','Content-Type':'application/json'},body:JSON.stringify({idempotency_key:createHash('sha256').update(once.contract+':partial-refund').digest('hex').slice(0,40),payment_id:ob.payment_id,amount_money:{amount:300,currency:'EUR'},reason:'Synthetic Sandbox partial refund'}),signal:AbortSignal.timeout(10000)});
 const result=await response.json();assert.equal(response.ok,true,'Square Sandbox refund failed');assert.ok(result.refund?.id);
 await db.rpc('ingest_square_event',{p_merchant:ob.merchant_id,p_event:'refund-test:'+result.refund.id,p_type:'refund.updated',p_object:result.refund.id});
 console.log('ES: partial refund created in Square, status '+result.refund.status);console.log('Refund reconciliation:',await drainBilling(db));
}
