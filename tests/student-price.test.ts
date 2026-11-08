import {test} from 'node:test';
import assert from 'node:assert/strict';
import {SquareSandbox} from '../src/lib/payments/square-sandbox.ts';
import {completeStudentPrice,type StudentPriceJob} from '../src/lib/payments/student-price.ts';
type TestAction={id?:string;type:string;new_plan_variation_id:string;effective_date?:string};
type TestCatalog={id:string;type:string;subscription_plan_variation_data:{subscription_plan_id:string;phases:Array<{ordinal:number;cadence:string;periods?:number;pricing:{type:string;price_money:{amount:number;currency:string}}}>}};

function harness(){
 const job:StudentPriceJob={id:'change-a',lease:'lease',contract_id:'student-a-contract',amount:5000,base_amount:7500,starts_on:'2026-12-08',ends_on:'2027-01-18',phases:[{amount:5000,periods:1},{amount:6694,periods:1},{amount:7500}],
  square_variation_id:null,square_action_id:null,submitted_at:null,cancel_requested_at:null,subscription:'subscription-a',customer:'customer-a',entity:'entity',merchant:'merchant',square_location:'location',plan:'plan',original_variation:'original',contract_start:'2026-11-08',today:'2026-11-08',environment:'sandbox',contract_cancelled:false,allowed_variations:[]};
 const sub={id:job.subscription,customer_id:job.customer,location_id:job.square_location,plan_variation_id:'original',start_date:job.contract_start,status:'ACTIVE',monthly_billing_anchor_date:8,actions:[] as TestAction[]};
 const requests:{path:string;method:string;body:Record<string,unknown>}[]=[],saved={...job};let catalog:TestCatalog|undefined,drop=false,wrongDate=false;
 const api=new SquareSandbox({environment:'sandbox',appEnv:'development',applicationId:'sandbox-test',merchantId:'merchant',locationId:'location',token:'fake'},async(url,init)=>{
  const path=new URL(String(url)).pathname,method=init?.method||'GET',body=JSON.parse(String(init?.body||'{}')) as {object:TestCatalog;new_plan_variation_id:string};requests.push({path,method,body});
  if(path.startsWith('/v2/merchants/'))return Response.json({merchant:{id:'merchant',country:'ES',status:'ACTIVE'}});
  if(path.startsWith('/v2/locations/'))return Response.json({location:{merchant_id:'merchant',currency:'EUR',status:'ACTIVE'}});
  if(path==='/v2/catalog/object'){catalog={...body.object,id:'unique-variation'};return Response.json({catalog_object:catalog});}
  if(path==='/v2/catalog/object/unique-variation')return Response.json({object:catalog});
  if(path.endsWith('/swap-plan')){
   sub.actions=[{id:'own-swap',type:'SWAP_PLAN',new_plan_variation_id:body.new_plan_variation_id,effective_date:wrongDate?'2026-12-07':job.starts_on}];
   if(drop){drop=false;throw new Error('lost_acknowledgement');}
   return Response.json({subscription:sub,actions:sub.actions});
  }
  if(method==='DELETE'&&path.endsWith('/actions/own-swap')){sub.actions=[];return Response.json({subscription:sub});}
  if(path==='/v2/subscriptions/subscription-a')return Response.json({subscription:sub});
  throw new Error('unexpected_test_request');
 });
 const steps:string[]=[];
 const step=async(name:string,value?:string)=>{steps.push(name);if(name==='variation')saved.square_variation_id=value!;if(name==='submitting')saved.submitted_at='2026-11-08T12:00:00Z';if(name==='confirmed')saved.square_action_id=value!;};
 return{api,job,saved,sub,requests,step,steps,drop:()=>{drop=true;},wrongDate:()=>{wrongDate=true;},catalog:()=>{assert.ok(catalog);return catalog;}};
}
test('individual Square price schedules only its own contract, preserves the anchor and validates every phase',async()=>{
 const h=harness();await completeStudentPrice(h.api,h.job,h.step);
 assert.deepEqual(h.steps,['variation','submitting','confirmed']);assert.equal(h.sub.plan_variation_id,'original');assert.equal(h.sub.start_date,'2026-11-08');assert.equal(h.saved.square_action_id,'own-swap');
 assert.equal(h.requests.filter(r=>r.path.endsWith('/swap-plan')).length,1);
 assert.equal(h.requests.filter(r=>r.path==='/v2/subscriptions'&&r.method==='POST').length,0);
 const phases=h.catalog().subscription_plan_variation_data.phases;assert.deepEqual(phases.map(p=>p.pricing.price_money.amount),[5000,6694,7500]);assert.equal(phases[2].periods,undefined);
});
test('a lost Square acknowledgement is recovered by the saved unique variation without a second swap',async()=>{
 const h=harness();h.drop();await assert.rejects(completeStudentPrice(h.api,h.job,h.step),/lost_acknowledgement/);
 await completeStudentPrice(h.api,{...h.saved},h.step);
 assert.equal(h.requests.filter(r=>r.path.endsWith('/swap-plan')).length,1);assert.equal(h.saved.square_action_id,'own-swap');
});
test('an uncertain submission with no evidence stays pending and is never blindly resubmitted',async()=>{
 const h=harness();await completeStudentPrice(h.api,h.job,h.step);h.sub.actions=[];
 await assert.rejects(completeStudentPrice(h.api,{...h.saved},h.step),/square_price_confirmation_pending/);
 assert.equal(h.requests.filter(r=>r.path.endsWith('/swap-plan')).length,1);
});
test('unrelated actions, a different pupil and a changed effective date cannot confirm this price',async()=>{
 for(const problem of ['action','customer','date'] as const){
  const h=harness();if(problem==='action')h.sub.actions=[{type:'SWAP_PLAN',new_plan_variation_id:'another-contract-variation'}];if(problem==='customer')h.sub.customer_id='customer-b';if(problem==='date')h.wrongDate();
  await assert.rejects(completeStudentPrice(h.api,h.job,h.step),/square_(price_action_conflict|subscription_mismatch|price_effective_date_mismatch)/);
  assert.ok(!h.steps.includes('confirmed'));
 }
});
test('canceling a scheduled individual price deletes only its own action and does not cancel the subscription',async()=>{
 const h=harness();await completeStudentPrice(h.api,h.job,h.step);
 await completeStudentPrice(h.api,{...h.saved,cancel_requested_at:'2026-11-09T12:00:00Z'},h.step);
 assert.equal(h.steps.at(-1),'cancelled');assert.equal(h.sub.actions.length,0);assert.equal(h.sub.plan_variation_id,'original');assert.equal(h.sub.status,'ACTIVE');
 assert.equal(h.requests.filter(r=>r.path.endsWith('/cancel')).length,0);
});
test('a changed catalog price and a too-late cancellation require review',async()=>{
 const h=harness();await completeStudentPrice(h.api,h.job,h.step);h.catalog().subscription_plan_variation_data.phases[0].pricing.price_money.amount=1;
 await assert.rejects(completeStudentPrice(h.api,{...h.saved},h.step),/square_price_catalog_mismatch/);
 await assert.rejects(completeStudentPrice(h.api,{...h.saved,cancel_requested_at:'2026-12-08T12:00:00Z',today:'2026-12-08'},h.step),/square_price_cancel_too_late/);
});
test('delayed recovery recognises the effective approved variation without changing the renewal calendar',async()=>{
 const h=harness();h.drop();await assert.rejects(completeStudentPrice(h.api,h.job,h.step));h.sub.actions=[];h.sub.plan_variation_id=h.saved.square_variation_id!;
 await completeStudentPrice(h.api,{...h.saved,today:'2026-12-09'},h.step);assert.equal(h.saved.square_action_id,'effective');assert.equal(h.requests.filter(r=>r.path.endsWith('/swap-plan')).length,1);
});
test('a late cancellation cannot erase historical prices merely because its pending action is gone',async()=>{
 const h=harness();await completeStudentPrice(h.api,h.job,h.step);h.sub.actions=[];
 await assert.rejects(completeStudentPrice(h.api,{...h.saved,today:'2026-12-09',cancel_requested_at:'2026-12-07T12:00:00Z'},h.step),/square_price_cancel_too_late/);
 assert.notEqual(h.steps.at(-1),'cancelled');
});
