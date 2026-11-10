import {test} from 'node:test';
import assert from 'node:assert/strict';
import type Stripe from 'stripe';
import type {SupabaseClient} from '@supabase/supabase-js';
import type {Database} from '../src/lib/db/database.types.ts';
import {subscribedSaasTerms} from '../src/lib/payments/stripe.ts';
import {previewSaasChange,submitSaasChange,type SaasChange} from '../src/lib/payments/saas-change.ts';

test('SaaS expansion keeps the contracted prices, waits for payment and never repeats an applied or pending change',async()=>{
 const operation={request:{interval:'month',seats:1},saas_terms_required:true,saas_terms:{interval:'month',seats:1,currency:'eur',base:'price_base',additional:'price_extra',baseAmount:4900,additionalAmount:2900}};
 const query={select:()=>query,eq:()=>query,is:()=>query,single:async()=>({data:operation,error:null})};
 const db={from:()=>query} as unknown as SupabaseClient<Database>;
 const change={id:'change',organization_id:'org',actor_id:'owner',subscription_id:'sub_existing',customer_id:'cus_existing',interval:'month',from_seats:1,target_seats:2,status:'submitted',quote_amount:1400,provider_invoice_id:null,created_at:'2026-10-17T12:00:00Z',submitted_at:null,applied_at:null} as SaasChange;
 let target=false,pending=false,calls=0,preview=1400;
 const invoice=()=>({id:'in_expansion',customer:'cus_existing',parent:{subscription_details:{subscription:'sub_existing'}},livemode:false,currency:'eur',amount_due:1400,status:target?'paid':'open',hosted_invoice_url:'https://invoice.stripe.com/i/test'});
 const subscription=()=>({id:'sub_existing',livemode:false,customer:'cus_existing',metadata:{gymindex_operation:'operation'},status:'active',collection_method:'charge_automatically',cancel_at_period_end:false,cancel_at:null,schedule:null,latest_invoice:invoice(),pending_update:pending?{subscription_items:[{price:'price_extra',quantity:1}]}:null,items:{has_more:false,data:[{id:'si_base',quantity:1,price:{id:'price_base'}},...(target?[{id:'si_extra',quantity:1,price:{id:'price_extra'}}]:[])]}});
 const stripe={subscriptions:{retrieve:async()=>subscription(),update:async(id:string,params:Stripe.SubscriptionUpdateParams,opts:Stripe.RequestOptions)=>{
  calls++;assert.equal(id,'sub_existing');assert.equal(params.payment_behavior,'pending_if_incomplete');assert.equal(params.proration_behavior,'always_invoice');assert.equal(params.proration_date,1792238400);assert.equal(opts.idempotencyKey,'gymindex-saas-change-change');assert.deepEqual(params.items,[{price:'price_extra',quantity:1}]);pending=true;return subscription();
 }},invoices:{retrieve:async()=>({...invoice(),status:'void',customer:'cus_existing',parent:{subscription_details:{subscription:'sub_existing'}}}),createPreview:async(params:Stripe.InvoiceCreatePreviewParams)=>{assert.equal(params.subscription_details?.proration_date,1792238400);assert.equal(params.subscription_details?.proration_behavior,'always_invoice');return{...invoice(),amount_due:preview};}}} as unknown as Stripe;
 assert.deepEqual(await previewSaasChange(stripe,{...change,status:'quoted'},db),{amount:1400,recurring:7800});
 assert.deepEqual(await submitSaasChange(stripe,change,db),{invoice:'in_expansion',url:'https://invoice.stripe.com/i/test',paid:false});assert.equal(calls,1);
 await submitSaasChange(stripe,{...change,provider_invoice_id:'in_expansion'},db);assert.equal(calls,1);
 pending=false;target=true;assert.equal((await submitSaasChange(stripe,change,db)).paid,true);assert.equal(calls,1);
 target=false;preview=1500;await assert.rejects(submitSaasChange(stripe,change,db),/quote_changed/);assert.equal(calls,1);
 assert.equal((await submitSaasChange(stripe,{...change,provider_invoice_id:'in_expansion'},db)).expired,true);assert.equal(calls,1);
});

test('Existing monthly and annual terms ignore a later offer and required snapshots fail closed',()=>{
 const env={STRIPE_PRICE_MONTH_BASE:'price_original_month',STRIPE_PRICE_MONTH_EXTRA:'price_original_month_extra',STRIPE_PRICE_YEAR_BASE:'price_original_year',STRIPE_PRICE_YEAR_EXTRA:'price_original_year_extra',STRIPE_EXPERIMENT_109_PRICE_MONTH_BASE:'price_experiment_month'};
 const old={request:{seats:1}};
 assert.equal(subscribedSaasTerms(old,'month',env).base,'price_original_month');
 assert.equal(subscribedSaasTerms(old,'year',env).baseAmount,49000);
 assert.throws(()=>subscribedSaasTerms({...old,saas_terms_required:true},'month',env),/missing_saas_terms/);
 const frozen={...old,saas_terms:{...subscribedSaasTerms(old,'year',env),currency:'eur',interval:'year',seats:1}};
 assert.equal(subscribedSaasTerms(frozen,'year',{}).additional,'price_original_year_extra');
 assert.throws(()=>subscribedSaasTerms(frozen,'month',env),/invalid_saas_terms/);
});
