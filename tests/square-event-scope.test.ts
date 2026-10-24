import test from 'node:test';
import assert from 'node:assert/strict';
import type {SupabaseClient} from '@supabase/supabase-js';
import type {Database} from '../src/lib/db/database.types.ts';
import {reconcileSquareEvent} from '../src/lib/payments/square-reconcile.ts';
import {SquareSandbox} from '../src/lib/payments/square-sandbox.ts';

test('synthetic provider: only verified foreign customer references classify unmapped events',async()=>{
 for(const event of ['subscription.updated','invoice.payment_made','payment.updated']){
  let reference='12345678-1234-1234-1234-123456789abc',foreign=true,recorded=0;
  const query={select:()=>query,eq:()=>query,single:async()=>({data:{environment:'sandbox',billing_entity_id:'entity',locations:[{id:'location'}]}}),maybeSingle:async()=>({data:null})};
  const db={from:()=>query,rpc:async(name:string,args:Record<string,unknown>)=>{
   assert.equal(name,'record_square_external_event');assert.equal(args.p_contract,reference);assert.equal(args.p_customer,'customer');recorded++;return{data:foreign};
  }} as unknown as SupabaseClient<Database>;
  const api={environment:'sandbox',resourceReference:async()=>({customer_id:'customer',location_id:'location'}),invoice:async()=>({subscription_id:'subscription'}),payment:async()=>({customer_id:'customer',location_id:'location',order_id:'order'}),customer:async()=>({id:'customer',reference_id:reference})} as unknown as SquareSandbox;
  const job={provider:'square',environment:'sandbox',id:'event',attempts:1,event_type:event,object_id:'object'} as Database['public']['Tables']['provider_events']['Row'];
  assert.equal(await reconcileSquareEvent(db,async()=>api,job),true);assert.equal(recorded,1);
  foreign=false;await assert.rejects(reconcileSquareEvent(db,async()=>api,job),/square_unmapped_resource/);
  reference='missing-or-manually-entered';await assert.rejects(reconcileSquareEvent(db,async()=>api,job),/square_unmapped_resource/);assert.equal(recorded,2);
 }
});

test('synthetic provider: verified external contracts on another owned location do not poison reconciliation',async()=>{
 for(const event of ['subscription.updated','invoice.payment_made','payment.updated']){
  let foreign=true,locationMerchant='merchant',reference='12345678-1234-1234-1234-123456789abc',recorded=0,writes=0;
  const query={select:()=>query,eq:()=>query,single:async()=>({data:{environment:'sandbox',billing_entity_id:'entity',locations:[{id:'primary'}]}}),maybeSingle:async()=>({data:null})};
  const db={from:()=>query,rpc:async(name:string,args:Record<string,unknown>)=>{
   assert.equal(name,'record_square_external_event');assert.equal(args.p_contract,reference);assert.equal(args.p_customer,'customer');recorded++;return{data:foreign};
  }} as unknown as SupabaseClient<Database>;
  const transport:typeof fetch=async(input,init)=>{
   if(init?.method&&init.method!=='GET')writes++;
   const path=new URL(String(input)).pathname;
   if(path==='/v2/merchants/merchant')return Response.json({merchant:{id:'merchant',country:'ES',status:'ACTIVE'}});
   if(path==='/v2/locations/primary')return Response.json({location:{id:'primary',merchant_id:'merchant',currency:'EUR',status:'ACTIVE'}});
   if(path==='/v2/locations/other-location')return Response.json({location:{id:'other-location',merchant_id:locationMerchant,currency:'EUR',status:'ACTIVE'}});
   if(path==='/v2/invoices/object')return Response.json({invoice:{subscription_id:'subscription'}});
   if(path.startsWith('/v2/subscriptions/'))return Response.json({subscription:{id:path.split('/').at(-1),customer_id:'customer',location_id:'other-location'}});
   if(path.startsWith('/v2/orders/'))return Response.json({order:{id:path.split('/').at(-1),location_id:'other-location'}});
   if(path.startsWith('/v2/payments/'))return Response.json({payment:{id:path.split('/').at(-1),order_id:'order',location_id:'other-location',customer_id:'customer'}});
   if(path==='/v2/customers/customer')return Response.json({customer:{id:'customer',reference_id:reference}});
   throw Error('Unexpected provider path '+path);
  };
  const api=new SquareSandbox({environment:'sandbox',appEnv:'development',applicationId:'sandbox-test',merchantId:'merchant',locationId:'primary',token:'synthetic'},transport);
  const job={provider:'square',environment:'sandbox',id:'event',attempts:1,event_type:event,object_id:'object'} as Database['public']['Tables']['provider_events']['Row'];
  assert.equal(await reconcileSquareEvent(db,async()=>api,job),true);assert.equal(recorded,1);
  await assert.rejects(api.cancelAtPeriodEnd('subscription'),/square_subscription_scope/);
  await assert.rejects(api.replaceCard('subscription','ccof:test'),/square_subscription_scope/);assert.equal(writes,0);
  foreign=false;await assert.rejects(reconcileSquareEvent(db,async()=>api,job),/square_unmapped_resource/);assert.equal(recorded,2);
  foreign=true;locationMerchant='other-merchant';await assert.rejects(reconcileSquareEvent(db,async()=>api,job),/square_location_mismatch/);assert.equal(recorded,2);
  locationMerchant='merchant';reference='missing-reference';await assert.rejects(reconcileSquareEvent(db,async()=>api,job),/square_unmapped_resource/);assert.equal(recorded,2);
 }
});
