import type Stripe from 'stripe';
import type {SupabaseClient} from '@supabase/supabase-js';
import type {Database} from '../db/database.types.ts';
import {objectId,saasPrices} from './stripe.ts';
type EventJob=Database['public']['Tables']['provider_events']['Row'];
const done=(result:{error:unknown})=>{if(result.error)throw new Error('reconciliation_failed');};
export function subscriptionStatus(status:string,paid:boolean){
 if(status==='active'&&paid)return 'active';
 return ['canceled','incomplete_expired'].includes(status)?'cancelled':'past_due';
}
export async function reconcileEvent(db:SupabaseClient<Database>,stripe:Stripe,platform:string,job:EventJob){
 const opts=job.account_id===platform?{}:{stripeAccount:job.account_id};
 const guard=async()=>{const check=await db.from('provider_events').select('status,attempts,locked_at').eq('id',job.id).single();if(check.error||!check.data||check.data.status!=='processing'||check.data.attempts!==job.attempts||Date.parse(check.data.locked_at||'')<Date.now()-240000)throw new Error('stale_job');};
 const subscription=async(id:string)=>{
  const sub=await stripe.subscriptions.retrieve(id,{expand:['latest_invoice']},opts);
  if(sub.livemode||!sub.metadata.gymindex_operation)throw new Error('unmapped_subscription');
  const op=await db.from('billing_operations').select('*').eq('id',sub.metadata.gymindex_operation).single();
  if(op.error||!op.data)throw new Error('unmapped_operation');
  const invoice=typeof sub.latest_invoice==='object'?sub.latest_invoice:null;
  const state=subscriptionStatus(sub.status,invoice?.status==='paid');
  const items=sub.items.data;if(!items.length||items.length>2||sub.items.has_more)throw new Error('invalid_subscription_items');
  let seats=1;
  if(job.account_id===platform){
   const request=op.data.request as {interval:'month'|'year';seats:number};const prices=await saasPrices(stripe,request.interval);
   const base=items.find(i=>i.price.id===prices.base),extra=items.find(i=>i.price.id===prices.additional);
   if(base?.quantity!==1||items.some(i=>![prices.base,prices.additional].includes(i.price.id)))throw new Error('invalid_subscription_price');
   seats=1+(extra?.quantity||0);if(seats!==request.seats)throw new Error('invalid_subscription_quantity');
  }else{
   const contract=await db.from('student_contracts').select('account_id,amount').eq('id',op.data.target_id).single();
   if(contract.error||!contract.data||contract.data.account_id!==job.account_id||items.length!==1||items[0].quantity!==1||items[0].price.unit_amount!==contract.data.amount||items[0].price.currency!=='eur'||items[0].price.recurring?.interval!=='month')throw new Error('invalid_tuition_price');
  }
  const customer=objectId(sub.customer);if(!customer)throw new Error('missing_customer');
  await guard();done(await db.rpc('apply_subscription',{p_event:job.id,p_attempt:job.attempts,p_operation:op.data.id,p_account:job.account_id,p_platform:platform,p_subscription:sub.id,p_customer:customer,p_status:state,p_period_end:new Date(Math.min(...items.map(i=>i.current_period_end))*1000).toISOString(),p_seats:seats}));
  return sub;
 };
 if(job.event_type==='account.updated'){
  if(job.account_id===platform)throw new Error('invalid_account_event');
  const mapping=await db.from('payment_connections').select('billing_entity_id').eq('account_id',job.account_id).single();if(mapping.error||!mapping.data||job.object_id!==job.account_id)throw new Error('unknown_account');
  const account=await stripe.accounts.retrieve(job.account_id);await guard();
  done(await db.rpc('bind_payment_connection',{p_entity:mapping.data.billing_entity_id,p_account:account.id,p_enabled:account.charges_enabled,p_submitted:account.details_submitted}));
 }else if(job.event_type.startsWith('customer.subscription.')){await subscription(job.object_id);
 }else if(job.event_type.startsWith('invoice.')){
  const invoice=await stripe.invoices.retrieve(job.object_id,{},opts);
  if(invoice.livemode||invoice.currency!=='eur')throw new Error('invalid_invoice');
  const subId=objectId(invoice.parent?.subscription_details?.subscription);if(!subId)throw new Error('subscription_missing');
  await subscription(subId);
  if(job.account_id!==platform&&invoice.status!=='draft'){
   const payments=await stripe.invoicePayments.list({invoice:invoice.id,status:'paid',limit:50},opts);
   if(payments.has_more)throw new Error('invoice_requires_reconciliation');
   const values=payments.data.map(payment=>{
    const pi=objectId(payment.payment.payment_intent);
    if(!pi||payment.livemode||payment.currency!=='eur'||!payment.amount_paid)throw new Error('unsupported_invoice_payment');
    return{payment_intent:pi,amount:payment.amount_paid,paid_at:new Date((payment.status_transitions.paid_at||payment.created)*1000).toISOString()};
   });
   await guard();done(await db.rpc('apply_tuition_invoice',{p_event:job.id,p_attempt:job.attempts,p_account:job.account_id,p_subscription:subId,p_invoice:invoice.id,p_amount:invoice.amount_due,p_due:new Date((invoice.due_date||invoice.created)*1000).toISOString().slice(0,10),p_voided:invoice.status==='void',p_payments:values}));
  }
 }else if(job.event_type.startsWith('refund.')){
  if(job.account_id===platform)throw new Error('platform_refund_requires_review');
  const refund=await stripe.refunds.retrieve(job.object_id,{},opts),pi=objectId(refund.payment_intent);
  if(refund.status==='succeeded'){
   if(!pi||refund.currency!=='eur')throw new Error('invalid_refund');await guard();
   done(await db.rpc('apply_stripe_refund',{p_event:job.id,p_attempt:job.attempts,p_account:job.account_id,p_payment_intent:pi,p_refund:refund.id,p_amount:refund.amount}));
  }
 }else throw new Error('unsupported_event');
}
