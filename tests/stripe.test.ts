import {test} from 'node:test';
import assert from 'node:assert/strict';
import Stripe from 'stripe';
import {stripeConfigured,verifyStripeEvent} from '../src/lib/payments/stripe.ts';
import {subscriptionStatus} from '../src/lib/payments/reconcile.ts';
test('Stripe signature, live-mode rejection and server-only subscription status',()=>{
 const secret='whsec_synthetic_unit_test_only',body=JSON.stringify({id:'evt_synthetic',livemode:false,type:'invoice.paid',data:{object:{id:'in_synthetic'}}});
 const signature=Stripe.webhooks.generateTestHeaderString({payload:body,secret});
 assert.equal(verifyStripeEvent(Buffer.from(body),signature,secret).id,'evt_synthetic');
 assert.throws(()=>verifyStripeEvent(Buffer.from(body+' '),signature,secret));
 const live=body.replace('false','true');assert.throws(()=>verifyStripeEvent(Buffer.from(live),Stripe.webhooks.generateTestHeaderString({payload:live,secret}),secret),/event_environment_mismatch/);
 assert.equal(stripeConfigured({NODE_ENV:'test',APP_ENV:'production',PAYMENTS_PROVIDER:'stripe_sandbox'}),false);
 assert.equal(subscriptionStatus('active',false),'past_due');assert.equal(subscriptionStatus('canceled',true),'cancelled');assert.equal(subscriptionStatus('active',true),'active');
});
