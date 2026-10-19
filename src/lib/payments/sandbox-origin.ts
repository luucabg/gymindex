import type Stripe from 'stripe';
import {isPaymentStaging,paymentStaging} from './staging-policy.mjs';

// Call only after verifying Stripe's signature. Missing or unknown metadata still
// goes through normal reconciliation and cannot silently dismiss an incident.
export function foreignSandboxOrigin(event:Stripe.Event,env:NodeJS.ProcessEnv=process.env){
 if(event.livemode||event.account&&event.account!==paymentStaging.stripeAccount||env.STRIPE_EXPECTED_ACCOUNT_ID!==paymentStaging.stripeAccount)return null;
 const here=isPaymentStaging(env)?paymentStaging.database.split('//')[1].split('.')[0]:env.APP_ENV==='development'&&!env.VERCEL?'local':null;
 if(!here)return null;
 const object=event.data.object as unknown as {metadata?:Record<string,string>;parent?:{subscription_details?:{metadata?:Record<string,string>}}};
 const metadata=event.type.startsWith('invoice.')?object.parent?.subscription_details?.metadata:event.type.startsWith('customer.subscription.')||event.type.startsWith('checkout.session.')?object.metadata:null;
 const origin=metadata?.gymindex_installation,operation=metadata?.gymindex_operation;
 if(!origin||origin===here||!['local','qvwxeownfajlfqtkrdtr'].includes(origin)||!operation||!/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/.test(operation))return null;
 return {installation:origin,operation};
}
