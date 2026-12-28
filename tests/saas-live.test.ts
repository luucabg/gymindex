import test from 'node:test';
import assert from 'node:assert/strict';
import Stripe from 'stripe';
import {liveSaas,liveStripeReady} from '../src/lib/payments/live-policy.mjs';
import {stripeConfigured,saasStripeConfigured,saasCheckoutEnabled,verifyStripeEvent} from '../src/lib/payments/stripe.ts';
import {deploymentErrors} from '../scripts/check-deployment.mjs';
import {billingTemplate} from '../src/lib/mail/template.ts';
import {businessContact,businessDetails} from '../src/lib/business.mjs';
const env={NODE_ENV:'test' as const,BUSINESS_DETAILS_CONFIRMED:'true',BUSINESS_LEGAL_NAME:'Synthetic merchant',BUSINESS_TAX_ID:'synthetic',BUSINESS_ADDRESS:'Synthetic address',SUPPORT_EMAIL:'support@example.test',APP_ENV:'production',VERCEL:'1',VERCEL_ENV:'production',VERCEL_PROJECT_ID:liveSaas.project,APP_URL:liveSaas.origin,NEXT_PUBLIC_SUPABASE_URL:liveSaas.database,STRIPE_EXPECTED_ACCOUNT_ID:liveSaas.account,SAAS_PAYMENTS_PROVIDER:'stripe_live',STRIPE_SECRET_KEY:'rk_live_synthetic',STRIPE_WEBHOOK_SECRET:'whsec_synthetic',PAYMENTS_PROVIDER:'disabled',TUITION_PAYMENTS_PROVIDER:'disabled',FACIAL_RECOGNITION_ENABLED:'false',NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:'synthetic',OBJECT_STORAGE_PROVIDER:'disabled',SUPABASE_SECRET_KEY:'synthetic',CRON_SECRET:'synthetic'.repeat(8)};
test('Live SaaS requires every identity and never enables tuition; checkout can close while reconciliation remains enabled',()=>{
 assert.equal(liveStripeReady(env),true);assert.equal(stripeConfigured(env),false);assert.equal(saasStripeConfigured(env),true);
 assert.equal(saasCheckoutEnabled(env),false);assert.equal(saasCheckoutEnabled({...env,SAAS_CHECKOUT_ENABLED:'true'}),true);
 assert.equal(saasCheckoutEnabled({...env,SAAS_CHECKOUT_ENABLED:'true',BUSINESS_DETAILS_CONFIRMED:'false'}),false);
 assert.deepEqual(deploymentErrors(env),[]);
 for(const key of ['APP_ENV','VERCEL','VERCEL_ENV','VERCEL_PROJECT_ID','APP_URL','NEXT_PUBLIC_SUPABASE_URL','STRIPE_EXPECTED_ACCOUNT_ID','SAAS_PAYMENTS_PROVIDER','STRIPE_SECRET_KEY','STRIPE_WEBHOOK_SECRET']){
  assert.equal(liveStripeReady({...env,[key]:'wrong'}),false,key);
 }
 for(const patch of [{TUITION_PAYMENTS_PROVIDER:'stripe_live'},{TUITION_PAYMENTS_PROVIDER:'square_sandbox'},{SQUARE_APPLICATION_SECRET:'synthetic'},{PAYMENTS_PROVIDER:'stripe_live'}])assert.ok(deploymentErrors({...env,...patch}).length);
});
test('Signed Stripe events must match the expected mode, even when their signature is valid',()=>{
 for(const live of [true,false]){
  const raw=JSON.stringify({id:'evt_synthetic',livemode:live,type:'invoice.paid',data:{object:{id:'in_synthetic'}}});
  const signature=Stripe.webhooks.generateTestHeaderString({payload:raw,secret:'whsec_synthetic'});
  assert.equal(verifyStripeEvent(Buffer.from(raw),signature,'whsec_synthetic',live).livemode,live);
  assert.throws(()=>verifyStripeEvent(Buffer.from(raw),signature,'whsec_synthetic',!live),/environment_mismatch/);
 }
});
test('Contact-only pages have no tax identifier or address and checkout requires approved details',()=>{
 assert.deepEqual(businessContact(env),{name:'Synthetic merchant',email:'support@example.test'});
 assert.equal(businessDetails(env)?.address,'Synthetic address');
 const incomplete={...env,BUSINESS_DETAILS_CONFIRMED:'false',SAAS_CHECKOUT_ENABLED:'true'};
 assert.equal(businessContact(incomplete),null);
 assert.equal(businessDetails(incomplete),null);
 assert.equal(saasCheckoutEnabled(incomplete),false);
 assert.equal(saasStripeConfigured(incomplete),true);
 assert.ok(deploymentErrors(incomplete).some(error=>error.includes('Public merchant details')));
});
test('SaaS lifecycle emails include branding and a private settings link in all languages, without passwords',()=>{
 for(const locale of ['es','en','pt'])for(const state of ['trialing','active','past_due','cancelled'])for(const cancel of [false,true]){
  const mail=billingTemplate('saas_notice',{locale,state,cancel,academy:'<Synthetic academy>',slug:'0123456789abcdef',period_end:'2026-11-01T10:00:00Z'},'https://gymindex.app');
  assert.match(mail.html,/email-signature.png/);assert.ok(!mail.html.includes('<Synthetic academy>'));assert.ok(mail.text.includes(`/${locale}/app/o/0123456789abcdef/settings`));
 }
});

test('Grace emails state the deadline and recovery without extending retries or implying deletion',()=>{
 for(const locale of ['es','en','pt'])for(const stage of ['started','ending','expired']){
  const mail=billingTemplate('saas_notice',{locale,state:'past_due',grace_stage:stage,grace_ends_at:'2026-11-03T10:30:00Z',timezone:'Europe/Madrid',academy:'Academia ficticia',slug:'0123456789abcdef'},'https://gymindex.app');
  assert.match(mail.text,/2026/);assert.match(mail.text,/11:30/);assert.match(mail.html,/email-signature.png/);
  assert.match(mail.text,/\/settings/);assert.doesNotMatch(mail.text,/eliminaremos|delete|eliminaremos/);
 }
});
