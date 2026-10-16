import {createClient} from '@supabase/supabase-js';
import {sandboxStripe} from '../src/lib/payments/stripe.ts';
import {reconcileEvent} from '../src/lib/payments/reconcile.ts';
try{process.loadEnvFile('.env.local');}catch{}
const {stripe,platform}=await sandboxStripe();
if(!process.env.SUPABASE_SECRET_KEY)throw new Error('Supabase system integration not configured');
const db=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.SUPABASE_SECRET_KEY,{auth:{persistSession:false,autoRefreshToken:false}});
let processed=0,failed=0;
while(processed<10){
 const claim=await db.rpc('claim_provider_event');if(claim.error)throw new Error('Event claim failed');const job=claim.data?.[0];if(!job)break;
 let error=null,complete=true;
 try{complete=await reconcileEvent(db,stripe,platform,job);}catch(failure){error=failure instanceof Error&&/^[a-z_]+$/.test(failure.message)?failure.message:'provider_unavailable';failed++;}
 if(!complete){processed++;break;}
 const finished=await db.rpc('finish_provider_event',{p_id:job.id,p_attempt:job.attempts,p_error:error});if(finished.error)throw new Error('Event finalization failed');processed++;
}
console.log(`Stripe sandbox events processed: ${processed}. Pending retries: ${failed}.`);
