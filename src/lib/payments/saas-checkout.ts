import type Stripe from 'stripe';
import type {SupabaseClient} from '@supabase/supabase-js';
import type {Database} from '../db/database.types.ts';
import {saasPrices,liveStripeReady} from './stripe.ts';
import {checkoutDecision} from './checkout-lifecycle.ts';
import {freePeriod} from './saas-trial.ts';

export async function saasCheckout(db:SupabaseClient<Database>,system:SupabaseClient<Database>,stripe:Stripe,org:string,interval:string,origin:string){
 const live=liveStripeReady();
 for(let attempt=0;attempt<3;attempt++){
  const prepared=await db.rpc('prepare_billing_operation',{p_org:org,p_kind:'saas_checkout',p_target:org,p_interval:interval});
  if(prepared.error||!prepared.data)throw new Error(prepared.error?.message||'operation_unavailable');
  const op=prepared.data,request=op.request as {interval:'month'|'year';seats:number;email?:string;free_until?:number;environment?:string;account_id?:string;checkout_version?:number};
  if((request.environment||'sandbox')!==(live?'live':'sandbox')||(request.account_id&&request.account_id!==process.env.STRIPE_EXPECTED_ACCOUNT_ID)||live&&request.checkout_version!==2)throw new Error('provider_identity_mismatch');
  const [account,organization,locations]=await Promise.all([
   db.from('saas_accounts').select('stripe_customer_id').eq('organization_id',org).single(),
   db.from('organizations').select('slug,locale').eq('id',org).single(),
   db.from('locations').select('id',{count:'exact',head:true}).eq('organization_id',org).eq('active',true),
  ]);
  if(account.error||organization.error||locations.error)throw new Error('account_unavailable');
  const customer=account.data.stripe_customer_id||(await stripe.customers.create({email:request.email,metadata:{gymindex_organization:org}},{idempotencyKey:`gymindex-customer-${org}`})).id;
  const bound=request.account_id?await system.rpc('bind_saas_identity',{p_org:org,p_customer:customer,p_account:request.account_id,p_environment:request.environment!}):await system.rpc('bind_saas_customer',{p_org:org,p_customer:customer});
  if(bound.error)throw new Error('customer_assignment_conflict');
  let session:Stripe.Checkout.Session;
  if(op.external_id)session=await stripe.checkout.sessions.retrieve(op.external_id);
  else{
   const prices=await saasPrices(stripe,request.interval);
   const returnUrl=`${origin}/${organization.data.locale}/app/o/${organization.data.slug}/settings`;
   try{
    session=await stripe.checkout.sessions.create({mode:'subscription',customer,allowed_payment_method_types:['card'],line_items:[{price:prices.base,quantity:1},...(request.seats>1?[{price:prices.additional,quantity:request.seats-1}]:[])],subscription_data:{metadata:{gymindex_operation:op.id},...freePeriod(request.free_until)},metadata:{gymindex_operation:op.id},success_url:returnUrl+'?checkout=returned',cancel_url:returnUrl,...(request.checkout_version===2?{billing_address_collection:'required' as const,customer_update:{address:'auto' as const,name:'auto' as const},consent_collection:{terms_of_service:'required' as const},automatic_tax:{enabled:false}}:{})},{idempotencyKey:`gymindex-checkout-${op.id}`});
   }catch(error){
    // Reuse the EXACT parameters first: Stripe can recover a previously created
    // session from its idempotency cache even after the anchor has passed.
    const failure=error as {type?:string;param?:string;message?:string};
    // Stripe currently omits `param` for this validation error.
    const expiredAnchor=failure.param==='subscription_data[billing_cycle_anchor]'||failure.message==='The `billing_cycle_anchor` cannot be before the Checkout Session creation time.';
    if(request.free_until&&request.free_until<Date.now()/1000&&failure.type==='StripeInvalidRequestError'&&expiredAnchor){
     const previous=await stripe.checkout.sessions.list({customer,limit:100}).autoPagingToArray({limit:1001});
     if(previous.length>1000)throw new Error('reconciliation_required');
     const existing=previous.find(s=>s.metadata?.gymindex_operation===op.id);
     if(existing)session=existing;
     else{
      if((await system.rpc('retire_checkout',{p_id:op.id,p_external:null})).error)throw new Error('operation_conflict');
      continue;
     }
    }else throw error;
   }
   if(session.livemode!==live||session.metadata?.gymindex_operation!==op.id)throw new Error('invalid_session');
   if((await system.rpc('complete_billing_operation',{p_id:op.id,p_external:session.id,p_url:session.url})).error)throw new Error('operation_conflict');
  }
  if(session.customer!==customer)throw new Error('customer_assignment_conflict');
  const result=await checkoutDecision(stripe,session,op.id,request.interval!==interval||request.seats!==locations.count,{},live);
  if(!result.expired)return result.url;
  if((await system.rpc('retire_checkout',{p_id:op.id,p_external:session.id})).error)throw new Error('operation_conflict');
 }
 throw new Error('operation_pending');
}
