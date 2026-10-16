// A bounded manual drain, not an unawaited HTTP background task.
import {createClient} from '@supabase/supabase-js';
import {deliverMail,invitationTemplate} from '../src/lib/mail/delivery.ts';
try{process.loadEnvFile('.env.local');}catch{}
if(process.env.APP_ENV!=='development')throw new Error('Development environment required');
const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.SUPABASE_SECRET_KEY;
if(!url||!key)throw new Error('Supabase system integration not configured');
const db=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});
const provider=process.env.MAIL_PROVIDER;
if(!['local','resend'].includes(provider))throw new Error('Mail provider not configured');
const config=provider==='local'?{provider,directory:'.local-data/mail'}:{provider,key:process.env.RESEND_API_KEY||'',allowedRecipient:process.env.RESEND_TEST_RECIPIENT||'',from:'onboarding@resend.dev'};
let processed=0,failed=0;
while(processed<10){
 const claim=await db.rpc('claim_email');if(claim.error)throw new Error('Could not claim mail job');const job=claim.data?.[0];if(!job)break;
 try{
  if(job.template!=='invitation')throw new Error('unsupported_template');
  const context=await db.rpc('email_job_context',{p_id:job.id,p_attempt:job.attempts});
  if(context.error||!context.data?.[0]?.valid)throw new Error('invitation_inactive_or_delivery_uncertain');
  const locale=context.data[0].locale;
  const origin=new URL(process.env.APP_URL||'http://127.0.0.1:3000').origin;
  const link=`${origin}/${locale}/invite?token=${encodeURIComponent(job.payload.token)}`;
  const id=await deliverMail({id:job.id,to:job.recipient,...invitationTemplate(locale,link)},config);
  const finished=await db.rpc('finish_email',{p_id:job.id,p_attempt:job.attempts,p_sent:true,p_provider:id});if(finished.error)throw new Error('job_finalize_failed');
 }catch(error){
  failed++;
  const code=error instanceof Error&&/^[a-z_0-9]+$/.test(error.message)?error.message:'delivery_failed';
  const recorded=await db.rpc('finish_email',{p_id:job.id,p_attempt:job.attempts,p_sent:false,p_error:code});if(recorded.error)throw new Error('job_finalize_failed');
 }
 processed++;
}
console.log(`Email jobs processed: ${processed}. Failed or pending retries: ${failed}. Delivery status is recorded in the outbox.`);

if(failed)process.exitCode=1;
