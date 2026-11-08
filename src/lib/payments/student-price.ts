import type {SupabaseClient} from '@supabase/supabase-js';
import type {Database} from '../db/database.types.ts';
import type {SquareClient} from './square-sandbox.ts';
import {squareConnection} from './square-connection.ts';

export type PricePhase={amount:number;periods?:number};
export type StudentPriceJob={id:string;lease:string;contract_id:string;amount:number;base_amount:number;starts_on:string;ends_on:string|null;phases:PricePhase[];
 square_variation_id:string|null;square_action_id:string|null;submitted_at:string|null;cancel_requested_at:string|null;
 subscription:string;customer:string;entity:string;merchant:string;square_location:string;plan:string;original_variation:string;
 contract_start:string;today:string;environment:'sandbox'|'live';contract_cancelled:boolean;allowed_variations:string[]};
type PriceAction={id:string;type:string;effective_date?:string;new_plan_variation_id?:string};

// A unique variation identifies this change even when the POST acknowledgement
// is lost. SwapPlan itself has no idempotency key, so it is never blindly retried.
export async function completeStudentPrice(api:SquareClient,job:StudentPriceJob,step:(name:string,value?:string)=>Promise<void>){
 if(api.environment!==job.environment)throw new Error('square_environment_mismatch');
 const retrieve=async()=>{
  const response=await api.subscriptionState(job.subscription,true),sub=response.subscription;
  if(!sub||sub.id!==job.subscription||sub.customer_id!==job.customer||sub.location_id!==job.square_location||sub.start_date!==job.contract_start
   ||sub.price_override_money||sub.monthly_billing_anchor_date&&sub.monthly_billing_anchor_date!==Number(job.contract_start.slice(-2))
   ||![job.original_variation,...job.allowed_variations,job.square_variation_id].includes(sub.plan_variation_id))throw new Error('square_subscription_mismatch');
  const actions:PriceAction[]=sub.actions||response.actions||[];
  if(!Array.isArray(actions)||actions.length>20)throw new Error('square_price_action_conflict');
  return{sub,actions};
 };
 let {sub,actions}=await retrieve();
 const own=()=>actions.filter(a=>a.type==='SWAP_PLAN'&&a.new_plan_variation_id===job.square_variation_id);
 if(job.cancel_requested_at||job.contract_cancelled||sub.canceled_date||['CANCELED','DEACTIVATED'].includes(sub.status)){
  // After the effective date, a missing action cannot prove the special price
  // never took effect. Keep the ledger and require review instead of erasing it.
  if(job.submitted_at&&job.starts_on<=job.today)throw new Error('square_price_cancel_too_late');
  if(own().length>1)throw new Error('square_price_action_conflict');
  if(own().length){
   if(job.starts_on<=job.today||own()[0].effective_date!==job.starts_on||sub.charged_through_date&&sub.charged_through_date>job.starts_on)throw new Error('square_price_cancel_too_late');
   await api.deleteSubscriptionAction(job.subscription,own()[0].id);
   const after=await retrieve();
   if(after.actions.some(a=>a.type==='SWAP_PLAN'&&a.new_plan_variation_id===job.square_variation_id)||after.sub.plan_variation_id!==sub.plan_variation_id
    ||after.sub.charged_through_date!==sub.charged_through_date||JSON.stringify([...(after.sub.invoice_ids||[])].sort())!==JSON.stringify([...(sub.invoice_ids||[])].sort()))throw new Error('square_price_cancellation_pending');
  }else if(sub.plan_variation_id===job.square_variation_id)throw new Error('square_price_cancel_too_late');
  await step('cancelled');return;
 }
 if(sub.status!=='ACTIVE')throw new Error('square_subscription_mismatch');
 if(actions.some(a=>a.type!=='SWAP_PLAN'||a.new_plan_variation_id!==job.square_variation_id))throw new Error('square_price_action_conflict');
 if(!job.square_variation_id){
  job.square_variation_id=await api.createPriceVariation(job.id,job.plan,'Gymindex individual '+job.id.slice(0,8),job.phases);
  await step('variation',job.square_variation_id);
 }
 const catalog=await api.catalogObject(job.square_variation_id),data=catalog.subscription_plan_variation_data;
 if(catalog.type!=='SUBSCRIPTION_PLAN_VARIATION'||catalog.is_deleted||data?.subscription_plan_id!==job.plan||data.phases?.length!==job.phases.length
  ||job.phases.some((p,i)=>{const actual=data.phases[i];return actual.ordinal!==i||actual.cadence!=='MONTHLY'||actual.periods!==p.periods||actual.pricing?.type!=='STATIC'
   ||actual.pricing.price_money?.currency!=='EUR'||actual.pricing.price_money.amount!==p.amount;}))throw new Error('square_price_catalog_mismatch');
 if(!own().length&&sub.plan_variation_id!==job.square_variation_id){
  if(job.submitted_at)throw new Error('square_price_confirmation_pending');
  if(job.starts_on<=job.today)throw new Error('square_price_effective_date_mismatch');
  await step('submitting');job.submitted_at=new Date().toISOString();
  await api.swapPlan(job.subscription,job.square_variation_id);
  ({sub,actions}=await retrieve());
 }
 if(own().length!==1||own()[0].effective_date!==job.starts_on){
  // If the response was lost until after renewal, the approved variation and
  // original anchor prove that the saved schedule took effect.
  if(job.submitted_at&&job.today>=job.starts_on&&sub.plan_variation_id===job.square_variation_id&&!actions.some(a=>a.type==='SWAP_PLAN')){
   await step('confirmed',job.square_action_id||'effective');return;
  }
  throw new Error('square_price_effective_date_mismatch');
 }
 await step('confirmed',own()[0].id);
}

export async function runStudentPrice(db:SupabaseClient<Database>,id?:string,deadline=Date.now()+22000){
 const claim=await db.rpc('claim_student_price',id?{p_id:id}:{});
 if(claim.error)throw new Error('price_claim_failed');
 const token=claim.data as {id:string;lease:string}|null;
 if(!token)return false;
 const step=async(p_step:string,p_value?:string)=>{
  const result=await db.rpc('advance_student_price',{p_id:token.id,p_lease:token.lease,p_step,p_value});
  if(result.error)throw new Error('price_checkpoint_failed');
 };
 try{
  const result=await db.rpc('guard_student_price',{p_id:token.id,p_lease:token.lease});
  if(result.error)throw new Error(/^[a-z_]{1,100}$/.test(result.error.message)?result.error.message:'price_context_changed');
  const job=result.data as unknown as StudentPriceJob,api=await squareConnection(db,job.entity,job.square_location,deadline);
  await completeStudentPrice(api,job,step);return true;
 }catch(error){
  await step('retry',error instanceof Error&&/^[a-z_]{1,100}$/.test(error.message)?error.message:'square_unavailable');return false;
 }
}
