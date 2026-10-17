import test from 'node:test';
import assert from 'node:assert/strict';
import type {SupabaseClient} from '@supabase/supabase-js';
import type {Database} from '../src/lib/db/database.types.ts';
import type {SquareSandbox} from '../src/lib/payments/square-sandbox.ts';
import {reconcileSquareEvent} from '../src/lib/payments/square-reconcile.ts';

test('synthetic provider: only verified foreign customer references classify unmapped events',async()=>{
 for(const event of ['subscription.updated','invoice.payment_made','payment.updated']){
  let reference='12345678-1234-1234-1234-123456789abc',foreign=true,recorded=0;
  const query={select:()=>query,eq:()=>query,single:async()=>({data:{billing_entity_id:'entity',locations:[{id:'location'}]}}),maybeSingle:async()=>({data:null})};
  const db={from:()=>query,rpc:async(name:string,args:Record<string,unknown>)=>{
   assert.equal(name,'record_square_external_event');assert.equal(args.p_contract,reference);assert.equal(args.p_customer,'customer');recorded++;return{data:foreign};
  }} as unknown as SupabaseClient<Database>;
  const api={subscription:async()=>({customer_id:'customer',location_id:'location'}),invoice:async()=>({subscription_id:'subscription'}),payment:async()=>({customer_id:'customer',location_id:'location',order_id:'order'}),order:async()=>({location_id:'location'}),customer:async()=>({id:'customer',reference_id:reference})} as unknown as SquareSandbox;
  const job={provider:'square',environment:'sandbox',id:'event',attempts:1,event_type:event,object_id:'object'} as Database['public']['Tables']['provider_events']['Row'];
  assert.equal(await reconcileSquareEvent(db,async()=>api,job),true);assert.equal(recorded,1);
  foreign=false;await assert.rejects(reconcileSquareEvent(db,async()=>api,job),/square_unmapped_resource/);
  reference='missing-or-manually-entered';await assert.rejects(reconcileSquareEvent(db,async()=>api,job),/square_unmapped_resource/);assert.equal(recorded,2);
 }
});
