import Stripe from 'stripe';
import {stagingStripeReady} from './staging-policy.mjs';

export function stripeConfigured(env:NodeJS.ProcessEnv=process.env){
 return stagingStripeReady(env)||env.APP_ENV==='development'&&!env.VERCEL&&(env.SAAS_PAYMENTS_PROVIDER||env.PAYMENTS_PROVIDER)==='stripe_sandbox'&&/^sk_test_/.test(env.STRIPE_SECRET_KEY||'')&&/^acct_[A-Za-z0-9]+$/.test(env.STRIPE_EXPECTED_ACCOUNT_ID||'');
}
export async function sandboxStripe(env:NodeJS.ProcessEnv=process.env,requests={maxNetworkRetries:2,timeout:20000}){
 if(!stripeConfigured(env))throw new Error('stripe_not_configured');
 const stripe=new Stripe(env.STRIPE_SECRET_KEY!,{apiVersion:'2026-09-30.endive',...requests});
 const account=await stripe.accounts.retrieve(null);
 if(account.id!==env.STRIPE_EXPECTED_ACCOUNT_ID)throw new Error('stripe_account_mismatch');
 return{stripe,platform:account.id};
}
export const handledEvents=new Set(['account.updated','customer.subscription.created','customer.subscription.updated','customer.subscription.deleted','invoice.paid','invoice.payment_failed','invoice.finalized','refund.created','refund.updated','charge.dispute.created','charge.dispute.updated','charge.dispute.closed','checkout.session.completed','checkout.session.expired']);
export function verifyStripeEvent(raw:Buffer,signature:string,secret:string){
 if(!secret.startsWith('whsec_'))throw new Error('webhook_not_configured');
 const event=Stripe.webhooks.constructEvent(raw,signature,secret);
 if(event.livemode)throw new Error('live_event_rejected');
 if(!event.id||!('id' in event.data.object)||typeof event.data.object.id!=='string')throw new Error('invalid_event');
 return event;
}
export async function saasPrices(stripe:Stripe,interval:'month'|'year',env:NodeJS.ProcessEnv=process.env){
 const base=env[interval==='month'?'STRIPE_PRICE_MONTH_BASE':'STRIPE_PRICE_YEAR_BASE'];
 const additional=env[interval==='month'?'STRIPE_PRICE_MONTH_EXTRA':'STRIPE_PRICE_YEAR_EXTRA'];
 if(!base?.startsWith('price_')||!additional?.startsWith('price_'))throw new Error('stripe_prices_not_configured');
 const prices=await Promise.all([stripe.prices.retrieve(base),stripe.prices.retrieve(additional)]);
 prices.forEach((price,index)=>{
  const expected=interval==='month'?(index?2900:4900):(index?29000:49000);
  if(price.livemode||!price.active||price.currency!=='eur'||price.unit_amount!==expected||price.recurring?.interval!==interval||price.recurring.interval_count!==1)throw new Error('stripe_price_mismatch');
 });return{base,additional};
}
export const objectId=(value:string|{id:string}|null|undefined)=>typeof value==='string'?value:value?.id;
