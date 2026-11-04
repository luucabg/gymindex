import test from 'node:test';
import assert from 'node:assert/strict';
import {SquareSandbox,squareDeadlineTransport} from '../src/lib/payments/square-sandbox.ts';
import {completeSquareJourney,recoverCancelledSquareJourney,type SquareCheckoutRequest} from '../src/lib/payments/square-journey.ts';
function harness(){
 const resources=new Map<string,unknown>(),requests:{path:string;body:Record<string,unknown>}[]=[];let drop=false,rejectDate=false,rejectVerification=false;
 const transport:typeof fetch=async(url,init)=>{
  const path=new URL(String(url)).pathname,b=JSON.parse(String(init?.body||'{}'));requests.push({path,body:b});
  if(path.startsWith('/v2/merchants/'))return Response.json({merchant:{id:'test-merchant',country:'ES',status:'ACTIVE'}});
  if(path.startsWith('/v2/locations/'))return Response.json({location:{merchant_id:'test-merchant',currency:'EUR',status:'ACTIVE'}});
  if(path==='/v2/cards'&&rejectVerification)return Response.json({errors:[{code:'CARD_DECLINED_VERIFICATION_REQUIRED'}]},{status:400});
  if(path==='/v2/subscriptions/search')return Response.json({subscriptions:[...resources.values()].flatMap(value=>{const sub=(value as {subscription?:unknown}).subscription;return sub?[sub]:[];})});
  if(path==='/v2/subscriptions'&&rejectDate)return Response.json({errors:[{code:'INVALID_DATE'}]},{status:400});
  const key=String(b.idempotency_key),id='test-'+key;
  if(!resources.has(key)){
   const value=path==='/v2/customers'?{customer:{id,reference_id:b.reference_id}}:path==='/v2/cards'?{card:{id,customer_id:b.card.customer_id}}:path==='/v2/catalog/object'?{catalog_object:{id,type:b.object.type}}:path==='/v2/subscriptions'?{subscription:{...b,id}}:path==='/v2/orders'?{order:{...b.order,id}}:{payment:{...b,id}};
   resources.set(key,value);
  }
  if(path==='/v2/subscriptions'&&drop){drop=false;throw new Error('synthetic lost response after provider commit');}
  return Response.json(resources.get(key));
 };
 const square=new SquareSandbox({environment:'sandbox',appEnv:'development',applicationId:'sandbox-test',merchantId:'test-merchant',locationId:'test-location',token:'synthetic'},transport);
 return{square,requests,resources,dropNext:()=>{drop=true;},rejectDatedRetry:()=>{rejectDate=true;},rejectCardVerification:()=>{rejectVerification=true;}};
}
test('Square batch deadline bounds all requests and stops expired jobs before transport',async()=>{
 let calls=0;
 const fake:typeof fetch=async()=>{calls++;return Response.json({});};
 await assert.rejects(squareDeadlineTransport(Date.now()-1,fake)('https://example.test'),/time_budget/);assert.equal(calls,0);
 const stalled:typeof fetch=async(_url,init)=>new Promise((_resolve,reject)=>{
  const keepAlive=setTimeout(()=>reject(new Error('Test transport was not cancelled')),1000);
  init!.signal!.addEventListener('abort',()=>{clearTimeout(keepAlive);reject(init!.signal!.reason);},{once:true});
 });
 await assert.rejects(squareDeadlineTransport(Date.now()+30,stalled)('https://example.test'),/time_budget/);
});
function request(id:string,kind:SquareCheckoutRequest['kind']='month'):SquareCheckoutRequest{return{operation:id,lease:'test',contract:'contract-'+id,entity:'entity',merchant:'test-merchant',location:'test-location',name:'Synthetic parent',email:'same-parent@example.test',amount:12000,currency:'EUR',plan:'Monthly',kind,start:'2026-10-17',bindings:{customer_id:null,card_id:null,plan_id:null,variation_id:null,subscription_id:null,order_id:null,payment_id:null}};}

test('unapproved payer validation makes no Square requests',async()=>{
 const h=harness(),r=request('preflight');r.email='unapproved@example.org';
 await assert.rejects(completeSquareJourney(h.square,r,'cnon:synthetic',async()=>{}),/synthetic_payer_required/);
 assert.equal(h.requests.length,0);
});

test('failed buyer verification is a definitive card rejection before any subscription or payment',async()=>{
 const h=harness(),r=request('verification-rejected');h.rejectCardVerification();
 await assert.rejects(completeSquareJourney(h.square,r,'cnon:verification-failed',async()=>{}),/^Error: square_card_declined$/);
 assert.ok(r.bindings.customer_id);assert.equal(r.bindings.card_id,null);assert.equal(r.bindings.subscription_id,null);assert.equal(r.bindings.payment_id,null);
 assert.equal(h.requests.filter(x=>x.path==='/v2/cards').length,1);
 assert.ok(!h.requests.some(x=>['/v2/subscriptions','/v2/payments'].includes(x.path)));
});
test('synthetic transport: two children with the same payer and amount retain separate subscriptions',async()=>{
 const h=harness(),a=request('child-a'),b=request('child-b');
 await completeSquareJourney(h.square,a,'cnon:synthetic',async()=>{});await completeSquareJourney(h.square,b,'cnon:synthetic',async()=>{});
 assert.notEqual(a.bindings.subscription_id,b.bindings.subscription_id);
 const customers=h.requests.filter(r=>r.path==='/v2/customers');assert.equal(customers[0].body.email_address,customers[1].body.email_address);assert.notEqual(customers[0].body.reference_id,customers[1].body.reference_id);
});
test('synthetic transport: a prepaid student stores a card with the exact future monthly start and no immediate payment',async()=>{
 for(const timezone of ['Europe/Madrid','Europe/Dublin']){
  const h=harness(),r={...request('prepaid-'+timezone),amount:7500,start:'2030-01-31',timezone};
  await completeSquareJourney(h.square,r,'cnon:synthetic',async()=>{});
  const subscription=h.requests.find(x=>x.path==='/v2/subscriptions')!.body;
  assert.equal(subscription.start_date,'2030-01-31');assert.equal(subscription.timezone,timezone);
  assert.ok(r.bindings.card_id);assert.equal(r.bindings.payment_id,null);
  assert.equal(h.requests.filter(x=>x.path==='/v2/payments'||x.path==='/v2/orders').length,0);
  assert.equal(subscription.monthly_billing_anchor_date,undefined);
 }
});
test('synthetic transport: lost response replays the exact subscription request, without a second subscription',async()=>{
 const h=harness(),r=request('retry');h.dropNext();
 await assert.rejects(completeSquareJourney(h.square,r,'cnon:original',async()=>{}),/lost response/);
 const before=h.resources.size;await completeSquareJourney(h.square,r,'cnon:original',async()=>{});
 assert.equal(h.resources.size,before);const subs=h.requests.filter(x=>x.path==='/v2/subscriptions');assert.deepEqual(subs[0].body,subs[1].body);
});

test('a dated retry recovers the existing subscription after a lost response without changing the request',async()=>{
 const h=harness(),r={...request('dated-retry'),timezone:'Europe/Madrid'};h.dropNext();
 await assert.rejects(completeSquareJourney(h.square,r,'cnon:original',async()=>{}),/lost response/);
 const before=h.resources.size;h.rejectDatedRetry();
 await completeSquareJourney(h.square,r,'cnon:original',async()=>{});
 assert.equal(h.resources.size,before);assert.ok(r.bindings.subscription_id);
 const requests=h.requests.filter(x=>x.path==='/v2/subscriptions');assert.equal(requests.length,2);assert.deepEqual(requests[0].body,requests[1].body);
 assert.equal(h.requests.filter(x=>x.path==='/v2/subscriptions/search').length,1);
 assert.equal(h.requests.filter(x=>x.path==='/v2/payments').length,0);
});

test('dated recovery rejects ambiguous, different-child and changed-calendar subscriptions without replacing them',async()=>{
 for(const mismatch of ['customer_id','location_id','plan_variation_id','start_date','timezone','ambiguous','paginated','missing']){
  const h=harness(),r={...request('dated-'+mismatch),timezone:'Europe/Madrid'};h.dropNext();
  await assert.rejects(completeSquareJourney(h.square,r,'cnon:original',async()=>{}),/lost response/);h.rejectDatedRetry();
  const existing=[...h.resources.values()].find(value=>(value as {subscription?:unknown}).subscription) as {subscription:Record<string,unknown>};
  h.square.subscriptionsForCustomer=async()=>({subscriptions:mismatch==='missing'?[]:mismatch==='ambiguous'?[existing.subscription,existing.subscription]:[{...existing.subscription,...(!['paginated'].includes(mismatch)?{[mismatch]:'different'}:{})}],...(mismatch==='paginated'?{cursor:'next'}:{})});
  const count=h.resources.size;await assert.rejects(completeSquareJourney(h.square,r,'cnon:original',async()=>{}),/requires_review/);
  assert.equal(r.bindings.subscription_id,null);assert.equal(h.resources.size,count);
  assert.equal(h.requests.filter(x=>x.path==='/v2/subscriptions').length,2);
 }
});
test('synthetic transport: one-off month and enrolment create a payment, never a subscription',async()=>{
 for(const kind of ['once','enrolment'] as const){const h=harness(),r=request(kind,kind);r.flow='direct';await completeSquareJourney(h.square,r,'cnon:synthetic',async()=>{});assert.ok(r.bindings.payment_id);assert.equal(r.bindings.subscription_id,null);assert.ok(!h.requests.some(x=>['/v2/subscriptions','/v2/cards'].includes(x.path)));}
});
test('cancelled checkout recovery only reads an exactly bound customer and variation',async()=>{
 const h=harness(),r=request('cancelled');r.cancelled=true;r.bindings.customer_id='known-customer';r.bindings.variation_id='known-variation';
 h.square.subscriptionsForCustomer=async customer=>{assert.equal(customer,'known-customer');return{subscriptions:[{id:'existing',customer_id:customer,plan_variation_id:'known-variation',location_id:r.location,start_date:r.start}]};};
 const saved:string[]=[];await recoverCancelledSquareJourney(h.square,r,async(kind,id)=>{saved.push(kind+':'+id);});
 assert.deepEqual(saved,['subscription:existing']);assert.ok(h.requests.every(x=>!['/v2/subscriptions','/v2/payments','/v2/cards'].includes(x.path)));
 h.square.subscriptionsForCustomer=async()=>({subscriptions:[]});await assert.rejects(recoverCancelledSquareJourney(h.square,r,async()=>{}),/requires_review/);
});

test('synthetic transport: enrolment uses one initial phase and one recurring phase, with retry-safe subscription',async()=>{
 const h=harness(),r={...request('with-enrolment'),amount:7500,enrolment_fee:3000};h.dropNext();
 await assert.rejects(completeSquareJourney(h.square,r,'cnon:original',async()=>{}),/lost response/);
 const count=h.resources.size;await completeSquareJourney(h.square,r,'cnon:original',async()=>{});assert.equal(h.resources.size,count);
 const variation=h.requests.find(x=>x.path==='/v2/catalog/object'&&(x.body.object as {type:string}).type==='SUBSCRIPTION_PLAN_VARIATION')!.body.object as {subscription_plan_variation_data:{phases:unknown[]}};
 assert.deepEqual(variation.subscription_plan_variation_data.phases,[{cadence:'MONTHLY',ordinal:0,periods:1,pricing:{type:'STATIC',price_money:{amount:10500,currency:'EUR'}}},{cadence:'MONTHLY',ordinal:1,pricing:{type:'STATIC',price_money:{amount:7500,currency:'EUR'}}}]);
 assert.equal(h.requests.filter(x=>x.path==='/v2/payments').length,0);
 const invalid={...request('bad-fee','once'),enrolment_fee:3000};await assert.rejects(completeSquareJourney(h.square,invalid,'cnon:original',async()=>{}),/invalid_enrolment_fee/);
});
