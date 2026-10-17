// Real Sandbox objects, with explicitly identified local queue notifications.
import {createClient} from '@supabase/supabase-js';
import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {squareConnection} from '../src/lib/payments/square-connection.ts';
import {drainBilling} from '../src/lib/payments/worker.ts';
if(!process.argv.includes('--execute-sandbox')||process.env.NEXT_PUBLIC_SUPABASE_URL!=='http://127.0.0.1:54321')throw new Error('Explicit local Sandbox run required');
const f=JSON.parse(await readFile('.local/square-fixture.json','utf8'));
const db=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.SUPABASE_SECRET_KEY,{auth:{persistSession:false}});
for(const country of ['ES','IE']){
 const c=f.contracts.find(c=>c.country===country&&c.scenario==='dispute');
 const {data:b,error}=await db.from('square_contracts').select('*').eq('contract_id',c.contract).single();assert.equal(error,null);
 const api=await squareConnection(db,b.billing_entity_id,b.square_location_id),page=await api.disputes();
 const dispute=(page.disputes||[]).find(d=>d.disputed_payment?.payment_id===b.payment_id);
 if(!dispute){console.log(country+': no provider dispute yet; not verified');continue;}
 const r=await db.rpc('ingest_square_event',{p_merchant:b.merchant_id,p_event:'adjustment-check:'+dispute.id+':'+dispute.updated_at,p_type:'dispute.state.updated',p_object:dispute.id});assert.equal(r.error,null);
 console.log(country+': real Square dispute '+dispute.state+'; local notification queued');
}
const once=f.contracts.find(c=>c.country==='ES'&&c.scenario==='once-direct'),{data:b}=await db.from('square_contracts').select('*').eq('contract_id',once.contract).single();
const api=await squareConnection(db,b.billing_entity_id,b.square_location_id),payment=await api.payment(b.payment_id);
for(const id of payment.refund_ids||[]){const refund=await api.refund(id);console.log('ES: provider refund '+refund.status);if(refund.status==='COMPLETED')await db.rpc('ingest_square_event',{p_merchant:b.merchant_id,p_event:'adjustment-check:'+id+':completed',p_type:'refund.updated',p_object:id});}
console.log('Worker:',await drainBilling(db));
const {data:pay}=await db.from('payments').select('id').eq('account_id','square:sandbox:'+b.merchant_id).eq('provider_reference',b.payment_id).single();
const refunds=await db.from('refunds').select('amount').eq('payment_id',pay.id);assert.equal(refunds.error,null);assert.equal(refunds.data.reduce((n,r)=>n+r.amount,0),300);
console.log('Verified: EUR 3 partial refund imported once against EUR 12 payment');
for(const country of ['ES','IE']){
 const c=f.contracts.find(c=>c.country===country&&c.scenario==='dispute'),dues=await db.from('dues').select('id').eq('contract_id',c.contract);
 const pays=await db.from('payments').select('id').in('due_id',dues.data.map(d=>d.id)),disputes=await db.from('payment_disputes').select('amount,status').in('payment_id',pays.data.map(p=>p.id));
 console.log(country+': imported disputes',disputes.data);
}
