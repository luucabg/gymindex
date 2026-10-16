import type {SupabaseClient} from '@supabase/supabase-js';
import type {Database} from '../db/database.types.ts';
import {sandboxStripe,stripeConfigured} from './stripe.ts';
import {reconcileEvent} from './reconcile.ts';
export async function drainBilling(db:SupabaseClient<Database>){
 const claim=await db.rpc('claim_billing_cycle');if(claim.error)throw new Error('billing_claim_failed');
 if(!claim.data)return{busy:true,processed:0,failed:0};const lease=claim.data,deadline=Date.now()+40000;
 let processed=0,failed=0,error:string|null=null;
 try{
  const prepared=await db.rpc('prepare_billing_cycle',{p_lease:lease});if(prepared.error)throw new Error('billing_preparation_failed');
  const pending=await db.from('provider_events').select('id',{head:true,count:'exact'}).neq('status','completed');if(pending.error)throw new Error('event_lookup_failed');
  if(pending.count){
   if(!stripeConfigured())throw new Error('provider_not_configured');
   // The durable queue retries failures; SDK retries must not exhaust the HTTP budget.
   const {stripe,platform}=await sandboxStripe(process.env,{maxNetworkRetries:0,timeout:5000});
   while(processed<5&&Date.now()<deadline){
    const claimed=await db.rpc('claim_provider_event');if(claimed.error)throw new Error('event_claim_failed');const job=claimed.data?.[0];if(!job)break;
    let problem:string|null=null,complete=true;
    try{complete=await reconcileEvent(db,stripe,platform,job,deadline-5000);}catch(e){problem=e instanceof Error&&/^[a-z_]+$/.test(e.message)?e.message:'provider_unavailable';failed++;}
    if(!complete){processed++;break;}
    const finished=await db.rpc('finish_provider_event',{p_id:job.id,p_attempt:job.attempts,p_error:problem});if(finished.error)throw new Error('event_finalize_failed');processed++;
   }
   const dead=await db.from('provider_events').select('id',{head:true,count:'exact'}).eq('status','failed').gte('failure_count',5);if(dead.error||dead.count||failed)error='events_require_attention';
  }
 }catch(e){error=e instanceof Error&&/^[a-z_]+$/.test(e.message)?e.message:'billing_cycle_failed';}
 const finished=await db.rpc('finish_billing_cycle',{p_lease:lease,p_error:error});if(finished.error)throw new Error('billing_finalize_failed');
 return{busy:false,processed,failed,error};
}
