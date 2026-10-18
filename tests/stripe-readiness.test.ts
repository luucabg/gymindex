import test from 'node:test';
import assert from 'node:assert/strict';
import {stripeReadiness,checkStripeIdentityConfiguration} from '../scripts/check-stripe-readiness.mjs';

function fixture(live=false){
 const env={STRIPE_EXPECTED_ACCOUNT_ID:live?'acct_1URcU0L1q22tuLIq':'acct_1URcU7LTwBWJk28b',STRIPE_SECRET_KEY:live?'sk_live_synthetic':'sk_test_synthetic',STRIPE_WEBHOOK_SECRET:'whsec_synthetic',STRIPE_PORTAL_CONFIGURATION:'bpc_synthetic',STRIPE_PRICE_MONTH_BASE:'price_mb',STRIPE_PRICE_MONTH_EXTRA:'price_me',STRIPE_PRICE_YEAR_BASE:'price_yb',STRIPE_PRICE_YEAR_EXTRA:'price_ye'};
 const account={id:env.STRIPE_EXPECTED_ACCOUNT_ID,country:'ES',details_submitted:true,charges_enabled:true,payouts_enabled:true,requirements:{},settings:{branding:{icon:'file_icon'}},business_profile:{url:'https://gymindex.app',name:'gymindex',support_email:'support@example.test'}};
 const price={livemode:live,active:true,currency:'eur',unit_amount:4900,billing_scheme:'per_unit',recurring:{interval:'month',interval_count:1,usage_type:'licensed'},metadata:{application:'gymindex'},tax_behavior:'exclusive'};
 const portal={livemode:live,active:true,metadata:{application:'gymindex'},features:{invoice_history:{enabled:true},payment_method_update:{enabled:true},subscription_cancel:{enabled:true,mode:'at_period_end'},subscription_update:{enabled:false}},business_profile:{privacy_policy_url:'https://gymindex.app/privacy',terms_of_service_url:'https://gymindex.app/terms'}};
 const hooks=[{url:`https://${live?'':'staging.'}gymindex.app/api/stripe/webhook`,livemode:live,status:'enabled',api_version:'2026-09-30.endive',enabled_events:['*']}];
 let reads=0;
 // Deliberately no mutation methods: an accidental write fails this test.
 const stripe={accounts:{retrieve:async()=>account},prices:{retrieve:async(id:string)=>{reads++;return{...price,unit_amount:({price_mb:4900,price_me:2900,price_yb:49000,price_ye:29000} as Record<string,number>)[id],recurring:{...price.recurring,interval:id.startsWith('price_y')?'year':'month'}};}},billingPortal:{configurations:{retrieve:async()=>{reads++;return portal;}}},webhookEndpoints:{list:()=>{reads++;return{autoPagingToArray:async()=>hooks};}}};
 return{env,account,price,portal,hooks,stripe,reads:()=>reads};
}

test('Stripe audit is read-only and never treats provider configuration as a live payment test',async()=>{
 for(const mode of ['sandbox','live']){
  const f=fixture(mode==='live'),report=await stripeReadiness(f.stripe,f.env,mode);
  assert.equal(report.configurationPassed,true);assert.equal(report.scope,'stripe_configuration_only');assert.equal(f.reads(),6);
  assert.ok(report.notVerified.includes('live_payment_and_bank_payout'));
  assert.ok(report.notVerified.includes('application_live_runtime_and_database'));
  const output=JSON.stringify(report);assert.ok(!output.includes(f.env.STRIPE_SECRET_KEY));assert.ok(!output.includes(f.account.business_profile.support_email));
 }
});

test('Wrong key, account, or mode is rejected before inspecting other resources',async()=>{
 const f=fixture();
 for(const patch of [{STRIPE_EXPECTED_ACCOUNT_ID:'acct_other'},{STRIPE_SECRET_KEY:'sk_live_synthetic'},{STRIPE_SECRET_KEY:''}])assert.throws(()=>checkStripeIdentityConfiguration({...f.env,...patch},'sandbox'));
 assert.throws(()=>checkStripeIdentityConfiguration(f.env,'other'));
 f.account.id='acct_wrong';await assert.rejects(stripeReadiness(f.stripe,f.env,'sandbox'),/stripe_account_mismatch/);assert.equal(f.reads(),0);
});

test('Audit blocks incorrect prices, portal cancellation and missing or duplicate webhooks',async()=>{
 for(const mutate of [
  (f:ReturnType<typeof fixture>)=>{f.price.livemode=true;},
  (f:ReturnType<typeof fixture>)=>{f.price.metadata.application='other';},
  (f:ReturnType<typeof fixture>)=>{f.price.recurring.usage_type='metered';},
  (f:ReturnType<typeof fixture>)=>{f.price.billing_scheme='tiered';},
  (f:ReturnType<typeof fixture>)=>{f.portal.features.subscription_cancel.mode='immediately';},
  (f:ReturnType<typeof fixture>)=>{f.portal.features.subscription_update.enabled=true;},
  (f:ReturnType<typeof fixture>)=>{f.hooks[0].url='https://gymindex.app/api/stripe/webhook';},
  (f:ReturnType<typeof fixture>)=>{f.hooks.push({...f.hooks[0]});},
  (f:ReturnType<typeof fixture>)=>{f.hooks[0].enabled_events=['invoice.paid'];},
  (f:ReturnType<typeof fixture>)=>{f.hooks[0].api_version='wrong';},
  (f:ReturnType<typeof fixture>)=>{f.env.STRIPE_WEBHOOK_SECRET='';},
 ]){const f=fixture();mutate(f);assert.equal((await stripeReadiness(f.stripe,f.env,'sandbox')).configurationPassed,false);}
});

test('Live configuration requires business verification and payouts',async()=>{
 for(const mutate of [
  (f:ReturnType<typeof fixture>)=>{f.account.charges_enabled=false;},
  (f:ReturnType<typeof fixture>)=>{f.account.payouts_enabled=false;},
  (f:ReturnType<typeof fixture>)=>{f.account.details_submitted=false;},
  (f:ReturnType<typeof fixture>)=>{f.account.requirements={currently_due:['synthetic_requirement']};},
  (f:ReturnType<typeof fixture>)=>{f.portal.business_profile.terms_of_service_url='';},
 ]){const f=fixture(true);mutate(f);assert.equal((await stripeReadiness(f.stripe,f.env,'live')).configurationPassed,false);}
});

test('Own-account API can omit requirements; report unavailable rather than claiming verification',async()=>{
 const f=fixture(true);f.account.requirements=undefined as unknown as typeof f.account.requirements;f.account.business_profile.url='gymindex.app';
 const report=await stripeReadiness(f.stripe,f.env,'live');assert.equal(report.configurationPassed,false);
 assert.equal(report.checks.find(c=>c.id==='verification_current')?.status,'unavailable');assert.equal(report.checks.find(c=>c.id==='public_business_profile')?.status,'passed');
});
