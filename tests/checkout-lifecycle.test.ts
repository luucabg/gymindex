import {test} from 'node:test';
import assert from 'node:assert/strict';
import type Stripe from 'stripe';
import {checkoutDecision} from '../src/lib/payments/checkout-lifecycle.ts';

const session=(status:string,extra={})=>({id:'cs_test_fixture',status,livemode:false,metadata:{gymindex_operation:'operation'},url:'https://checkout.stripe.com/c/pay/test',...extra}) as unknown as Stripe.Checkout.Session;
test('Checkout replacement expires the old session, handles a lost response and refuses a payment race',async()=>{
 let calls=0,status='expired';
 const stripe={checkout:{sessions:{expire:async()=>{calls++;throw new Error('lost response');},retrieve:async()=>session(status)}}} as unknown as Stripe;
 assert.deepEqual(await checkoutDecision(stripe,session('open'),'operation',false),{expired:false,url:session('open').url});assert.equal(calls,0);
 assert.deepEqual(await checkoutDecision(stripe,session('open'),'operation',true),{expired:true});assert.equal(calls,1);
 status='complete';await assert.rejects(checkoutDecision(stripe,session('open'),'operation',true),/confirmation_pending/);
 await assert.rejects(checkoutDecision(stripe,session('complete'),'operation',true),/confirmation_pending/);
 await assert.rejects(checkoutDecision(stripe,session('open',{livemode:true}),'operation',true),/checkout_assignment_conflict/);
 await assert.rejects(checkoutDecision(stripe,session('open'),'someone-else',true),/checkout_assignment_conflict/);
});
