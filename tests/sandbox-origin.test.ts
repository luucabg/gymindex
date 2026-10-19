import test from 'node:test';
import assert from 'node:assert/strict';
import type Stripe from 'stripe';
import {randomUUID} from 'node:crypto';
import {foreignSandboxOrigin} from '../src/lib/payments/sandbox-origin.ts';
import {paymentStaging} from '../src/lib/payments/staging-policy.mjs';
const env={NODE_ENV:'test' as const,APP_ENV:'staging',VERCEL:'1',VERCEL_ENV:'production',VERCEL_PROJECT_ID:paymentStaging.project,APP_URL:paymentStaging.origin,NEXT_PUBLIC_SUPABASE_URL:paymentStaging.database,STRIPE_EXPECTED_ACCOUNT_ID:paymentStaging.stripeAccount};
test('only a known foreign Sandbox installation is classified; live, missing and unknown origins remain reconciled',()=>{
 const operation=randomUUID(),metadata={gymindex_operation:operation,gymindex_installation:'local'};
 for(const type of ['customer.subscription.updated','invoice.paid','checkout.session.completed']){
  const event={type,livemode:false,data:{object:type.startsWith('invoice.')?{parent:{subscription_details:{metadata}}}:{metadata}}} as unknown as Stripe.Event;
  assert.deepEqual(foreignSandboxOrigin(event,env),{installation:'local',operation});
  assert.equal(foreignSandboxOrigin({...event,livemode:true},env),null);
  assert.equal(foreignSandboxOrigin({...event,account:'acct_other'},env),null);
  assert.equal(foreignSandboxOrigin(event,{...env,APP_ENV:'production'}),null);
  assert.equal(foreignSandboxOrigin(event,{NODE_ENV:'test',APP_ENV:'development',STRIPE_EXPECTED_ACCOUNT_ID:paymentStaging.stripeAccount}),null);
 }
 for(const origin of [undefined,'unknown','qvwxeownfajlfqtkrdtr'])assert.equal(foreignSandboxOrigin({livemode:false,type:'customer.subscription.updated',data:{object:{metadata:{gymindex_operation:operation,gymindex_installation:origin}}}} as unknown as Stripe.Event,env),null);
 assert.equal(foreignSandboxOrigin({livemode:false,type:'invoice.paid',data:{object:{metadata}}} as unknown as Stripe.Event,env),null);
});
