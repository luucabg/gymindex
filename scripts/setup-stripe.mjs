// Run only after the dedicated gymindex sandbox identity is verified.
import {readFile,writeFile,rename} from 'node:fs/promises';
import {parseEnv} from 'node:util';
import Stripe from 'stripe';
import {checkStripeIdentityConfiguration} from './check-stripe-readiness.mjs';
import {sandboxStripe} from '../src/lib/payments/stripe.ts';
const live=process.argv.includes('--live');
if(process.argv.slice(2).some(a=>a!=='--live'))throw new Error('invalid_argument');
const file=live?'.env.stripe-live.local':'.env.stripe.local';
const configuration=parseEnv(await readFile(file,'utf8'));
// Never fall back to a key inherited from another account, service file or shell.
let stripe;
if(live){
 checkStripeIdentityConfiguration(configuration,'live');
 stripe=new Stripe(configuration.STRIPE_SECRET_KEY,{apiVersion:'2026-09-30.endive'});
 const account=await stripe.accounts.retrieve(null);
 if(account.id!==configuration.STRIPE_EXPECTED_ACCOUNT_ID||!account.charges_enabled)throw new Error('stripe_account_not_ready');
}else({stripe}=await sandboxStripe({APP_ENV:'development',SAAS_PAYMENTS_PROVIDER:'stripe_sandbox',STRIPE_SECRET_KEY:configuration.STRIPE_SECRET_KEY,STRIPE_EXPECTED_ACCOUNT_ID:configuration.STRIPE_EXPECTED_ACCOUNT_ID}));
const values={};
for(const [name,interval,amount] of [['MONTH_BASE','month',4900],['MONTH_EXTRA','month',2900],['YEAR_BASE','year',49000],['YEAR_EXTRA','year',29000]]){
 const lookup=`gymindex_v1_${name.toLowerCase()}`;
 const found=await stripe.prices.list({lookup_keys:[lookup],limit:1});
 const price=found.data[0]||await stripe.prices.create({currency:'eur',unit_amount:amount,recurring:{interval},...(live?{tax_behavior:'exclusive'}:{}),lookup_key:lookup,product_data:{name:name.endsWith('BASE')?'gymindex first location':'gymindex additional location',metadata:{application:'gymindex'}},metadata:{application:'gymindex'}},{idempotencyKey:lookup});
 if(price.livemode!==live||!price.active||price.currency!=='eur'||price.unit_amount!==amount||price.recurring?.interval!==interval||price.recurring.interval_count!==1||price.metadata.application!=='gymindex')throw new Error('Sandbox price mismatch');
 values[`STRIPE_PRICE_${name}`]=price.id;
}
let portal;
if(configuration.STRIPE_PORTAL_CONFIGURATION){
 portal=await stripe.billingPortal.configurations.retrieve(configuration.STRIPE_PORTAL_CONFIGURATION);
}else{
 const configs=await stripe.billingPortal.configurations.list({limit:100});
 portal=configs.data.find(c=>c.metadata?.application==='gymindex')||await stripe.billingPortal.configurations.create({features:{invoice_history:{enabled:true},payment_method_update:{enabled:true},subscription_cancel:{enabled:true,mode:'at_period_end'},subscription_update:{enabled:false}},...(live?{business_profile:{privacy_policy_url:'https://gymindex.app/es/legal/privacy',terms_of_service_url:'https://gymindex.app/es/legal/terms'},default_return_url:'https://gymindex.app/es/app'}:{}),metadata:{application:'gymindex'}},{idempotencyKey:'gymindex-portal-v1'});
}
if(portal.livemode!==live||!portal.active||portal.metadata?.application!=='gymindex'||!portal.features.invoice_history.enabled||!portal.features.payment_method_update.enabled||!portal.features.subscription_cancel.enabled||portal.features.subscription_cancel.mode!=='at_period_end')throw new Error('Sandbox portal mismatch');
values.STRIPE_PORTAL_CONFIGURATION=portal.id;
if(live){
 const url='https://gymindex.app/api/stripe/webhook';
 const hooks=await stripe.webhookEndpoints.list({limit:100}).autoPagingToArray({limit:101});
 if(hooks.length>100)throw new Error('webhook_inventory_incomplete');
 const matching=hooks.filter(h=>h.url===url&&h.livemode);
 if(matching.length>1)throw new Error('duplicate_webhooks');
 if(matching.length&&!configuration.STRIPE_WEBHOOK_SECRET)throw new Error('existing_webhook_secret_required');
 if(!matching.length){
  const hook=await stripe.webhookEndpoints.create({url,description:'gymindex SaaS production',api_version:'2026-09-30.endive',enabled_events:['customer.subscription.created','customer.subscription.updated','customer.subscription.deleted','invoice.paid','invoice.payment_failed','invoice.payment_action_required','invoice.finalized','checkout.session.completed','checkout.session.expired','refund.created','refund.updated','charge.dispute.created','charge.dispute.updated','charge.dispute.closed'],metadata:{application:'gymindex'}},{idempotencyKey:'gymindex-saas-live-webhook-v1'});
  if(!hook.secret||!hook.livemode)throw new Error('webhook_creation_failed');
  values.STRIPE_WEBHOOK_SECRET=hook.secret;
  values.STRIPE_WEBHOOK_ENDPOINT_ID=hook.id;
 }
}

const output=Object.entries({...configuration,...values}).map(([key,value])=>{
 if(/[\r\n"\\]/.test(value))throw new Error(`Unsupported format for ${key}`);
 return `${key}="${value}"`;
}).join('\n')+'\n';
await writeFile(`${file}.tmp`,output,{mode:0o600});
await rename(`${file}.tmp`,file);
console.log(JSON.stringify({mode:live?'live':'sandbox',prices:4,portal:true,webhook:live,chargesCreated:0}));
