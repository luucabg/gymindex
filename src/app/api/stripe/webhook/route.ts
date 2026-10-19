import {systemClient} from '@/lib/db/system';
import {handledEvents,saasStripeConfigured,liveStripeReady,verifyStripeEvent} from '@/lib/payments/stripe';
import {boundedBody} from '@/lib/storage/validation';
import {foreignSandboxOrigin} from '@/lib/payments/sandbox-origin';
export async function POST(request:Request){
 if(!saasStripeConfigured()||!process.env.STRIPE_WEBHOOK_SECRET)return Response.json({error:'not_configured'},{status:503});
 const live=liveStripeReady();
 let event;
 try{const raw=await boundedBody(request.body,1024*1024);event=verifyStripeEvent(raw,request.headers.get('stripe-signature')||'',process.env.STRIPE_WEBHOOK_SECRET,live);}catch{return Response.json({error:'invalid_signature_or_event'},{status:400});}
 if(!handledEvents.has(event.type))return Response.json({ignored:true});
 try{
  const db=systemClient(),platform=process.env.STRIPE_EXPECTED_ACCOUNT_ID!;
  if(!('id' in event.data.object))return Response.json({error:'invalid_event'},{status:400});
  if(live&&event.account&&event.account!==platform)return Response.json({error:'unknown_account'},{status:400});
  if(event.type==='account.updated'&&(!event.account||event.account===platform)&&event.data.object.id===platform)return Response.json({ignored:true});
  const foreign=foreignSandboxOrigin(event);
  if(foreign){
   const recorded=await db.rpc('record_external_sandbox_event',{p_account:platform,p_event:event.id,p_type:event.type,p_object:event.data.object.id,p_installation:foreign.installation,p_operation:foreign.operation});
   if(recorded.error)return Response.json({error:'event_not_persisted'},{status:503});
   return Response.json({received:true,disposition:'other_sandbox_installation'});
  }
  const saved=live||event.type==='invoice.payment_action_required'&&(!event.account||event.account===platform)?await db.rpc('ingest_saas_stripe_event',{p_account:platform,p_environment:live?'live':'sandbox',p_event:event.id,p_type:event.type,p_object:event.data.object.id}):await db.rpc('ingest_stripe_event',{p_account:event.account||platform,p_platform:platform,p_event:event.id,p_type:event.type,p_object:event.data.object.id});
  if(saved.error)return Response.json({error:'event_not_persisted'},{status:saved.error.message.includes('unknown_account')?400:503});
  return Response.json({received:true});
 }catch{return Response.json({error:'event_not_persisted'},{status:503});}
}
