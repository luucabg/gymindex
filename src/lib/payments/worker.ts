import type {SupabaseClient} from '@supabase/supabase-js';
import type {Database} from '../db/database.types.ts';
import {saasStripe,saasStripeConfigured} from './stripe.ts';
import {reconcileEvent} from './reconcile.ts';
import {squareConfigured,squareConfig} from './square-config.ts';
import {squareConnection} from './square-connection.ts';
import {reconcileSquareEvent} from './square-reconcile.ts';
import {revokeSquareToken} from './square-sandbox.ts';
import {executeSquareCheckout} from './square-checkout.ts';
import type {SquareCheckoutRequest} from './square-journey.ts';
import {runStudentPrice} from './student-price.ts';
export async function drainBilling(db:SupabaseClient<Database>){
 const claim=await db.rpc('claim_billing_cycle');if(claim.error)throw new Error('billing_claim_failed');
 if(!claim.data)return{busy:true,processed:0,failed:0};const lease=claim.data,deadline=Date.now()+40000;
 let processed=0,failed=0,error:string|null=null;
 try{
  const prepared=await db.rpc('prepare_billing_cycle',{p_lease:lease});if(prepared.error)throw new Error('billing_preparation_failed');
  if((await db.rpc('advance_saas_payment_grace')).error)throw new Error('saas_grace_notices_failed');
  if(saasStripeConfigured()&&(await db.rpc('prepare_saas_reconciliation')).error)throw new Error('saas_reconciliation_failed');
  let stripeContext:Awaited<ReturnType<typeof saasStripe>>|undefined;
  const squareContexts=new Map<string,ReturnType<typeof squareConnection>>();
  const connectSquare=(entity:string,location:string)=>{
   const key=entity+':'+location;let context=squareContexts.get(key);
   if(!context){context=squareConnection(db,entity,location,deadline-2000);squareContexts.set(key,context);}
   return context;
  };
  const providers=['stripe','square'].filter(p=>p==='stripe'?saasStripeConfigured():squareConfigured());
  if(squareConfigured()&&Date.now()<deadline-18000){
   if(await runStudentPrice(db,undefined,Math.min(deadline-12000,Date.now()+20000)))processed++;
  }
  const prices=await db.rpc('student_price_attention');if(prices.error||prices.data)error='events_require_attention';
  for(let turn=0;turn<30&&Date.now()<deadline-5000&&providers.length;turn++){
    const claimed=await db.rpc('claim_next_billing_event',{p_providers:providers});if(claimed.error)throw new Error('event_claim_failed');const job=claimed.data?.[0];if(!job)break;
    const provider=job.provider;
    let problem:string|null=null,complete=true;
    try{
     const slice=Math.min(deadline-5000,Date.now()+14000);
     if(provider==='square')complete=await reconcileSquareEvent(db,connectSquare,job,slice);
     else{
      stripeContext??=await saasStripe(process.env,{maxNetworkRetries:0,timeout:5000});
      complete=await reconcileEvent(db,stripeContext.stripe,stripeContext.platform,job,slice);
     }
    }catch(e){problem=e instanceof Error&&/^[a-z_]+$/.test(e.message)?e.message:'provider_unavailable';failed++;}
    if(!complete){processed++;continue;}
    const finished=await db.rpc('finish_provider_event',{p_id:job.id,p_attempt:job.attempts,p_error:problem});if(finished.error)throw new Error('event_finalize_failed');processed++;
  }
  if(squareConfigured()&&Date.now()<deadline-12000){
   const maintenance=await db.rpc('square_maintenance');if(maintenance.error)throw new Error('square_maintenance_failed');
   for(const c of maintenance.data||[]){
    if(Date.now()>deadline-12000)break;
    try{
     if(c.status==='disconnected'){
      const config=squareConfig();await revokeSquareToken(config.applicationId,config.secret,c.merchant_id,fetch,config.environment);
      if((await db.rpc('finish_square_disconnect',{p_entity:c.billing_entity_id})).error)throw new Error();
     }else await squareConnection(db,c.billing_entity_id,(c.locations as {id:string}[])[0].id,deadline-2000);
    }catch{failed++;}
   }
  }
  if(squareConfigured()&&Date.now()<deadline-15000){
   const recovery=await db.rpc('claim_square_recovery');if(recovery.error)throw new Error('square_recovery_failed');
   if(recovery.data){try{await executeSquareCheckout(db,recovery.data as SquareCheckoutRequest&{encrypted_source:string},deadline-1000);processed++;}catch{failed++;}}
  }
  // Retention never prevents provider reconciliation from running first.
  if(Date.now()<deadline-5000){
   const trials=await db.rpc('advance_trial_retention');
   if(trials.error)error='trial_retention_failed';
   else if((trials.data as {held:number}).held>0)error='trial_retention_requires_review';
   if(Date.now()<deadline-2000){const purged=await db.rpc('purge_closed_trials');if(purged.error)error='trial_cleanup_failed';}
  }
  const dead=await db.from('provider_events').select('id',{head:true,count:'exact'}).eq('status','failed').gte('failure_count',5);if(dead.error||dead.count||failed)error='events_require_attention';
  let unavailable=db.from('provider_events').select('id',{head:true,count:'exact'}).in('status',['pending','failed','processing']);
  if(providers.length)unavailable=unavailable.not('provider','in','('+providers.join(',')+')');
  const pending=await unavailable;if(pending.error||pending.count)error='provider_not_configured';
  if(squareConfigured()){const checkout=await db.rpc('square_checkout_attention');if(checkout.error||checkout.data)error='events_require_attention';}
 }catch(e){error=e instanceof Error&&/^[a-z_]+$/.test(e.message)?e.message:'billing_cycle_failed';}
 const finished=await db.rpc('finish_billing_cycle',{p_lease:lease,p_error:error});if(finished.error)throw new Error('billing_finalize_failed');
 return{busy:false,processed,failed,error};
}
