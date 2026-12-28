import {liveStripeReady} from './live-policy.mjs';
import {stagingStripeReady} from './staging-policy.mjs';
import {verifyStripeEvent} from './stripe.ts';

// A reviewed release, installation settings and the per-recipient SQL policy
// are independent requirements. Subscribing to Gymindex never enables tuition.
export const connectRelease=Object.freeze({enabled:false});
function eventSecret(env:NodeJS.ProcessEnv){
 return /^whsec_.+/.test(env.STRIPE_CONNECT_WEBHOOK_SECRET||'')&&env.STRIPE_CONNECT_WEBHOOK_SECRET!==env.STRIPE_WEBHOOK_SECRET;
}
export function connectCandidate(env:NodeJS.ProcessEnv){
 return liveStripeReady(env)&&env.TUITION_PAYMENTS_PROVIDER==='stripe_connect_live'&&eventSecret(env);
}
export function connectEnvironment(env:NodeJS.ProcessEnv=process.env){
 if(connectRelease.enabled&&connectCandidate(env))return 'live';
 if(stagingStripeReady(env)||env.APP_ENV==='development'&&!env.VERCEL&&env.SAAS_PAYMENTS_PROVIDER==='stripe_sandbox'&&
  /^sk_test_/.test(env.STRIPE_SECRET_KEY||'')&&/^acct_[a-zA-Z0-9]+$/.test(env.STRIPE_EXPECTED_ACCOUNT_ID||''))return 'sandbox';
 return null;
}
export function connectReady(env:NodeJS.ProcessEnv=process.env){
 return Boolean(connectEnvironment(env)&&eventSecret(env));
}
export function verifyConnectedEvent(body:Buffer,signature:string,env:NodeJS.ProcessEnv=process.env){
 if(!connectReady(env))throw Error('connect_not_configured');
 const event=verifyStripeEvent(body,signature,env.STRIPE_CONNECT_WEBHOOK_SECRET!,connectEnvironment(env)==='live');
 if(!event.account||!/^acct_[a-zA-Z0-9]+$/.test(event.account)||event.account===env.STRIPE_EXPECTED_ACCOUNT_ID||
  event.type==='account.updated'&&event.account!==event.data.object.id)throw Error('connect_account_mismatch');
 return event as typeof event & {account:string};
}
