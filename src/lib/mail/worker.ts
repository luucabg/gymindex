import type {SupabaseClient} from '@supabase/supabase-js';
import type {Database} from '../db/database.types.ts';
import {deliverMail,invitationTemplate,type MailConfig} from './delivery.ts';
import {billingTemplate,studentInvitationTemplate,biometricInvitationTemplate} from './template.ts';

export async function drainMail(db:SupabaseClient<Database>,config:MailConfig,origin:string,org?:string,limit=3,invitation?:string,message?:string){
 const result={processed:0,accepted:0,failed:0};
 const deadline=Date.now()+40000;
 while(result.processed<limit&&Date.now()<deadline){
  const claim=await db.rpc('claim_email',{p_org:org||null,p_recipients:config.provider==='resend'?config.allowedRecipients:null,p_invitation:invitation||null,p_provider:config.provider,p_message:message||null});
  if(claim.error)throw new Error('mail_claim_failed');const job=claim.data?.[0];if(!job)break;
  let provider:string|null=null,error:string|null=null;
  try{
   const context=await db.rpc('email_job_context',{p_id:job.id,p_attempt:job.attempts});
   if(context.error||!context.data?.[0]?.valid)throw new Error('invitation_inactive');
   const payload=job.payload as {token:string;locale:string;academy:string;role:string;expires:string};
   if(job.template==='biometric_invitation'){
    if(!/^[a-f0-9]{64}$/.test(payload.token))throw new Error('invalid_template');
    const locale=['es','en','pt'].includes(payload.locale)?payload.locale:'es';
    provider=await deliverMail({id:job.id,to:job.recipient,...biometricInvitationTemplate(locale,`${new URL(origin).origin}/${locale}/consent#${payload.token}`,payload.academy,payload.expires)},config);
   }else if(job.template!=='invitation'&&job.template!=='student_invitation'){
    provider=await deliverMail({id:job.id,to:job.recipient,...billingTemplate(job.template,payload,origin)},config);
   }else{
   if(!/^[a-f0-9]{64}$/.test(payload.token))throw new Error('invalid_template');
   const locale=['es','en','pt'].includes(payload.locale)?payload.locale:'es';
   const student=job.template==='student_invitation';
   const link=`${new URL(origin).origin}/${locale}/${student?'student-invite':'invite'}?token=${encodeURIComponent(payload.token)}`;
   const content=student?studentInvitationTemplate(locale,link,payload.academy,payload.expires):invitationTemplate(locale,link,payload.academy,payload.role,payload.expires);
   provider=await deliverMail({id:job.id,to:job.recipient,...content},config);
   }
  }catch(failure){error=failure instanceof Error&&/^[a-z_0-9]+$/.test(failure.message)?failure.message:'delivery_failed';}
  const finish=await db.rpc('finish_email',{p_id:job.id,p_attempt:job.attempts,p_sent:!!provider,p_provider:provider,p_error:error});
  if(finish.error)throw new Error('mail_finalize_failed');
  result.processed++;if(provider)result.accepted++;else result.failed++;
 }
 return result;
}
