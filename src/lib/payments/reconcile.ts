import type Stripe from 'stripe';
import type {SupabaseClient} from '@supabase/supabase-js';
import type {Database} from '../db/database.types.ts';
import {objectId,subscribedSaasTerms,liveStripeReady} from './stripe.ts';
import {connectReady} from './connect-policy.ts';
import {validateAccount,verifiedSession,checkPayment} from './stripe-connect.ts';
type EventJob=Database['public']['Tables']['provider_events']['Row'];
const done=(result:{error:unknown})=>{if(result.error)throw new Error('reconciliation_failed');};
export function subscriptionStatus(status:string,paid:boolean){
 if(status==='active'&&paid)return 'active';
 return ['canceled','incomplete_expired'].includes(status)?'cancelled':'past_due';
}
export async function reconcileEvent(db:SupabaseClient<Database>,stripe:Stripe,platform:string,job:EventJob,deadline=Date.now()+35000){
 const live=liveStripeReady();
 const connected=job.account_id!==platform;
 if(job.environment!==(live?'live':'sandbox')||connected&&((live||process.env.VERCEL)&&!connectReady()||live&&job.connect_account_id!==job.account_id))throw new Error('provider_identity_mismatch');
 if(connected){
  const mapping=await db.from('payment_connections').select('account_id').eq('account_id',job.account_id).eq('environment',job.environment).single();
  if(mapping.error||!mapping.data)throw Error('unknown_account');
 }
 const finishedInvoices=new Set<string>((job.checkpoint as {invoices?:string[]})?.invoices||[]);
 const opts=job.account_id===platform?{}:{stripeAccount:job.account_id};
 const guard=async()=>{if(Date.now()>deadline)throw new Error('slice_exhausted');const check=await db.from('provider_events').select('status,attempts,locked_at').eq('id',job.id).single();if(check.error||!check.data||check.data.status!=='processing'||check.data.attempts!==job.attempts||Date.parse(check.data.locked_at||'')<Date.now()-240000)throw new Error('stale_job');};
 const subscription=async(id:string)=>{
  let sub=await stripe.subscriptions.retrieve(id,{expand:['latest_invoice']},opts);
  if(sub.livemode!==live||!sub.metadata.gymindex_operation)throw new Error('unmapped_subscription');
  const op=await db.from('billing_operations').select('*').eq('id',sub.metadata.gymindex_operation).single();
  if(op.error||!op.data)throw new Error('unmapped_operation');
  if(job.account_id===platform&&(op.data.kind!=='saas_checkout'||live&&((op.data.request as {environment?:string;account_id?:string}).environment!=='live'||(op.data.request as {account_id?:string}).account_id!==platform)))throw new Error('unmapped_operation');
  const invoice=typeof sub.latest_invoice==='object'?sub.latest_invoice:null;
  let state=subscriptionStatus(sub.status,invoice?.status==='paid'||job.account_id===platform&&!!sub.pending_update&&sub.status==='active');
  const items=sub.items.data;if(!items.length||items.length>2||sub.items.has_more)throw new Error('invalid_subscription_items');
  let seats=1,fee=0;
  if(job.account_id===platform){
   const request=op.data.request as {interval:'month'|'year';seats:number;free_until?:number};
   const prices=subscribedSaasTerms(op.data,request.interval);
   if(request.free_until&&request.free_until>Date.now()/1000&&sub.status==='active'&&items.every(i=>i.current_period_start<request.free_until!)){
    if(sub.billing_cycle_anchor!==request.free_until||(invoice&&(invoice.amount_due!==0||invoice.status!=='paid')))throw new Error('invalid_trial_invoice');
    state='trialing';
   }
   const base=items.find(i=>i.price.id===prices.base),extra=items.find(i=>i.price.id===prices.additional);
   if(base?.quantity!==1||items.some(i=>![prices.base,prices.additional].includes(i.price.id)))throw new Error('invalid_subscription_price');
   seats=1+(extra?.quantity||0);if(!Number.isInteger(seats)||seats<1||seats>10)throw new Error('invalid_subscription_quantity');
   if(seats!==request.seats){
    const authorized=await db.from('saas_changes').select('id').eq('organization_id',op.data.organization_id).eq('subscription_id',sub.id).eq('customer_id',objectId(sub.customer)!).eq('target_seats',seats).in('status',['submitted','applied']).limit(1);
    if(authorized.error||!authorized.data?.length)throw new Error('unauthorized_quantity');
   }
  }else{
   const contract=await db.from('student_contracts').select('account_id,amount,stripe_customer_id,billing_kind,enrolment_fee').eq('id',op.data.target_id).single();
   if(op.data.kind!=='tuition_checkout'||(op.data.request as {account_id?:string}).account_id!==job.account_id||
    contract.error||!contract.data||contract.data.billing_kind!=='month'||!contract.data.stripe_customer_id||contract.data.stripe_customer_id!==objectId(sub.customer)||
    contract.data.account_id!==job.account_id||items.length!==1||items[0].quantity!==1||items[0].price.unit_amount!==contract.data.amount||items[0].price.currency!=='eur'||items[0].price.recurring?.interval!=='month'||items[0].price.recurring.interval_count!==1)throw new Error('invalid_tuition_price');
   fee=contract.data.enrolment_fee;
  }
  const customer=objectId(sub.customer);if(!customer)throw new Error('missing_customer');
  await guard();done(await db.rpc('apply_subscription',{p_event:job.id,p_attempt:job.attempts,p_operation:op.data.id,p_account:job.account_id,p_platform:platform,p_subscription:sub.id,p_customer:customer,p_status:state,p_period_end:new Date(Math.min(...items.map(i=>i.current_period_end))*1000).toISOString(),p_seats:seats}));
  if(job.account_id===platform&&[2,3].includes((op.data.request as {checkout_version?:number}).checkout_version||0)){
   await guard();done(await db.rpc('apply_saas_cancellation',{p_event:job.id,p_attempt:job.attempts,p_subscription:sub.id,p_cancel:sub.cancel_at_period_end||!!sub.cancel_at}));
  }
  if(job.account_id!==platform){
   const contract=await db.from('student_contracts').select('id,location_id,cancellation_sync_pending').eq('id',op.data.target_id).single();if(contract.error||!contract.data)throw new Error('contract_missing');
   const location=await db.from('locations').select('timezone').eq('id',contract.data.location_id).single();if(location.error||!location.data)throw new Error('location_missing');
   const zone=location.data.timezone;
   if(contract.data.cancellation_sync_pending&&sub.status!=='canceled'){
    const target=await db.rpc('tuition_cancellation_at',{p_event:job.id,p_attempt:job.attempts,p_contract:contract.data.id,p_account:job.account_id});done(target);
    if(target.data){const at=Math.floor(Date.parse(target.data)/1000);await guard();
     sub=at<=Date.now()/1000?await stripe.subscriptions.cancel(sub.id,{invoice_now:false,prorate:false},{...opts,idempotencyKey:'gymindex-cancel-'+contract.data.id}):await stripe.subscriptions.update(sub.id,{cancel_at:at,proration_behavior:'none'},{...opts,idempotencyKey:'gymindex-cancel-'+contract.data.id+'-'+at});
    }
   }
   // Full invoice history, including old unpaid periods. A bounded overflow stays stale for review.
   const invoices=await stripe.invoices.list({subscription:sub.id,limit:100},opts).autoPagingToArray({limit:201});
   if(invoices.length>200)throw new Error('history_requires_review');
   for(const invoice of invoices){
    if(finishedInvoices.has(invoice.id))continue;
    if(Date.now()>deadline){done(await db.rpc('checkpoint_provider_event',{p_id:job.id,p_attempt:job.attempts,p_invoices:[...finishedInvoices],p_yield:true}));return false;}
    await tuitionInvoice(invoice,sub.id,zone,fee,items[0].price.unit_amount!);finishedInvoices.add(invoice.id);
    done(await db.rpc('checkpoint_provider_event',{p_id:job.id,p_attempt:job.attempts,p_invoices:[...finishedInvoices]}));
   }
   await guard();
   const end=Math.min(...sub.items.data.map(i=>i.current_period_end));
   done(await db.rpc('apply_tuition_sync',{p_event:job.id,p_attempt:job.attempts,p_contract:contract.data.id,p_account:job.account_id,p_status:sub.status,p_end:serviceDate(end,zone),p_cancel:sub.cancel_at?serviceDate(sub.cancel_at,zone):sub.status==='canceled'?serviceDate(sub.ended_at||sub.canceled_at||end,zone):sub.cancel_at_period_end?serviceDate(end,zone):null}));
  }
  return sub;
 };
 const tuitionInvoice=async(invoice:Stripe.Invoice,subId:string,zone:string,fee:number,amount:number)=>{
  await guard();
  if(invoice.status==='draft')return;
  if(invoice.livemode!==live||invoice.currency!=='eur')throw new Error('unsupported_invoice');
  const line=tuitionInvoiceLine(invoice,amount,fee);
  const payments=await stripe.invoicePayments.list({invoice:invoice.id,status:'paid',limit:100},opts);if(payments.has_more)throw new Error('invoice_requires_reconciliation');
  const values=payments.data.map(payment=>{
   const pi=objectId(payment.payment.payment_intent);if(!pi||payment.livemode!==live||payment.currency!=='eur'||!payment.amount_paid)throw new Error('unsupported_invoice_payment');
   return{payment_intent:pi,amount:payment.amount_paid,paid_at:new Date((payment.status_transitions.paid_at||payment.created)*1000).toISOString()};
  });

  let state=invoice.status==='paid'?'confirmed':invoice.attempted?'failed':'open';
  if(invoice.status==='open'){
   const pending=await stripe.invoicePayments.list({invoice:invoice.id,status:'open',limit:100},opts);if(pending.has_more)throw new Error('invoice_requires_reconciliation');
   for(const payment of pending.data){const pi=objectId(payment.payment.payment_intent);if(pi){await guard();const intent=await stripe.paymentIntents.retrieve(pi,{},opts);if(intent.status==='processing')state='processing';else if(intent.status==='requires_action')state='action_required';}}
  }
  await guard();done(await db.rpc('apply_tuition_invoice_period',{p_event:job.id,p_attempt:job.attempts,p_account:job.account_id,p_subscription:subId,p_invoice:invoice.id,p_amount:invoice.amount_due,p_due:serviceDate(invoice.due_date||invoice.created,zone),p_voided:invoice.status==='void',p_payments:values,p_start:serviceDate(line.period.start,zone),p_end:serviceDate(line.period.end,zone),p_state:state}));
  for(const payment of values)await syncAdjustments(payment.payment_intent);
 };
 const syncAdjustments=async(payment:string)=>{
   await guard();
   const refunds=await stripe.refunds.list({payment_intent:payment,limit:100},opts);if(refunds.has_more)throw new Error('refund_history_requires_review');
   for(const refund of refunds.data)if(refund.status==='succeeded'){
    if(refund.currency!=='eur'||objectId(refund.payment_intent)!==payment)throw Error('invalid_refund');
    await guard();done(await db.rpc('apply_stripe_refund',{p_event:job.id,p_attempt:job.attempts,p_account:job.account_id,p_payment_intent:payment,p_refund:refund.id,p_amount:refund.amount}));}
   const disputes=await stripe.disputes.list({payment_intent:payment,limit:100},opts);if(disputes.has_more)throw new Error('dispute_history_requires_review');
   for(const dispute of disputes.data)await applyDispute(dispute);
 };
 const isTuitionPayment=async(payment:string)=>{
  const found=await db.from('payments').select('id').eq('account_id',job.account_id).eq('provider_reference',payment).maybeSingle();
  if(found.error)throw Error('payment_lookup_failed');
  // Unrelated transactions also generate events on full Dashboard accounts.
  // If delivery precedes checkout we fetch adjustments again when it settles.
  return Boolean(found.data);
 };
 const applyDispute=async(dispute:Stripe.Dispute)=>{
  const pi=objectId(dispute.payment_intent);if(!pi||dispute.currency!=='eur'||dispute.livemode!==live)throw new Error('invalid_dispute');await guard();
  done(await db.rpc('apply_payment_dispute',{p_event:job.id,p_attempt:job.attempts,p_account:job.account_id,p_payment:pi,p_dispute:dispute.id,p_amount:dispute.amount,p_status:['won','warning_closed'].includes(dispute.status)?'won':dispute.status==='lost'?'lost':'open'}));
 };
 try{
 await guard();
 if(connected&&job.event_type==='account.application.deauthorized')return true;
 if(job.event_type==='account.updated'){
  // Updates to our own business profile are unrelated to Connect or a subscription.
  if(job.account_id===platform){if(job.object_id!==platform)throw new Error('invalid_account_event');return true;}
  const mapping=await db.from('payment_connections').select('billing_entity_id').eq('account_id',job.account_id).single();if(mapping.error||!mapping.data||job.object_id!==job.account_id)throw new Error('unknown_account');
  const account=await stripe.accounts.retrieve(job.account_id);await guard();
  done(await db.rpc('bind_connect_account',{p_entity:mapping.data.billing_entity_id,p_environment:job.environment,p_account:account.id,p_enabled:validateAccount(account,platform),p_submitted:account.details_submitted}));
 }else if(job.event_type.startsWith('customer.subscription.')){return await subscription(job.object_id)!==false;
 }else if(job.event_type.startsWith('invoice.')){
  const invoice=await stripe.invoices.retrieve(job.object_id,{},opts);
  if(invoice.livemode!==live||invoice.currency!=='eur')throw new Error('invalid_invoice');
  const subId=objectId(invoice.parent?.subscription_details?.subscription);if(!subId)throw new Error('subscription_missing');
  return await subscription(subId)!==false;
 }else if(job.event_type.startsWith('refund.')){
  if(job.account_id===platform)throw new Error('platform_refund_requires_review');
  const refund=await stripe.refunds.retrieve(job.object_id,{},opts),pi=objectId(refund.payment_intent);
  if(refund.status==='succeeded'){
   if(!pi||!await isTuitionPayment(pi))return true;
   if(refund.currency!=='eur')throw new Error('invalid_refund');await guard();
   done(await db.rpc('apply_stripe_refund',{p_event:job.id,p_attempt:job.attempts,p_account:job.account_id,p_payment_intent:pi,p_refund:refund.id,p_amount:refund.amount}));
  }
 }else if(job.event_type.startsWith('charge.dispute.')){
  if(job.account_id===platform)throw new Error('platform_dispute_requires_review');
  const dispute=await stripe.disputes.retrieve(job.object_id,{},opts);
  const payment=objectId(dispute.payment_intent);
  if(payment&&await isTuitionPayment(payment))await applyDispute(dispute);
 }else if(job.event_type.startsWith('checkout.session.')){
  let session=await stripe.checkout.sessions.retrieve(job.object_id,{},opts);if(session.livemode!==live)throw new Error('session_environment_mismatch');
  const op=session.metadata?.gymindex_operation;if(!op)throw new Error('unmapped_session');
  const operation=await db.from('billing_operations').select('request,kind,target_id,external_id').eq('id',op).single();if(operation.error||operation.data.kind!=='tuition_checkout'||(operation.data.request as {account_id?:string}).account_id!==job.account_id){if(job.account_id!==platform)throw new Error('checkout_assignment_conflict');}
  const attempt=await db.from('payer_checkout_attempts').select('id').eq('id',op).maybeSingle();if(attempt.error)throw new Error('checkout_lookup_failed');
  if(connected&&(!attempt.data||!operation.data)||!connected&&attempt.data)throw Error('checkout_assignment_conflict');
  if(attempt.data&&operation.data){
   const contract=await db.from('student_contracts').select('cancellation_received_at,account_id,amount,billing_kind,enrolment_fee,stripe_customer_id').eq('id',operation.data.target_id).single();if(contract.error)throw new Error('contract_missing');
   const c=contract.data;
   if(c.account_id!==job.account_id)throw Error('checkout_assignment_conflict');
   verifiedSession(session,{external_id:operation.data.external_id,operation_id:op,amount:c.amount,enrolment_fee:c.enrolment_fee,interval:c.billing_kind,customer_id:c.stripe_customer_id},live);
   if(session.mode==='payment'&&session.status==='complete'){
    const payment=objectId(session.payment_intent);
    if(!payment||session.payment_status!=='paid')throw Error('unconfirmed_payment');
    await guard();
    const intent=await stripe.paymentIntents.retrieve(payment,{},opts);
    checkPayment(intent,session,live);
    await guard();
    done(await db.rpc('apply_connect_payment',{p_event:job.id,p_attempt:job.attempts,p_account:job.account_id,p_operation:op,p_session:session.id,p_customer:c.stripe_customer_id!,p_payment:payment,p_amount:intent.amount_received,p_paid:new Date(intent.created*1000).toISOString()}));
    await syncAdjustments(payment);
    return true;
   }
   if(contract.data.cancellation_received_at&&session.status==='open'){await guard();session=await stripe.checkout.sessions.expire(session.id,{},opts);}
  }
  if(attempt.data&&session.status!=='open'){await guard();done(await db.rpc('finish_payer_checkout',{p_operation:op,p_external:session.id,p_status:session.status==='complete'?'complete':'expired'}));}
  if(attempt.data&&session.status==='expired'){await guard();done(await db.rpc('finish_unstarted_cancellation',{p_event:job.id,p_attempt:job.attempts,p_account:job.account_id,p_operation:op}));}
  const sub=objectId(session.subscription);if(sub)return await subscription(sub)!==false;
 }else throw new Error('unsupported_event');
 return true;
 }catch(error){
  if(error instanceof Error&&error.message==='slice_exhausted'){
   done(await db.rpc('checkpoint_provider_event',{p_id:job.id,p_attempt:job.attempts,p_invoices:[...finishedInvoices],p_yield:true}));return false;
  }
  throw error;
 }
}

export function serviceDate(seconds:number,zone:string){if(!Number.isFinite(seconds)||seconds<=0)throw new Error('invalid_service_date');return new Intl.DateTimeFormat('sv-SE',{timeZone:zone}).format(new Date(seconds*1000));}

export function tuitionInvoiceLine(invoice:Stripe.Invoice,amount:number,enrolmentFee:number){
 const fee=invoice.billing_reason==='subscription_create'?enrolmentFee:0;
 const lines=invoice.lines.data;
 const line=lines.find(item=>item.parent?.subscription_item_details);
 const oneOff=lines.find(item=>item.parent?.invoice_item_details);
 if(invoice.lines.has_more||lines.length!==(fee?2:1)||!line||line.parent?.subscription_item_details?.proration||
  line.amount!==amount||fee&&(oneOff?.amount!==fee||oneOff.parent?.invoice_item_details?.proration)||
  invoice.amount_due!==amount+fee)throw Error('invoice_adjustment_requires_review');
 return line;
}
