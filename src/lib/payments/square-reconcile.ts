import type {SupabaseClient} from '@supabase/supabase-js';
import type {Database} from '../db/database.types.ts';
import type {SquareClient} from './square-sandbox.ts';
import {nextSquareMonth,squareInvoiceDates,squareInvoicePeriod,squarePaymentEvidence,type SquareInvoice,type SquareOrder,type SquarePayment,type SquareSubscription} from './square-evidence.ts';
type Job=Database['public']['Tables']['provider_events']['Row'];
type Binding=Database['public']['Tables']['square_contracts']['Row'];
const done=(r:{error:unknown})=>{if(r.error)throw new Error('square_reconciliation_failed');};

export async function reconcileSquareEvent(db:SupabaseClient<Database>,connect:(entity:string,location:string)=>Promise<SquareClient>,job:Job,deadline=Date.now()+35000){
 if(job.provider!=='square'||!['sandbox','live'].includes(job.environment))throw new Error('wrong_provider');
 const connection=await db.from('square_connections').select('*').eq('merchant_id',job.account_id).eq('environment',job.environment).single();
 if(connection.error||!connection.data)throw new Error('square_connection_missing');
 if(connection.data.environment!==job.environment)throw new Error('square_environment_mismatch');
 if(job.event_type==='oauth.authorization.revoked'){
  done(await db.rpc('mark_square_revoked',{p_event:job.id,p_attempt:job.attempts}));return true;
 }
 const location=(connection.data.locations as {id:string}[])[0]?.id;
 if(!location)throw new Error('square_location_missing');
 const contexts=new Map<string,Promise<SquareClient>>();
 const context=(entity:string,loc:string)=>{const key=entity+':'+loc;let result=contexts.get(key);if(!result){result=connect(entity,loc);contexts.set(key,result);}return result;};
 let api=await context(connection.data.billing_entity_id,location);
 if(api.environment!==job.environment)throw new Error('square_environment_mismatch');
 if(job.event_type==='gymindex.square.disputes'){
  const cursor=(job.checkpoint as {cursor?:string}).cursor;
  const page=await api.disputes(cursor);
  const disputes=page.disputes??[];
  if(!Array.isArray(disputes)||disputes.length>20)throw new Error('square_dispute_page_invalid');
  for(const dispute of disputes){
   const known=await db.from('square_resource_links').select('contract_id').eq('merchant_id',job.account_id).eq('kind','payment').eq('external_id',dispute.disputed_payment?.payment_id||'').maybeSingle();done(known);
   if(known.data)done(await db.rpc('ingest_square_event',{p_merchant:job.account_id,p_event:`poll:${dispute.id}:${dispute.updated_at}`,p_type:'dispute.state.updated',p_object:dispute.id}));
  }
  if(page.cursor){if(page.cursor===cursor)throw new Error('square_cursor_repeated');done(await db.rpc('checkpoint_square_disputes',{p_event:job.id,p_attempt:job.attempts,p_cursor:page.cursor}));return false;}
  return true;
 }
 const bindingFor=async(kind:'subscription'|'order'|'payment',id:string,payment?:SquarePayment)=>{
  const link=await db.from('square_resource_links').select('contract_id').eq('merchant_id',job.account_id).eq('kind',kind).eq('external_id',id).maybeSingle();done(link);
  if(link.data)return link.data.contract_id;
  // Contracts are committed before any provider request. A missing mapping for
  // a known contract can be a webhook race and must still retry. Only an exact
  // provider customer reference to an absent contract identifies another environment.
  const resource=await api.resourceReference(kind,id);
  const customerId=resource.customer_id||(kind==='order'&&payment?.order_id===id&&payment.location_id===resource.location_id?payment.customer_id:null);
  if(!customerId)throw new Error('square_unmapped_resource');
  const customer=await api.customer(customerId);
  if(customer?.id!==customerId||! /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/.test(customer.reference_id||''))throw new Error('square_unmapped_resource');
  const outside=await db.rpc('record_square_external_event',{p_event:job.id,p_attempt:job.attempts,p_contract:customer.reference_id,p_customer:customer.id,p_kind:kind,p_resource:id});
  if(outside.error||outside.data!==true)throw new Error('square_unmapped_resource');
  return null;
 };
 let contractId:string|null;
 if(job.event_type==='gymindex.square.contract')contractId=job.object_id;
 else if(job.event_type.startsWith('subscription.'))contractId=await bindingFor('subscription',job.object_id);
 else if(job.event_type.startsWith('invoice.')){const invoice:SquareInvoice=await api.invoice(job.object_id);contractId=await bindingFor('subscription',invoice.subscription_id);}
 else if(job.event_type.startsWith('payment.')){const payment:SquarePayment=await api.payment(job.object_id);contractId=await bindingFor('order',payment.order_id,payment);}
 else if(job.event_type.startsWith('refund.')){const refund=await api.refund(job.object_id);contractId=await bindingFor('payment',refund.payment_id);}
 else if(job.event_type.startsWith('dispute.')){const dispute=await api.dispute(job.object_id);contractId=await bindingFor('payment',dispute.disputed_payment?.payment_id);}
 else throw new Error('unsupported_square_event');
 if(contractId===null)return true;
 const [br,cr]=await Promise.all([db.from('square_contracts').select('*').eq('contract_id',contractId).eq('merchant_id',job.account_id).single(),db.from('student_contracts').select('*').eq('id',contractId).eq('provider','square').single()]);
 done(br);done(cr);if(!br.data||!cr.data)throw new Error('square_contract_mismatch');const b:Binding=br.data,c=cr.data;
 if(c.account_id!==`square:${job.environment}:${job.account_id}`)throw new Error('square_environment_mismatch');
 api=await context(b.billing_entity_id,b.square_location_id);
 if(api.environment!==job.environment)throw new Error('square_environment_mismatch');
 const bind=async(kind:string,id:string)=>{if(!id)throw new Error('square_resource_missing');done(await db.rpc('bind_square_resource',{p_event:job.id,p_attempt:job.attempts,p_contract:c.id,p_kind:kind,p_external:id}));};
 const adjustments=async(payment:SquarePayment)=>{
  if((payment.refund_ids?.length||0)>50)throw new Error('square_adjustment_limit');
  for(const id of payment.refund_ids||[]){
   const refund=await api.refund(id);
   if(refund.payment_id!==payment.id||refund.amount_money?.currency!=='EUR'||refund.location_id!==b.square_location_id)throw new Error('square_refund_mismatch');
   done(await db.rpc('apply_square_adjustment',{p_event:job.id,p_attempt:job.attempts,p_merchant:b.merchant_id,p_payment:payment.id,p_external:refund.id,p_amount:refund.amount_money.amount,p_kind:'refund',p_status:refund.status}));
  }
 };
 const syncPeriod=async(id:string,period:{start:string|null;end:string|null;due:string},invoice?:SquareInvoice,expectedAmount?:number)=>{
  const amount=expectedAmount??c.amount+(period.start===c.starts_on?(c.enrolment_fee??0):0);
  if(typeof amount!=='number'||!Number.isSafeInteger(amount)||amount<100)throw new Error('square_invoice_amount_mismatch');
  const order:SquareOrder=await api.order(invoice?invoice.order_id:id);
  // Subscription invoice orders can omit customer_id. Their authoritative
  // subscription and invoice recipient were already matched to this contract.
  if(order.location_id!==b.square_location_id||((!invoice||order.customer_id)&&order.customer_id!==b.customer_id)||order.total_money?.amount!==amount||order.total_money.currency!=='EUR'||(order.tenders?.length||0)>50)throw new Error('square_order_mismatch');
  await bind('order',order.id);if(invoice)await bind('invoice',invoice.id);
  const payments:SquarePayment[]=[],receipts:{id:string;amount:number;paid_at:string}[]=[];
  const ids=new Set([...(order.tenders||[]).map(t=>t.payment_id).filter((s):s is string=>Boolean(s)),...(!invoice&&b.payment_id?[b.payment_id]:[])]);
  for(const paymentId of ids){
   const payment:SquarePayment=await api.payment(paymentId),receipt=squarePaymentEvidence(payment,order,b.customer_id!);
   if(receipt){await bind('payment',payment.id);receipts.push(receipt);payments.push(payment);}
  }
  const total=receipts.reduce((n,r)=>n+r.amount,0);
  if(total>amount)throw new Error('square_payment_amount_mismatch');
  const state=total===amount?'confirmed':invoice?.status==='PAYMENT_PENDING'?'processing':invoice?.status==='FAILED'?'failed':'open';
  done(await db.rpc('apply_square_period',{p_event:job.id,p_attempt:job.attempts,p_contract:c.id,p_invoice:id,p_amount:amount,p_due:period.due,p_start:period.start,p_end:period.end,p_state:state,p_voided:invoice?.status==='CANCELED',p_payments:receipts}));
  for(const payment of payments)await adjustments(payment);
 };
 let sub:SquareSubscription|undefined;
 if(b.subscription_id){
  sub=await api.subscription(b.subscription_id);
  const prices=await db.from('student_price_changes').select('square_variation_id,starts_on').eq('contract_id',c.id).not('confirmed_at','is',null).neq('status','cancelled');done(prices);
  const ownVariation=prices.data?.some(p=>p.square_variation_id===sub?.plan_variation_id);
  if(!sub||sub.id!==b.subscription_id||sub.customer_id!==b.customer_id||sub.location_id!==b.square_location_id||(!ownVariation&&sub.plan_variation_id!==b.variation_id)||sub.start_date!==c.starts_on||(sub.price_override_money&&(ownVariation||sub.price_override_money.amount!==c.amount)))throw new Error('square_subscription_mismatch');
  if(c.cancellation_received_at&&!sub.canceled_date&&!['CANCELED','DEACTIVATED'].includes(sub.status)){
   // This API ends renewal at the current cycle; paid coverage is kept in our ledger.
   done(await db.rpc('guard_square_event',{p_event:job.id,p_attempt:job.attempts,p_merchant:job.account_id}));
   const result=await api.cancelAtPeriodEnd(sub.id);sub=result.subscription;
   if(!sub?.canceled_date)throw new Error('square_cancellation_unconfirmed');
  }
  const ids=sub.invoice_ids||[];if(ids.length>1200)throw new Error('square_invoice_limit');
  const completed=new Set<string>((job.checkpoint as {invoices?:string[]})?.invoices||[]);
  for(const id of ids){
   if(completed.has(id))continue;
   if(Date.now()>deadline-5000){done(await db.rpc('checkpoint_provider_event',{p_id:job.id,p_attempt:job.attempts,p_invoices:[...completed],p_yield:true}));return false;}
   const invoice:SquareInvoice=await api.invoice(id),dates=squareInvoiceDates(invoice,sub);
   // Ordinary memberships retain the original constant-price path. Only an
   // actual individual rule needs an extra authoritative price lookup.
   let amount=c.amount+(dates.start===c.starts_on?(c.enrolment_fee??0):0);
   if(prices.data?.length){const expected=await db.rpc('student_period_price',{p_contract:c.id,p_start:dates.start,p_end:dates.end});done(expected);if(!expected.data)throw new Error('square_invoice_amount_mismatch');amount=expected.data;}
   const period=squareInvoicePeriod(invoice,sub,amount);
   await syncPeriod(id,period,invoice,amount);completed.add(id);
   done(await db.rpc('checkpoint_provider_event',{p_id:job.id,p_attempt:job.attempts,p_invoices:[...completed]}));
  }
 }else if(b.order_id&&b.payment_id){
  if(!c.starts_on)throw new Error('square_period_unverified');
  await syncPeriod(b.order_id,{start:c.billing_kind==='enrolment'?null:c.starts_on,end:c.billing_kind==='enrolment'?null:nextSquareMonth(c.starts_on,c.starts_on),due:c.starts_on});
 }else throw new Error('square_checkout_incomplete');
 if(job.event_type.startsWith('dispute.')){
  const dispute=await api.dispute(job.object_id);
  if(dispute.location_id!==b.square_location_id||dispute.amount_money?.currency!=='EUR'||await bindingFor('payment',dispute.disputed_payment?.payment_id)!==c.id)throw new Error('square_dispute_mismatch');
  const state=dispute.state==='WON'?'won':['LOST','ACCEPTED'].includes(dispute.state)?'lost':'open';
  done(await db.rpc('apply_square_adjustment',{p_event:job.id,p_attempt:job.attempts,p_merchant:b.merchant_id,p_payment:dispute.disputed_payment.payment_id,p_external:dispute.id,p_amount:dispute.amount_money.amount,p_kind:'dispute',p_status:state}));
 }
 const latest=await db.from('dues').select('service_period_end').eq('contract_id',c.id).eq('voided',false).not('service_period_end','is',null).order('service_period_end',{ascending:false}).limit(1).maybeSingle();done(latest);
 done(await db.rpc('apply_square_sync',{p_event:job.id,p_attempt:job.attempts,p_contract:c.id,p_status:sub?.status||'COMPLETED',p_end:latest.data?.service_period_end||null,p_cancel:sub?.canceled_date||null}));
 return true;
}
