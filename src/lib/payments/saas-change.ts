import type Stripe from 'stripe';
import type {SupabaseClient} from '@supabase/supabase-js';
import type {Database} from '../db/database.types.ts';
import {objectId,subscribedSaasTerms,liveStripeReady} from './stripe.ts';
export type SaasChange=Database['public']['Tables']['saas_changes']['Row'];

async function saasChangeContext(stripe:Stripe,change:SaasChange,db:SupabaseClient<Database>){
 const subscription=await stripe.subscriptions.retrieve(change.subscription_id,{expand:['latest_invoice']});
 if(subscription.livemode!==liveStripeReady()||subscription.id!==change.subscription_id||objectId(subscription.customer)!==change.customer_id||subscription.status!=='active'||subscription.cancel_at_period_end||subscription.cancel_at||subscription.schedule||subscription.collection_method!=='charge_automatically')throw new Error('subscription_not_active');
 const operationId=subscription.metadata.gymindex_operation;
 if(!operationId)throw new Error('unmapped_operation');
 const operation=await db.from('billing_operations').select('request,saas_terms,saas_terms_required')
  .eq('id',operationId).eq('organization_id',change.organization_id).eq('kind','saas_checkout').is('retired_at',null).single();
 if(operation.error||!operation.data||(operation.data.request as {interval?:string}).interval!==change.interval)throw new Error('unmapped_operation');
 const prices=subscribedSaasTerms(operation.data,change.interval as 'month'|'year');
 const items=subscription.items.data,base=items.find(i=>i.price.id===prices.base),extra=items.find(i=>i.price.id===prices.additional);
 if(items.length>2||subscription.items.has_more||base?.quantity!==1||items.some(i=>![prices.base,prices.additional].includes(i.price.id)))throw new Error('invalid_subscription_price');
 const seats=1+(extra?.quantity||0);
 if(seats!==change.from_seats&&seats!==change.target_seats)throw new Error('reconciliation_required');
 return{subscription,seats,items:[{...(extra?{id:extra.id}:{}),price:prices.additional,quantity:change.target_seats-1}],
  recurring:prices.baseAmount+(change.target_seats-1)*prices.additionalAmount,
  proration_date:Math.floor(Date.parse(change.created_at)/1000)};
}

async function previewInvoice(stripe:Stripe,change:SaasChange,context:Awaited<ReturnType<typeof saasChangeContext>>){
 if(context.subscription.pending_update||context.seats!==change.from_seats)throw new Error('operation_pending');
 const invoice=await stripe.invoices.createPreview({customer:change.customer_id,subscription:change.subscription_id,subscription_details:{items:context.items,proration_date:context.proration_date,proration_behavior:'always_invoice'}});
 if(invoice.livemode!==liveStripeReady()||invoice.currency!=='eur'||!Number.isSafeInteger(invoice.amount_due)||invoice.amount_due<0)throw new Error('invalid_invoice');
 return invoice.amount_due;
}

export async function previewSaasChange(stripe:Stripe,change:SaasChange,db:SupabaseClient<Database>){
 const context=await saasChangeContext(stripe,change,db);
 return{amount:change.status==='submitted'?change.quote_amount:await previewInvoice(stripe,change,context),recurring:context.recurring};
}

export async function submitSaasChange(stripe:Stripe,change:SaasChange,db:SupabaseClient<Database>){
 const context=await saasChangeContext(stripe,change,db);
 // Resume a submitted change, including SCA, without generating another invoice.
 let subscription=context.subscription;
 if(subscription.pending_update){
  const pending=subscription.pending_update.subscription_items;
  const prices=context.subscription.items.data.map(i=>i.price.id);
  if(!pending?.some(i=>objectId(i.price)===context.items[0].price&&i.quantity===change.target_seats-1)||pending.some(i=>objectId(i.price)!==context.items[0].price&&(!prices.includes(objectId(i.price)!)||i.quantity!==1)))throw new Error('operation_pending');
 }
 if(context.seats===change.from_seats&&!subscription.pending_update){
  if(change.provider_invoice_id){
   const previous=await stripe.invoices.retrieve(change.provider_invoice_id);
   if(previous.livemode===liveStripeReady()&&previous.status==='void'&&objectId(previous.customer)===change.customer_id&&objectId(previous.parent?.subscription_details?.subscription)===change.subscription_id)return{invoice:previous.id,url:null,paid:false,expired:true as const};
   throw new Error('reconciliation_required');
  }
  if(await previewInvoice(stripe,change,context)!==change.quote_amount)throw new Error('quote_changed');
  subscription=await stripe.subscriptions.update(change.subscription_id,{items:context.items,proration_date:context.proration_date,proration_behavior:'always_invoice',payment_behavior:'pending_if_incomplete',expand:['latest_invoice']},{idempotencyKey:`gymindex-saas-change-${change.id}`});
 }
 if(subscription.livemode!==liveStripeReady()||subscription.id!==change.subscription_id||objectId(subscription.customer)!==change.customer_id)throw new Error('subscription_assignment_conflict');
 const invoice=subscription.latest_invoice;
 if(!invoice||typeof invoice==='string'||invoice.livemode!==liveStripeReady()||invoice.currency!=='eur')throw new Error('invoice_unavailable');
 if(objectId(invoice.customer)!==change.customer_id||objectId(invoice.parent?.subscription_details?.subscription)!==change.subscription_id)throw new Error('invoice_assignment_conflict');
 if(invoice.amount_due!==change.quote_amount)throw new Error('quote_changed');
 if(change.provider_invoice_id&&invoice.id!==change.provider_invoice_id)throw new Error('invoice_assignment_conflict');
 const url=invoice.status==='paid'?null:invoice.hosted_invoice_url;
 if(url&&(new URL(url).protocol!=='https:'||new URL(url).hostname!=='invoice.stripe.com'))throw new Error('invalid_redirect');
 return{invoice:invoice.id,url,paid:invoice.status==='paid'};
}
