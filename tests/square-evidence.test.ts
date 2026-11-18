import test from 'node:test';
import assert from 'node:assert/strict';
import {squareInvoicePeriod,squarePaymentEvidence,type SquareInvoice,type SquareSubscription} from '../src/lib/payments/square-evidence.ts';
const sub:SquareSubscription={id:'subscription',customer_id:'customer',location_id:'location',plan_variation_id:'variation',start_date:'2026-10-17',monthly_billing_anchor_date:17,status:'ACTIVE',timezone:'Europe/Dublin'};
const invoice:SquareInvoice={id:'invoice',subscription_id:'subscription',location_id:'location',order_id:'order',status:'PAID',timezone:'UTC',primary_recipient:{customer_id:'customer'},payment_requests:[{due_date:'2026-10-16',computed_amount_money:{amount:7500,currency:'EUR'}}]};
test('Square UTC invoice preserves the European monthly service boundary',()=>{
 assert.deepEqual(squareInvoicePeriod(invoice,sub,7500),{start:'2026-10-17',end:'2026-11-17',due:'2026-10-16'});
 // Actual Ireland Sandbox invoice created after UTC midnight kept the anchor day.
 assert.deepEqual(squareInvoicePeriod({...invoice,payment_requests:[{...invoice.payment_requests![0],due_date:'2026-10-17'}]},sub,7500),{start:'2026-10-17',end:'2026-11-17',due:'2026-10-17'});
 assert.deepEqual(squareInvoicePeriod({...invoice,payment_requests:[{...invoice.payment_requests![0],due_date:'2026-11-17'}]},sub,7500),{start:'2026-11-17',end:'2026-12-17',due:'2026-11-17'});
 assert.throws(()=>squareInvoicePeriod({...invoice,subscription_id:'other-child'},sub,7500),/mismatch/);
 assert.throws(()=>squareInvoicePeriod(invoice,{...sub,monthly_billing_anchor_date:20},7500),/unverified/);
 assert.throws(()=>squareInvoicePeriod({...invoice,payment_requests:[{...invoice.payment_requests![0],due_date:'2026-10-20'}]},sub,7500),/unverified/);
});

test('Dublin Sandbox renewal preserves the monthly boundary after the clocks go back',()=>{
 const renewal={...invoice,id:'november',payment_requests:[{due_date:'2026-11-17',computed_amount_money:{amount:1200,currency:'EUR'}}]};
 const subscription={...sub,start_date:'2026-10-18',monthly_billing_anchor_date:18,invoice_ids:['november','october'],charged_through_date:'2026-12-18'};
 const period={start:'2026-11-18',end:'2026-12-18',due:'2026-11-17'};
 assert.deepEqual(squareInvoicePeriod(renewal,subscription,1200),period);
 // The API reference expresses the billed-through marker as the last service day.
 assert.deepEqual(squareInvoicePeriod(renewal,{...subscription,charged_through_date:'2026-12-17'},1200),period);
 // A delayed notification can arrive after Square has invoiced a newer period.
 assert.deepEqual(squareInvoicePeriod(renewal,{...subscription,invoice_ids:['december','november','october'],charged_through_date:'2027-01-18'},1200),period);
 assert.throws(()=>squareInvoicePeriod(renewal,{...subscription,invoice_ids:['other','october']},1200),/unverified/);
 assert.throws(()=>squareInvoicePeriod(renewal,{...subscription,invoice_ids:['october','november']},1200),/unverified/);
 assert.throws(()=>squareInvoicePeriod(renewal,{...subscription,charged_through_date:'2026-11-18'},1200),/unverified/);
 assert.throws(()=>squareInvoicePeriod(renewal,{...subscription,charged_through_date:'2026-12-16'},1200),/unverified/);
 assert.throws(()=>squareInvoicePeriod({...renewal,sale_or_service_date:'2026-11-17'},subscription,1200),/unverified/);
 assert.throws(()=>squareInvoicePeriod({...renewal,payment_requests:[{...renewal.payment_requests[0],due_date:'2026-11-16'}]},subscription,1200),/unverified/);
});

test('only matching completed provider payments confer paid evidence',()=>{
 const order={id:'order',location_id:'location',total_money:{amount:7500,currency:'EUR'}};
 const p={id:'payment',order_id:'order',location_id:'location',customer_id:'customer',status:'PENDING',amount_money:{amount:7500,currency:'EUR'},created_at:'2026-10-16T23:21:20Z'};
 assert.equal(squarePaymentEvidence(p,order,'customer'),null);
 assert.equal(squarePaymentEvidence({...p,status:'FAILED'},order,'customer'),null);
 assert.equal(squarePaymentEvidence({...p,status:'COMPLETED'},order,'customer')?.amount,7500);
 assert.throws(()=>squarePaymentEvidence({...p,customer_id:'other-child'},order,'customer'),/mismatch/);
});

test('enrolment applies only to the initial anchored invoice, including month end in Madrid and Dublin',()=>{
 for(const timezone of ['Europe/Madrid','Europe/Dublin']){
  const s={...sub,timezone,start_date:'2026-01-31',monthly_billing_anchor_date:31};
  const bill=(date:string,amount:number)=>({...invoice,payment_requests:[{due_date:date,computed_amount_money:{amount,currency:'EUR'}}]});
  assert.deepEqual(squareInvoicePeriod(bill('2026-01-31',10500),s,7500,3000),{start:'2026-01-31',end:'2026-02-28',due:'2026-01-31'});
  assert.deepEqual(squareInvoicePeriod(bill('2026-02-28',7500),s,7500,3000),{start:'2026-02-28',end:'2026-03-31',due:'2026-02-28'});
  assert.throws(()=>squareInvoicePeriod(bill('2026-01-31',7500),s,7500,3000),/amount_mismatch/);
  assert.throws(()=>squareInvoicePeriod(bill('2026-02-28',10500),s,7500,3000),/amount_mismatch/);
 }
});
