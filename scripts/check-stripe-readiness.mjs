// Read-only audit. Never creates customers, sessions, prices, keys or charges.
import {readFile} from 'node:fs/promises';
import {parseEnv} from 'node:util';
import {pathToFileURL} from 'node:url';
import Stripe from 'stripe';
import {paymentStaging} from '../src/lib/payments/staging-policy.mjs';
import {estimatePlan} from '../src/lib/pricing.ts';

const targets = {
 sandbox: {account:paymentStaging.stripeAccount, origin:paymentStaging.origin, file:'.env.payment-staging.local'},
 live: {account:'acct_1URcU0L1q22tuLIq', origin:'https://gymindex.app', file:'.env.stripe-live.local'},
};
const apiVersion='2026-09-30.endive';
const events=['customer.subscription.created','customer.subscription.updated','customer.subscription.deleted','invoice.paid','invoice.payment_failed','invoice.finalized','checkout.session.completed','checkout.session.expired','refund.created','refund.updated','charge.dispute.created','charge.dispute.updated','charge.dispute.closed'];

export function checkStripeIdentityConfiguration(env,mode){
 const target=targets[mode];
 if(!target)throw new Error('invalid_mode');
 if(env.STRIPE_EXPECTED_ACCOUNT_ID!==target.account)throw new Error('stripe_account_configuration_mismatch');
 const prefix=mode==='live'?/^(sk|rk)_live_/:/^(sk|rk)_test_/;
 if(!prefix.test(env.STRIPE_SECRET_KEY||''))throw new Error('stripe_key_mode_mismatch');
 return target;
}

export async function stripeReadiness(stripe,env,mode){
 const target=checkStripeIdentityConfiguration(env,mode),live=mode==='live',checks=[];
 const check=(id,ok)=>checks.push({id,status:ok?'passed':'blocked'});
 // Check identity BEFORE reading any other resources. Never inspect Aimos.
 const account=await stripe.accounts.retrieve(null);
 if(account.id!==target.account)throw new Error('stripe_account_mismatch');
 check('dedicated_gymindex_account',true);
 check('account_country_spain',account.country==='ES');
 if(live){
  check('business_submitted',account.details_submitted===true);
  check('charges_enabled',account.charges_enabled===true);
  check('payouts_enabled',account.payouts_enabled===true);
  if(account.requirements)check('verification_current',!account.requirements.disabled_reason&&!account.requirements.currently_due?.length&&!account.requirements.past_due?.length&&!account.requirements.pending_verification?.length);
  else checks.push({id:'verification_current',status:'unavailable'});
  let publicOrigin;try{const raw=account.business_profile?.url||'';publicOrigin=new URL(raw.startsWith('https://')?raw:'https://'+raw).origin;}catch{}
  check('public_business_profile',publicOrigin===target.origin&&Boolean(account.business_profile?.support_email)&&Boolean(account.business_profile?.name));
 }
 check('branding_icon',Boolean(account.settings?.branding?.icon));
 for(const [name,interval,annual,extra] of [['MONTH_BASE','month',false,false],['MONTH_EXTRA','month',false,true],['YEAR_BASE','year',true,false],['YEAR_EXTRA','year',true,true]]){
  const id=env[`STRIPE_PRICE_${name}`];
  if(!/^price_[A-Za-z0-9]+$/.test(id||'')){check(`price_${name.toLowerCase()}`,false);continue;}
  const price=await stripe.prices.retrieve(id);
  const amount=extra?estimatePlan(2,annual).additional:estimatePlan(1,annual).first;
  check(`price_${name.toLowerCase()}`,price.livemode===live&&price.active&&price.currency==='eur'&&price.unit_amount===amount&&price.billing_scheme==='per_unit'&&!price.transform_quantity&&price.recurring?.interval===interval&&price.recurring.interval_count===1&&price.recurring.usage_type==='licensed'&&price.metadata?.application==='gymindex');
  // Checkout explicitly disables tax calculation. The owner manages fiscal invoicing.
  // A Price tax_behavior does not establish whether a sale is exempt.
 }
 const portalId=env.STRIPE_PORTAL_CONFIGURATION;
 if(!/^bpc_[A-Za-z0-9]+$/.test(portalId||''))check('customer_portal',false);
 else{
  const portal=await stripe.billingPortal.configurations.retrieve(portalId),features=portal.features;
  check('customer_portal',portal.livemode===live&&portal.active&&portal.metadata?.application==='gymindex'&&features.invoice_history.enabled&&features.payment_method_update.enabled&&features.subscription_cancel.enabled&&features.subscription_cancel.mode==='at_period_end'&&!features.subscription_update?.enabled);
  if(live)check('portal_legal_links',Boolean(portal.business_profile?.privacy_policy_url)&&Boolean(portal.business_profile?.terms_of_service_url));
 }
 const hooks=await stripe.webhookEndpoints.list({limit:100}).autoPagingToArray({limit:1001});
 if(hooks.length>1000)throw new Error('webhook_inventory_incomplete');
 const matching=hooks.filter(h=>h.url===`${target.origin}/api/stripe/webhook`&&h.livemode===live&&h.status==='enabled');
 check('single_webhook',matching.length===1);
 check('webhook_api_version',matching.length===1&&matching[0].api_version===apiVersion);
 check('webhook_events',matching.length===1&&[...events,...(live?['invoice.payment_action_required']:[])].every(e=>matching[0].enabled_events.includes(e)||matching[0].enabled_events.includes('*')));
 check('webhook_signing_secret_present',/^whsec_/.test(env.STRIPE_WEBHOOK_SECRET||''));
 return {scope:'stripe_configuration_only',mode,account:account.id,origin:target.origin,checkedAt:new Date().toISOString(),configurationPassed:checks.every(c=>c.status==='passed'),checks,
  notVerified:['webhook_signature_delivery','application_live_runtime_and_database','customer_billing_details_and_tax_treatment','legal_pages_content_and_availability','public_registration_and_email','live_payment_and_bank_payout']};
}

async function main(){
 const args=process.argv.slice(2);
 if(args.length!==1||!['--sandbox','--live'].includes(args[0]))throw new Error('usage_check_stripe_with_sandbox_or_live');
 const mode=args[0].slice(2);
 // Explicit file only. Never inherit another account's credentials from the shell.
 const env=parseEnv(await readFile(targets[mode].file,'utf8'));
 checkStripeIdentityConfiguration(env,mode);
 const stripe=new Stripe(env.STRIPE_SECRET_KEY,{apiVersion,maxNetworkRetries:0,timeout:15000});
 const report=await stripeReadiness(stripe,env,mode);
 console.log(JSON.stringify(report,null,2));
 if(!report.configurationPassed)process.exitCode=1;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 main().catch(error=>{
  // Provider messages and request objects can contain sensitive data.
  const localErrors=new Set(['invalid_mode','stripe_account_configuration_mismatch','stripe_key_mode_mismatch','stripe_account_mismatch','webhook_inventory_incomplete','usage_check_stripe_with_sandbox_or_live']);
  const code=error?.code==='ENOENT'?'configuration_file_missing':localErrors.has(error?.message)?error.message:'stripe_audit_unavailable';
  console.error(JSON.stringify({error:code,scope:'stripe_configuration_only'}));process.exitCode=1;
 });
}
