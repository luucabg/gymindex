import {readFile} from 'node:fs/promises';
import {createClient} from '@supabase/supabase-js';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {squareConnection} from '../src/lib/payments/square-connection.ts';
import {drainBilling} from '../src/lib/payments/worker.ts';
if(!process.argv.includes('--execute-sandbox')||process.env.APP_URL!=='http://127.0.0.1:3001'||process.env.NEXT_PUBLIC_SUPABASE_URL!=='http://127.0.0.1:54321')throw new Error('Explicit isolated Sandbox run required');
const f=JSON.parse(await readFile('.local/square-fixture.json','utf8'));
const db=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.SUPABASE_SECRET_KEY,{auth:{persistSession:false}});
for(const country of ['ES','IE']){
 const c=f.contracts.find(c=>c.country===country&&c.scenario==='decline');let cookie='';
 const call=async(action,data={})=>{const response=await fetch(process.env.APP_URL+'/api/payer',{method:'POST',headers:{Origin:process.env.APP_URL,'Content-Type':'application/json',Cookie:cookie},body:JSON.stringify({action,...data})});if(response.headers.getSetCookie().length)cookie=response.headers.getSetCookie().map(c=>c.split(';')[0]).join('; ');return{ok:response.ok,...await response.json()};};
 const {offer}=await call('open',{token:c.token});
 if(offer.can_pay){
  const prepare=()=>call('square_prepare',{accepted:true,recurring:false,terms:offer.terms_version});
  const first=await prepare();assert.ok(first.square);assert.equal(first.square.intent,'CHARGE');
  const declined=await call('square_charge',{operation:first.square.operation,source:'cnon:card-nonce-declined',terms:offer.terms_version});
  assert.equal(declined.error,'card_declined');
  const next=await prepare();assert.ok(next.square);assert.notEqual(next.square.operation,first.square.operation);
  const paid=await call('square_charge',{operation:next.square.operation,source:'cnon:card-nonce-ok',terms:offer.terms_version});assert.equal(paid.ok,true);
  const repeated=await call('square_charge',{operation:next.square.operation,source:'cnon:card-nonce-ok',terms:offer.terms_version});assert.equal(repeated.error,'confirmation_pending');
  console.log(country+': real decline recovered with a new card, repeated charge blocked');
 }
 const {data:b}=await db.from('square_contracts').select('*').eq('contract_id',c.contract).single();
 assert.equal(b.card_id,null);assert.equal(b.subscription_id,null);assert.ok(b.payment_id);
 // Age only a synthetic local metadata timestamp to exercise routine OAuth refresh.
 assert.match(b.billing_entity_id,/^[a-f0-9-]{36}$/);
 const before=await db.rpc('square_connection_context',{p_entity:b.billing_entity_id});
 execFileSync('docker',['exec','supabase_db_gymindex-local','psql','-U','postgres','-d','postgres','-c',`update public.square_connections set refreshed_at=now()-interval '7 days' where billing_entity_id='${b.billing_entity_id}'`],{stdio:'pipe'});
 const api=await squareConnection(db,b.billing_entity_id,b.square_location_id);await api.verifyMerchant();
 const after=await db.rpc('square_connection_context',{p_entity:b.billing_entity_id});assert.equal(after.data.revision,before.data.revision+1);
 console.log(country+': actual OAuth refresh verified with encrypted token revision');
}
console.log('Worker:',await drainBilling(db));
