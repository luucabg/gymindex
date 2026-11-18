type Money={amount:number;currency:string};
export type SquarePayment={id:string;location_id:string;order_id:string;customer_id?:string;status:string;amount_money:Money;created_at:string;updated_at?:string;refund_ids?:string[]};
export type SquareOrder={id:string;location_id:string;customer_id?:string;reference_id?:string;total_money:Money;tenders?:{payment_id?:string}[]};
export type SquareInvoice={id:string;subscription_id:string;location_id:string;order_id:string;status:string;timezone?:string;primary_recipient?:{customer_id?:string};sale_or_service_date?:string;payment_requests?:{due_date?:string;computed_amount_money?:Money}[]};
export type SquareSubscription={id:string;customer_id:string;location_id:string;plan_variation_id:string;start_date:string;status:string;timezone?:string;charged_through_date?:string;canceled_date?:string;invoice_ids?:string[];price_override_money?:Money;monthly_billing_anchor_date?:number};
export function nextSquareMonth(anchor:string,date:string){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(anchor)||!/^\d{4}-\d{2}-\d{2}$/.test(date))throw new Error('square_period_unverified');
 const [year,month,day]=anchor.split('-').map(Number),[y,m]=date.split('-').map(Number),offset=(y-year)*12+m-month;
 const boundary=(n:number)=>{const first=new Date(Date.UTC(year,month-1+n,1)),last=new Date(Date.UTC(first.getUTCFullYear(),first.getUTCMonth()+1,0)).getUTCDate();first.setUTCDate(Math.min(day,last));return first.toISOString().slice(0,10);};
 if(offset<0||offset>120||boundary(offset)!==date)throw new Error('square_period_unverified');return boundary(offset+1);
}

function matchesInvoicedPeriod(invoiceId:string,sub:SquareSubscription,end:string){
 const {invoice_ids:invoices,charged_through_date:through}=sub;
 if(!invoices||!through)return false;
 const laterInvoices=invoices.indexOf(invoiceId);
 if(laterInvoices<0||laterInvoices>120||laterInvoices!==invoices.lastIndexOf(invoiceId))return false;
 // Square lists the newest invoice first. Its invoiced-through date must agree
 // with the candidate period and the number of newer invoices.
 for(let i=0;i<laterInvoices;i++){
  if(end>=through)return false;
  end=nextSquareMonth(sub.start_date,end);
 }
 // Sandbox has also returned the next boundary itself. Both values identify
 // the same period; payment confirmation still comes from the completed tender.
 const lastDay=new Date(Date.parse(end+'T00:00:00Z')-86400000).toISOString().slice(0,10);
 return through===lastDay||through===end;
}

export function squareInvoiceDates(invoice:SquareInvoice,sub:SquareSubscription){
 if(invoice.subscription_id!==sub.id||invoice.location_id!==sub.location_id||invoice.primary_recipient?.customer_id!==sub.customer_id)throw new Error('square_invoice_mismatch');
 const requests=invoice.payment_requests;
 if(requests?.length!==1||requests[0].computed_amount_money?.currency!=='EUR')throw new Error('square_invoice_amount_mismatch');
 const due=requests[0].due_date;
 if(!due||!/^\d{4}-\d{2}-\d{2}$/.test(due)||(sub.monthly_billing_anchor_date&&sub.monthly_billing_anchor_date!==Number(sub.start_date.slice(-2))))throw new Error('square_period_unverified');
 // The invoice and subscription have independent timezones. Square Sandbox uses
 // UTC invoices even for a European subscription, so midnight can be the day before.
 // Match an unchanged monthly boundary without using the payment timestamp.
 const candidates:{start:string;end:string}[]=[];
 for(const shift of [-1,0,1]){
  const date:Date=new Date(due+'T00:00:00Z');date.setUTCDate(date.getUTCDate()+shift);const start:string=date.toISOString().slice(0,10);
  let end:string;
  try{end=nextSquareMonth(sub.start_date,start);}catch{continue;}
  if(invoice.sale_or_service_date&&invoice.sale_or_service_date!==start)continue;
  // A due date already on the unchanged calendar anchor is authoritative too.
  // Sandbox invoices generated after UTC midnight retain this date instead of
  // the previous UTC date observed for invoices generated before midnight.
  if(start===due){candidates.push({start,end});continue;}
  if(!sub.timezone||!invoice.timezone)continue;
  const midnight=Date.parse(start+'T00:00:00Z');let instant=midnight;
  const formatter=new Intl.DateTimeFormat('en-GB',{timeZone:sub.timezone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
  for(let n=0;n<3;n++){const p=Object.fromEntries(formatter.formatToParts(new Date(instant)).map(p=>[p.type,p.value]));const local=Date.parse(`${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}:${p.second}Z`);instant+=midnight-local;}
  const matchesLocalMidnight=new Intl.DateTimeFormat('sv-SE',{timeZone:invoice.timezone}).format(new Date(instant))===due;
  if(matchesLocalMidnight){candidates.push({start,end});continue;}
  // A renewal can retain the old UTC billing slot after a clock change.
  if(shift===1&&start!==sub.start_date&&invoice.timezone==='UTC'&&sub.timezone!=='UTC'&&matchesInvoicedPeriod(invoice.id,sub,end))candidates.push({start,end});
 }
 if(candidates.length!==1)throw new Error('square_period_unverified');
 return{...candidates[0],due};
}
export function squareInvoicePeriod(invoice:SquareInvoice,sub:SquareSubscription,amount:number,enrolmentFee=0){
 const period=squareInvoiceDates(invoice,sub);
 if(invoice.payment_requests![0].computed_amount_money!.amount!==amount+(period.start===sub.start_date?enrolmentFee:0))throw new Error('square_invoice_amount_mismatch');
 return period;
}
export function squarePaymentEvidence(payment:SquarePayment,order:SquareOrder,customer:string){
 if(!payment.id||payment.location_id!==order.location_id||payment.order_id!==order.id||payment.customer_id!==customer||payment.amount_money?.currency!=='EUR'||!Number.isSafeInteger(payment.amount_money.amount)||payment.amount_money.amount<=0||!Number.isFinite(Date.parse(payment.created_at)))throw new Error('square_payment_mismatch');
 return payment.status==='COMPLETED'?{id:payment.id,amount:payment.amount_money.amount,paid_at:payment.created_at}:null;
}
export const squareEventTypes=new Set(['subscription.created','subscription.updated','invoice.created','invoice.updated','invoice.payment_made','invoice.scheduled_charge_failed','invoice.refunded','invoice.canceled','payment.created','payment.updated','refund.created','refund.updated','dispute.created','dispute.state.updated','oauth.authorization.revoked']);
export function squareEventEnvelope(value:unknown){
 const event=value as {event_id?:unknown;merchant_id?:unknown;type?:unknown;data?:{id?:unknown;type?:unknown}};
 if(!event||typeof event!=='object'||typeof event.type!=='string'||typeof event.event_id!=='string'||typeof event.merchant_id!=='string'||typeof event.data?.id!=='string'||[event.event_id,event.merchant_id,event.data.id].some(v=>v.length<1||v.length>192))throw new Error('invalid_square_event');
 if(!squareEventTypes.has(event.type))return null;
 return{event:event.event_id,merchant:event.merchant_id,type:event.type,object:event.data.id};
}
