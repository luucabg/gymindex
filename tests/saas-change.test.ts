import {test} from 'node:test';
import assert from 'node:assert/strict';
import type Stripe from 'stripe';
import {previewSaasChange,submitSaasChange,type SaasChange} from '../src/lib/payments/saas-change.ts';

test('SaaS expansion previews the same proration, waits for payment and never repeats an applied or pending change',async()=>{
 process.env.STRIPE_PRICE_MONTH_BASE='price_base';process.env.STRIPE_PRICE_MONTH_EXTRA='price_extra';
 const change={id:'change',organization_id:'org',actor_id:'owner',subscription_id:'sub_existing',customer_id:'cus_existing',interval:'month',from_seats:1,target_seats:2,status:'submitted',quote_amount:1400,provider_invoice_id:null,created_at:'2026-10-17T12:00:00Z',submitted_at:null,applied_at:null} as SaasChange;
 let target=false,pending=false,calls=0,preview=1400;
 const invoice=()=>({id:'in_expansion',customer:'cus_existing',parent:{subscription_details:{subscription:'sub_existing'}},livemode:false,currency:'eur',amount_due:1400,status:target?'paid':'open',hosted_invoice_url:'https://invoice.stripe.com/i/test'});
 const subscription=()=>({id:'sub_existing',livemode:false,customer:'cus_existing',status:'active',collection_method:'charge_automatically',cancel_at_period_end:false,cancel_at:null,schedule:null,latest_invoice:invoice(),pending_update:pending?{subscription_items:[{price:'price_extra',quantity:1}]}:null,items:{has_more:false,data:[{id:'si_base',quantity:1,price:{id:'price_base'}},...(target?[{id:'si_extra',quantity:1,price:{id:'price_extra'}}]:[])]}});
 const stripe={prices:{retrieve:async(id:string)=>({id,livemode:false,active:true,currency:'eur',unit_amount:id==='price_base'?4900:2900,recurring:{interval:'month',interval_count:1}})},subscriptions:{retrieve:async()=>subscription(),update:async(id:string,params:Stripe.SubscriptionUpdateParams,opts:Stripe.RequestOptions)=>{
  calls++;assert.equal(id,'sub_existing');assert.equal(params.payment_behavior,'pending_if_incomplete');assert.equal(params.proration_behavior,'always_invoice');assert.equal(params.proration_date,1792238400);assert.equal(opts.idempotencyKey,'gymindex-saas-change-change');assert.deepEqual(params.items,[{price:'price_extra',quantity:1}]);pending=true;return subscription();
 }},invoices:{retrieve:async()=>({...invoice(),status:'void',customer:'cus_existing',parent:{subscription_details:{subscription:'sub_existing'}}}),createPreview:async(params:Stripe.InvoiceCreatePreviewParams)=>{assert.equal(params.subscription_details?.proration_date,1792238400);assert.equal(params.subscription_details?.proration_behavior,'always_invoice');return{...invoice(),amount_due:preview};}}} as unknown as Stripe;
 assert.equal(await previewSaasChange(stripe,change),1400);
 assert.deepEqual(await submitSaasChange(stripe,change),{invoice:'in_expansion',url:'https://invoice.stripe.com/i/test',paid:false});assert.equal(calls,1);
 await submitSaasChange(stripe,{...change,provider_invoice_id:'in_expansion'});assert.equal(calls,1);
 pending=false;target=true;assert.equal((await submitSaasChange(stripe,change)).paid,true);assert.equal(calls,1);
 target=false;preview=1500;await assert.rejects(submitSaasChange(stripe,change),/quote_changed/);assert.equal(calls,1);
 assert.equal((await submitSaasChange(stripe,{...change,provider_invoice_id:'in_expansion'})).expired,true);assert.equal(calls,1);
});
