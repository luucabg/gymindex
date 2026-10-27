import type {SquareClient} from './square-sandbox.ts';
import type {SquareSubscription} from './square-evidence.ts';
import {squareSandboxMailRecipients} from './staging-policy.mjs';
import {liveSquareCandidateReady,type SquareEnvironment} from './square-environment.ts';
export type SquareBindings={customer_id:string|null;card_id:string|null;plan_id:string|null;variation_id:string|null;subscription_id:string|null;order_id:string|null;payment_id:string|null};
export type SquareCheckoutRequest={environment?:SquareEnvironment;operation:string;lease:string;contract:string;entity:string;merchant:string;location:string;name:string;email:string;amount:number;enrolment_fee?:number;currency:string;plan:string;kind:'month'|'once'|'enrolment';start:string;timezone?:string;flow?:'direct';cancelled?:boolean;bindings:SquareBindings};
type Step='customer'|'card'|'plan'|'variation'|'subscription'|'order'|'payment';
// The caller persists each result before the next side effect. Replaying a lost response
// uses the same operation, payload and provider idempotency key, never a contact search.
export function validateSquareJourney(r:SquareCheckoutRequest,env:NodeJS.ProcessEnv=process.env){
 if((r.environment||'sandbox')==='live'){
  // Preflight only. The caller still requires the closed runtime and DB gates.
  if(!liveSquareCandidateReady(env)||!/^\S+@\S+\.\S+$/.test(r.email))throw new Error('square_environment_mismatch');
 }else if(!r.email?.endsWith('@example.test')&&!squareSandboxMailRecipients(env).includes(r.email))throw new Error('square_synthetic_payer_required');
 if(!Number.isSafeInteger(r.amount)||r.amount<100||r.amount>10000000||r.currency!=='EUR')throw new Error('square_invalid_amount');
 const fee=r.enrolment_fee??0;
 if(!Number.isSafeInteger(fee)||fee<0||fee>1000000||(fee>0&&r.kind!=='month')||r.amount+fee>10000000)throw new Error('invalid_enrolment_fee');
}
async function existingSquareSubscription(square:SquareClient,r:SquareCheckoutRequest){
 const b=r.bindings;if(!b.customer_id||!b.variation_id)throw new Error('square_subscription_requires_review');
 const result=await square.subscriptionsForCustomer(b.customer_id);
 if(result.cursor)throw new Error('square_subscription_requires_review');
 const matches=(result.subscriptions||[]).filter((s:SquareSubscription)=>s.customer_id===b.customer_id&&s.plan_variation_id===b.variation_id&&s.location_id===r.location&&s.start_date===r.start&&(!r.timezone||s.timezone===r.timezone));
 if(matches.length!==1)throw new Error('square_subscription_requires_review');
 return matches[0].id as string;
}
export async function completeSquareJourney(square:SquareClient,r:SquareCheckoutRequest,source:string,bind:(kind:Step,id:string)=>Promise<void>,guard:()=>Promise<void>=async()=>{}){
 if(square.environment!==(r.environment||'sandbox'))throw new Error('square_environment_mismatch');
 validateSquareJourney(r);
 await square.verifyMerchant();
 const step=async(kind:Step,create:()=>Promise<string>)=>{const key=`${kind}_id` as keyof SquareBindings;await guard();const id=r.bindings[key]||await create();await bind(kind,id);r.bindings[key]=id;return id;};
 const customer=await step('customer',()=>square.createCustomer(r.operation,r.contract,r.name,r.email));
 const card=r.flow==='direct'&&r.kind!=='month'?source:await step('card',()=>square.createCard(r.operation,customer,source));
 if(r.kind==='month'){
  const plan=await step('plan',()=>square.createPlan(r.operation,r.plan));
  const variation=await step('variation',()=>square.createVariation(r.operation,plan,r.plan,r.amount,r.enrolment_fee));
  await step('subscription',async()=>{
   try{return await square.createSubscription(r.operation,customer,card,variation,r.start,r.timezone);}
   catch(error){
    if(!(error instanceof Error)||error.message!=='square_invalid_date')throw error;
    // A dated request can be rejected even when its original subscription exists.
    // Recover only the exact bound contract; never move the date or replace its key.
    return existingSquareSubscription(square,r);
   }
  });
 }else{
  const order=await step('order',()=>square.createOrder(r.operation,customer,r.plan,r.amount));
  await step('payment',()=>square.createPayment(r.operation,customer,card,order,r.amount));
 }
}
// Cancellation recovery only retrieves existing resources. It never replays a
// create request whose lost response could otherwise start a new charge.
export async function recoverCancelledSquareJourney(square:SquareClient,r:SquareCheckoutRequest,bind:(kind:Step,id:string)=>Promise<void>){
 if(square.environment!==(r.environment||'sandbox'))throw new Error('square_environment_mismatch');
 const b=r.bindings;await square.verifyMerchant();
 if(r.kind==='month'){
  if(!b.subscription_id){
   await bind('subscription',await existingSquareSubscription(square,r));
  }
 }else if(!b.payment_id){
  if(!b.order_id)throw new Error('square_cancellation_requires_review');
  const order=await square.order(b.order_id);
  if(order.reference_id!==r.operation||order.customer_id!==b.customer_id||order.location_id!==r.location||order.tenders?.length!==1)throw new Error('square_cancellation_requires_review');
  const payment=await square.payment(order.tenders[0].payment_id);
  if(payment.order_id!==order.id||payment.customer_id!==b.customer_id||payment.location_id!==r.location||payment.reference_id!==r.operation)throw new Error('square_cancellation_requires_review');
  await bind('payment',payment.id);
 }
}
