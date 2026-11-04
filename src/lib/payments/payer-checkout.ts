import type {SupabaseClient} from '@supabase/supabase-js';
import type {Database} from '../db/database.types.ts';
import {sandboxStripe} from './stripe.ts';

export async function payerCheckout(db:SupabaseClient<Database>,hash:string,terms:string,recurring:boolean,returnUrl:string){
 const {stripe,platform}=await sandboxStripe();
 const claim=await db.rpc('claim_payer_checkout',{p_hash:hash,p_terms_version:terms,p_recurring:recurring});
 if(claim.error)throw new Error(claim.error.message==='contract_not_started'?'contract_not_started':'checkout_not_allowed');
 const op=claim.data as {operation_id:string;contract_id:string;account_id:string;customer_id:string|null;payer_name:string;payer_email:string|null;amount:number;interval:string;plan:string;external_id:string|null};
 if(op.account_id===platform||!op.payer_email?.endsWith('@example.test')||op.interval!=='month')throw new Error('checkout_not_available');
 const opts={stripeAccount:op.account_id,idempotencyKey:`gymindex-payer-checkout-${op.operation_id}`};
 if(op.external_id){
  const session=await stripe.checkout.sessions.retrieve(op.external_id,{},opts);
  if(session.livemode)throw new Error('live_session_rejected');
  if(session.status!=='open'){
   const saved=await db.rpc('finish_payer_checkout',{p_operation:op.operation_id,p_external:session.id,p_status:session.status==='complete'?'complete':'expired'});
   if(saved.error)throw new Error('checkout_finalize_failed');
   throw new Error(session.status==='complete'?'confirmation_pending':'checkout_expired');
  }
  if(!session.url)throw new Error('checkout_unavailable');return session.url;
 }
 const account=await stripe.accounts.retrieve(op.account_id);if(!account.charges_enabled)throw new Error('account_restricted');
 const customer=op.customer_id||(await stripe.customers.create({name:op.payer_name,email:op.payer_email,metadata:{gymindex_contract:op.contract_id}},{stripeAccount:op.account_id,idempotencyKey:`gymindex-payer-${op.contract_id}`})).id;
 if((await db.rpc('bind_contract_customer',{p_contract:op.contract_id,p_account:op.account_id,p_customer:customer})).error)throw new Error('customer_assignment_failed');
 const session=await stripe.checkout.sessions.create({mode:'subscription',customer,allowed_payment_method_types:['card'],line_items:[{price_data:{currency:'eur',unit_amount:op.amount,recurring:{interval:'month'},product_data:{name:op.plan}},quantity:1}],subscription_data:{metadata:{gymindex_operation:op.operation_id}},metadata:{gymindex_operation:op.operation_id},success_url:returnUrl,cancel_url:returnUrl},opts);
 if(session.livemode||!session.url)throw new Error('invalid_checkout');
 if((await db.rpc('finish_payer_checkout',{p_operation:op.operation_id,p_external:session.id,p_status:'open'})).error)throw new Error('checkout_finalize_failed');
 return session.url;
}

export async function payerCardPortal(db:SupabaseClient<Database>,hash:string,challenge:string,returnUrl:string){
 const context=await db.rpc('payer_management_context',{p_hash:hash,p_challenge:challenge});if(context.error)throw new Error('payer_verification_required');
 const c=context.data as {provider:string;account_id:string;customer_id:string|null};
 const {stripe,platform}=await sandboxStripe();if(c.provider!=='stripe'||!c.customer_id||c.account_id===platform)throw new Error('portal_unavailable');
 const opts={stripeAccount:c.account_id};
 const configurations=await stripe.billingPortal.configurations.list({active:true,limit:100},opts);
 let config=configurations.data.find(item=>item.metadata?.gymindex_purpose==='payer_card_v3');
 if(!config)config=await stripe.billingPortal.configurations.create({metadata:{gymindex_purpose:'payer_card_v3'},features:{payment_method_update:{enabled:true},customer_update:{enabled:false},subscription_cancel:{enabled:false},subscription_update:{enabled:false},invoice_history:{enabled:false}}},{...opts,idempotencyKey:`gymindex-payer-card-portal-${c.account_id}`});
 const session=await stripe.billingPortal.sessions.create({customer:c.customer_id,configuration:config.id,flow_data:{type:'payment_method_update'},return_url:returnUrl},opts);
 if(new URL(session.url).hostname!=='billing.stripe.com'||!session.url.startsWith('https://'))throw new Error('invalid_redirect');return session.url;
}
