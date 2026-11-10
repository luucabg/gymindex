import test from 'node:test';
import assert from 'node:assert/strict';
import type Stripe from 'stripe';
import type {SupabaseClient} from '@supabase/supabase-js';
import type {Database} from '../src/lib/db/database.types.ts';
import {saasCheckout} from '../src/lib/payments/saas-checkout.ts';
import type {SaasTerms} from '../src/lib/payments/stripe.ts';

test('Private zero-price offer is customer-bound, permanent, frozen on retries and absent from ordinary checkout',async(t)=>{
 const keys=['STRIPE_PRICE_MONTH_BASE','STRIPE_PRICE_MONTH_EXTRA'];const old=keys.map(k=>process.env[k]);
 keys.forEach((k,i)=>process.env[k]=i?'price_extra':'price_base');
 t.after(()=>keys.forEach((k,i)=>{if(old[i]===undefined)delete process.env[k];else process.env[k]=old[i];}));
 const request={interval:'month',seats:1,checkout_version:3,promotion_code:'promo_private',installation:undefined as string|undefined};
 const op={id:'operation',request,external_id:null as string|null};let created=0;let parameters:Stripe.Checkout.SessionCreateParams|undefined;
 const promotion={livemode:false,customer:'cus_owner',promotion:{coupon:{percent_off:100,duration:'forever',applies_to:undefined as {products:string[]}|undefined}}};
 const session={id:'cs_private',customer:'cus_owner',livemode:false,amount_total:0,metadata:{gymindex_operation:op.id},status:'open',url:'https://checkout.stripe.com/c/pay/private'};
 const db={rpc:async()=>({data:op}),from:(table:string)=>{const q={select:()=>q,eq:()=>q,single:async()=>({data:table==='saas_accounts'?{stripe_customer_id:'cus_owner'}:{slug:'academy',locale:'es'}}),then:(resolve:(value:unknown)=>unknown)=>Promise.resolve({count:1}).then(resolve)};return q;}} as unknown as SupabaseClient<Database>;
 const system={rpc:async(name:string)=>{if(name==='complete_billing_operation')op.external_id=session.id;return{};}} as unknown as SupabaseClient<Database>;
 const stripe={promotionCodes:{retrieve:async()=>promotion},prices:{retrieve:async(id:string)=>({active:true,livemode:false,currency:'eur',unit_amount:id==='price_base'?4900:2900,recurring:{interval:'month',interval_count:1}})},checkout:{sessions:{create:async(p:Stripe.Checkout.SessionCreateParams)=>{created++;parameters=p;return session;},retrieve:async()=>session}}} as unknown as Stripe;
 const run=()=>saasCheckout(db,system,stripe,'org','month','https://example.com');
 assert.equal(await run(),session.url);assert.deepEqual(parameters?.discounts,[{promotion_code:'promo_private'}]);assert.equal(parameters?.payment_method_collection,'if_required');
 assert.equal(await run(),session.url);assert.equal(created,1);
 op.external_id=null;promotion.customer='cus_other';await assert.rejects(run(),/invalid_promotion/);assert.equal(created,1);promotion.customer='cus_owner';
 promotion.promotion.coupon.percent_off=99;await assert.rejects(run(),/invalid_promotion/);promotion.promotion.coupon.percent_off=100;
 promotion.promotion.coupon.duration='once';await assert.rejects(run(),/invalid_promotion/);promotion.promotion.coupon.duration='forever';
 promotion.promotion.coupon.applies_to={products:['prod_base']};await assert.rejects(run(),/invalid_promotion/);promotion.promotion.coupon.applies_to=undefined;
 promotion.livemode=true;await assert.rejects(run(),/invalid_promotion/);promotion.livemode=false;
 session.amount_total=1;await assert.rejects(run(),/invalid_promotion_total/);session.amount_total=0;
 // A previous version must keep exactly the original Stripe parameters.
 op.external_id=null;request.checkout_version=2;await run();assert.equal(parameters?.discounts,undefined);assert.equal(parameters?.payment_method_collection,undefined);
 assert.deepEqual(parameters?.metadata,{gymindex_operation:op.id});
 op.external_id=null;request.installation='local';await run();assert.deepEqual(parameters?.metadata,{gymindex_operation:op.id,gymindex_installation:'local'});assert.deepEqual(parameters?.subscription_data?.metadata,parameters?.metadata);
});

test('A Checkout retry after a lost response uses the frozen line items and idempotency key',async(t)=>{
 const keys=['STRIPE_PRICE_MONTH_BASE','STRIPE_PRICE_MONTH_EXTRA'],original=keys.map(k=>process.env[k]);
 keys.forEach((k,i)=>process.env[k]=i?'price_original_extra':'price_original');
 t.after(()=>keys.forEach((k,i)=>{if(original[i]===undefined)delete process.env[k];else process.env[k]=original[i];}));
 const op={id:'operation',request:{interval:'month',seats:2},saas_terms_required:true,saas_terms:null as SaasTerms|null,external_id:null as string|null};
 const calls:{params:Stripe.Checkout.SessionCreateParams;key:string|undefined}[]=[];
 const db={rpc:async()=>({data:{...op}}),from:(table:string)=>{const q={select:()=>q,eq:()=>q,single:async()=>({data:table==='saas_accounts'?{stripe_customer_id:'cus_owner'}:{slug:'academy',locale:'es'}}),then:(resolve:(value:unknown)=>unknown)=>Promise.resolve({count:2}).then(resolve)};return q;}} as unknown as SupabaseClient<Database>;
 const system={rpc:async(name:string,input:{p_terms?:SaasTerms})=>{
  if(name==='freeze_saas_terms'){op.saas_terms??=input.p_terms!;return{data:op.saas_terms};}
  if(name==='complete_billing_operation')op.external_id='cs_retry';
  return{};
 }} as unknown as SupabaseClient<Database>;
 const stripe={prices:{retrieve:async(id:string)=>({active:true,livemode:false,currency:'eur',unit_amount:id==='price_original'?4900:2900,recurring:{interval:'month',interval_count:1}})},checkout:{sessions:{create:async(params:Stripe.Checkout.SessionCreateParams,options:Stripe.RequestOptions)=>{
  assert.equal(op.saas_terms?.base,'price_original');
  calls.push({params,key:options.idempotencyKey});
  if(calls.length===1)throw new Error('lost_response');
  return {id:'cs_retry',customer:'cus_owner',livemode:false,metadata:{gymindex_operation:op.id},status:'open',url:'https://checkout.stripe.com/c/pay/retry'};
 }}}} as unknown as Stripe;
 const run=()=>saasCheckout(db,system,stripe,'org','month','https://example.com');
 await assert.rejects(run(),/lost_response/);
 process.env.STRIPE_PRICE_MONTH_BASE='price_later';process.env.STRIPE_PRICE_MONTH_EXTRA='price_later_extra';
 assert.equal(await run(),'https://checkout.stripe.com/c/pay/retry');
 assert.deepEqual(calls[0],calls[1]);
 assert.deepEqual(calls[1].params.line_items,[{price:'price_original',quantity:1},{price:'price_original_extra',quantity:1}]);
});
