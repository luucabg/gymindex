import Stripe from 'stripe';
import {businessDetails} from '../business.mjs';
import {stagingStripeReady} from './staging-policy.mjs';
import {liveStripeReady} from './live-policy.mjs';
import {legacySaasOffer,publicSaasOffer,saasLimits,type SaasOffer} from '../pricing.ts';

export {liveStripeReady};
export function saasStripeConfigured(env:NodeJS.ProcessEnv=process.env){return stripeConfigured(env)||liveStripeReady(env);}
export function saasCheckoutEnabled(env:NodeJS.ProcessEnv=process.env){return stripeConfigured(env)||liveStripeReady(env)&&env.SAAS_CHECKOUT_ENABLED==='true'&&Boolean(businessDetails(env));}
export async function saasStripe(env:NodeJS.ProcessEnv=process.env,requests={maxNetworkRetries:2,timeout:20000}){
 if(!liveStripeReady(env))return{...await sandboxStripe(env,requests),live:false};
 const stripe=new Stripe(env.STRIPE_SECRET_KEY!,{apiVersion:'2026-09-30.endive',...requests});
 const account=await stripe.accounts.retrieve(null);
 if(account.id!==env.STRIPE_EXPECTED_ACCOUNT_ID)throw new Error('stripe_account_mismatch');
 return{stripe,platform:account.id,live:true};
}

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
export const handledEvents=new Set(['account.updated','customer.subscription.created','customer.subscription.updated','customer.subscription.deleted','invoice.paid','invoice.payment_failed','invoice.payment_action_required','invoice.finalized','refund.created','refund.updated','charge.dispute.created','charge.dispute.updated','charge.dispute.closed','checkout.session.completed','checkout.session.expired']);
export function verifyStripeEvent(raw:Buffer,signature:string,secret:string,live=false){
 if(!secret.startsWith('whsec_'))throw new Error('webhook_not_configured');
 const event=Stripe.webhooks.constructEvent(raw,signature,secret);
 if(event.livemode!==live)throw new Error('event_environment_mismatch');
 if(!event.id||!('id' in event.data.object)||typeof event.data.object.id!=='string')throw new Error('invalid_event');
 return event;
}
type Interval = 'month' | 'year';
const priceId = /^price_[A-Za-z0-9_]+$/;
function saasPriceRefs(interval:Interval,offer:SaasOffer,env:Partial<NodeJS.ProcessEnv>) {
 if(interval!=='month'&&interval!=='year')throw new Error('invalid_interval');
 // The original keys always refer to the original offer, including for historical operations.
 const prefix=offer.version===legacySaasOffer.version?'STRIPE':`STRIPE_${offer.version.replaceAll('-','_').toUpperCase()}`;
 const base=env[`${prefix}_PRICE_${interval.toUpperCase()}_BASE`]||'';
 const additional=env[`${prefix}_PRICE_${interval.toUpperCase()}_EXTRA`]||'';
 if(!priceId.test(base)||!priceId.test(additional)||base===additional)throw new Error('stripe_prices_not_configured');
 return{base,additional,baseAmount:offer[interval].base,additionalAmount:offer[interval].additional};
}

export type SaasTerms = ReturnType<typeof saasPriceRefs> & {
 version:string; interval:Interval; currency:'eur'; seats:number; automaticTax:false;
 studentsPerLocation:number; locationLimit:number; protectedUntil:null;
};

export function subscribedSaasTerms(
 operation:{saas_terms?:unknown;saas_terms_required?:boolean;request:unknown},interval:Interval,
 env:Partial<NodeJS.ProcessEnv>=process.env,
) {
 const seats=(operation.request as {seats:number}).seats;
 if(!operation.saas_terms){
  if(operation.saas_terms_required)throw new Error('missing_saas_terms');
  return saasPriceRefs(interval,legacySaasOffer,env);
 }
 const terms=operation.saas_terms as SaasTerms;
 if(terms.interval!==interval||terms.currency!=='eur'||terms.seats!==seats||
  !priceId.test(terms.base)||!priceId.test(terms.additional)||terms.base===terms.additional||
  !Number.isSafeInteger(terms.baseAmount)||terms.baseAmount<=0||
  !Number.isSafeInteger(terms.additionalAmount)||terms.additionalAmount<=0)throw new Error('invalid_saas_terms');
 return terms;
}

export async function saasPrices(stripe:Stripe,interval:Interval,env:NodeJS.ProcessEnv=process.env,offer=publicSaasOffer){
 const refs=saasPriceRefs(interval,offer,env);
 const prices=await Promise.all([stripe.prices.retrieve(refs.base),stripe.prices.retrieve(refs.additional)]);
 prices.forEach((price,index)=>{
  const expected=index?refs.additionalAmount:refs.baseAmount;
  if(price.livemode!==liveStripeReady(env)||!price.active||price.currency!=='eur'||price.unit_amount!==expected||price.recurring?.interval!==interval||price.recurring.interval_count!==1)throw new Error('stripe_price_mismatch');
 });return refs;
}
export async function quoteSaasTerms(stripe:Stripe,interval:Interval,seats:number):Promise<SaasTerms>{
 const prices=await saasPrices(stripe,interval);
 return{...prices,version:publicSaasOffer.version,interval,currency:'eur',seats,automaticTax:false,
  studentsPerLocation:saasLimits.studentsPerLocation,locationLimit:saasLimits.locations,protectedUntil:null};
}
export const objectId=(value:string|{id:string}|null|undefined)=>typeof value==='string'?value:value?.id;
