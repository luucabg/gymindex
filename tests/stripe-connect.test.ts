import {test} from 'node:test';
import assert from 'node:assert/strict';
import Stripe from 'stripe';
import {liveSaas} from '../src/lib/payments/live-policy.mjs';
import {paymentStaging} from '../src/lib/payments/staging-policy.mjs';
import {connectEnvironment,connectRelease,connectCandidate,connectReady,verifyConnectedEvent} from '../src/lib/payments/connect-policy.ts';
import {directSession,validateAccount,checkPayment,verifiedSession} from '../src/lib/payments/stripe-connect.ts';
import {reconcileEvent,tuitionInvoiceLine} from '../src/lib/payments/reconcile.ts';
const env={NODE_ENV:'test',APP_ENV:'staging',VERCEL:'1',VERCEL_ENV:'production',VERCEL_PROJECT_ID:paymentStaging.project,APP_URL:paymentStaging.origin,NEXT_PUBLIC_SUPABASE_URL:paymentStaging.database,
 SAAS_PAYMENTS_PROVIDER:'stripe_sandbox',STRIPE_EXPECTED_ACCOUNT_ID:paymentStaging.stripeAccount,STRIPE_SECRET_KEY:'sk_test_example',STRIPE_WEBHOOK_SECRET:'whsec_platform',STRIPE_CONNECT_WEBHOOK_SECRET:'whsec_connected'} as NodeJS.ProcessEnv;

test('Connect requires a distinct event signature, the intended installation, release and a separate real tuition switch',()=>{
 assert.equal(connectReady(env),true);
 assert.equal(connectReady({...env,STRIPE_CONNECT_WEBHOOK_SECRET:env.STRIPE_WEBHOOK_SECRET}),false);
 assert.equal(connectReady({...env,VERCEL_PROJECT_ID:liveSaas.project}),false);
 const real:NodeJS.ProcessEnv={...env,APP_ENV:'production',VERCEL_PROJECT_ID:liveSaas.project,APP_URL:liveSaas.origin,NEXT_PUBLIC_SUPABASE_URL:liveSaas.database,SAAS_PAYMENTS_PROVIDER:'stripe_live',STRIPE_EXPECTED_ACCOUNT_ID:liveSaas.account,STRIPE_SECRET_KEY:'sk_live_example',TUITION_PAYMENTS_PROVIDER:'stripe_connect_live'};
 assert.equal(connectCandidate(real),true);assert.equal(connectRelease.enabled,false);
 assert.equal(connectEnvironment(real),null);
 assert.equal(connectCandidate({...real,TUITION_PAYMENTS_PROVIDER:'disabled'}),false);
 assert.equal(connectCandidate({...real,STRIPE_WEBHOOK_SECRET:real.STRIPE_CONNECT_WEBHOOK_SECRET}),false);
 assert.equal(connectCandidate({...real,APP_URL:paymentStaging.origin}),false);
});

test('connected events reject platform, mismatched account updates, wrong mode and wrong key',()=>{
 const verify=(account:string|undefined,object:string,live=false,key='whsec_connected')=>{
  const payload=JSON.stringify({id:'evt_fixture',type:'account.updated',account,livemode:live,data:{object:{id:object}}});
  const signature=Stripe.webhooks.generateTestHeaderString({payload,secret:key});
  return verifyConnectedEvent(Buffer.from(payload),signature,env);
 };
 assert.equal(verify('acct_Seller','acct_Seller').account,'acct_Seller');
 assert.throws(()=>verify(undefined,'acct_Seller'));assert.throws(()=>verify(paymentStaging.stripeAccount,paymentStaging.stripeAccount));
 assert.throws(()=>verify('acct_Seller','acct_other'));assert.throws(()=>verify('acct_Seller','acct_Seller',true));
 assert.throws(()=>verify('acct_Seller','acct_Seller',false,'whsec_platform'));
});

const order={operation_id:'order-1',contract_id:'contract-1',account_id:'acct_Seller',customer_id:'cus_1',payer_name:'Test',payer_email:'payer@example.test',amount:6500,interval:'month',plan:'BJJ',external_id:null,enrolment_fee:1200};
test('Checkout sends recurring tuition and the initial fee to the recipient, uses payment mode for single charges and never asks for a commission',()=>{
 const request=directSession(order,'cus_1','https://staging.gymindex.app/es/pay',false);
 assert.equal(request.mode,'subscription');assert.equal(request.line_items?.length,2);
 assert.equal(request.line_items?.[0].price_data?.recurring?.interval,'month');assert.equal(request.line_items?.[1].price_data?.unit_amount,1200);
 assert.equal(request.subscription_data?.application_fee_percent,undefined);
 assert.equal(request.subscription_data?.metadata?.gymindex_operation,order.operation_id);
 for(const interval of ['once','enrolment']){
  const one=directSession({...order,interval,enrolment_fee:0},'cus_1','https://staging.gymindex.app/es/pay',false);
  assert.equal(one.mode,'payment');assert.equal(one.line_items?.[0].price_data?.recurring,undefined);assert.equal(one.subscription_data,undefined);
  assert.equal(one.payment_intent_data?.metadata?.gymindex_operation,order.operation_id);
 }
 assert.throws(()=>directSession({...order,payer_email:'person@example.org'},'cus_1','https://staging.gymindex.app/es/pay',false));
 assert.throws(()=>directSession(order,'cus_1','https://gymindex.app/es/pay',true));
 assert.throws(()=>directSession({...order,amount:0},'cus_1','https://staging.gymindex.app/es/pay',false));
});
test('Connect validates account ownership, card capability, transfers, checkout and observed amount before recording money',()=>{
 const account={id:'acct_Seller',country:'ES',charges_enabled:true,payouts_enabled:true,details_submitted:true,capabilities:{card_payments:'active'},controller:{stripe_dashboard:{type:'full'},fees:{payer:'account'},losses:{payments:'stripe'}}} as Stripe.Account;
 assert.equal(validateAccount(account,'acct_Platform','ES'),true);assert.throws(()=>validateAccount(account,account.id,'ES'));assert.throws(()=>validateAccount(account,'acct_Platform','IE'));
 assert.equal(validateAccount({...account,payouts_enabled:false},'acct_Platform','ES'),false);
 const session={id:'cs_test_example',customer:'cus_1',mode:'payment',metadata:{gymindex_operation:'order-1'},currency:'eur',amount_total:6500,livemode:false} as unknown as Stripe.Checkout.Session;
 verifiedSession(session,{...order,interval:'once',enrolment_fee:0},false);
 assert.throws(()=>verifiedSession(session,order,false));assert.throws(()=>verifiedSession({...session,livemode:true},order,false));
 const intent={id:'pi_test',livemode:false,status:'succeeded',customer:'cus_1',amount:6500,amount_received:6500,currency:'eur',metadata:{gymindex_operation:'order-1'}} as unknown as Stripe.PaymentIntent;
 checkPayment(intent,session,false);
 for(const invalid of [{status:'processing'},{customer:'cus_other'},{amount_received:5900},{livemode:true},{currency:'usd'},{metadata:{}}])assert.throws(()=>checkPayment({...intent,...invalid} as Stripe.PaymentIntent,session,false));
});

test('the first invoice can include exactly one agreed fee, while renewals and prorations cannot add it',()=>{
 const line={parent:{subscription_item_details:{proration:false}},amount:6500};
 const fee={parent:{invoice_item_details:{proration:false}},amount:1200};
 const initial={billing_reason:'subscription_create',amount_due:7700,lines:{data:[fee,line],has_more:false}} as unknown as Stripe.Invoice;
 assert.equal(tuitionInvoiceLine(initial,6500,1200),line);
 assert.throws(()=>tuitionInvoiceLine({...initial,billing_reason:'subscription_cycle'},6500,1200));
 assert.throws(()=>tuitionInvoiceLine(initial,6500,1300));
 assert.throws(()=>tuitionInvoiceLine(initial,6500,0));
 line.parent.subscription_item_details.proration=true;
 assert.throws(()=>tuitionInvoiceLine(initial,6500,1200));
 line.parent.subscription_item_details.proration=false;
 const next={billing_reason:'subscription_cycle',amount_due:6500,lines:{data:[line],has_more:false}} as unknown as Stripe.Invoice;
 assert.equal(tuitionInvoiceLine(next,6500,1200),line);
});

test('a checkout notification retrieves the actual direct payment and checks refunds before acknowledging the job',async()=>{
 const original=process.env;
 try{
  process.env={...original,...env};
  const calls:string[]=[];
  const job={id:'event',environment:'sandbox',account_id:'acct_Seller',event_type:'checkout.session.completed',object_id:'cs_test_first',attempts:1};
  const tables:Record<string,object>={
   payment_connections:{account_id:'acct_Seller'},
   provider_events:{status:'processing',attempts:1,locked_at:new Date().toISOString()},
   billing_operations:{request:{account_id:'acct_Seller'},kind:'tuition_checkout',target_id:'contract',external_id:'cs_test_first'},
   payer_checkout_attempts:{id:'operation'},student_contracts:{account_id:'acct_Seller',amount:6200,billing_kind:'once',enrolment_fee:0,stripe_customer_id:'cus_payer'}
  };
  const db={
   from:(table:string)=>({select:()=>({eq(){return this;},single:()=>({data:tables[table]}),maybeSingle:()=>({data:tables[table]})})}),
   rpc:(name:string,params:Record<string,unknown>)=>{assert.equal(params.p_account,'acct_Seller');calls.push(name);return{error:null};}
  };
  const metadata={gymindex_operation:'operation'};
  const session={id:'cs_test_first',status:'complete',payment_status:'paid',mode:'payment',customer:'cus_payer',amount_total:6200,payment_intent:'pi_first',currency:'eur',metadata,livemode:false};
  const intent={status:'succeeded',customer:'cus_payer',amount:6200,amount_received:6200,created:1798100000,currency:'eur',metadata,livemode:false};
  const scope=(opts:{stripeAccount:string})=>assert.equal(opts.stripeAccount,'acct_Seller');
  const stripe={
   checkout:{sessions:{retrieve:async(id:string,_:object,opts:{stripeAccount:string})=>{scope(opts);assert.equal(id,session.id);return session;}}},
   paymentIntents:{retrieve:async(id:string,_:object,opts:{stripeAccount:string})=>{scope(opts);assert.equal(id,'pi_first');return intent;}},
   refunds:{list:async(_:object,opts:{stripeAccount:string})=>{scope(opts);return{data:[{id:'re_demo',status:'succeeded',payment_intent:'pi_first',amount:500,currency:'eur'}],has_more:false};}},
   disputes:{list:async(_:object,opts:{stripeAccount:string})=>{scope(opts);return{data:[],has_more:false};}}
  };
  const run=()=>reconcileEvent(db as unknown as Parameters<typeof reconcileEvent>[0],stripe as unknown as Stripe,paymentStaging.stripeAccount,job as Parameters<typeof reconcileEvent>[3]);
  intent.amount_received=4000;
  await assert.rejects(run(),/unconfirmed_payment/);assert.deepEqual(calls,[]);
  intent.amount_received=6200;
  assert.equal(await run(),true);assert.deepEqual(calls,['apply_connect_payment','apply_stripe_refund']);
 }finally{process.env=original;}
});
