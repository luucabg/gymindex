import {systemClient} from '@/lib/db/system';
import {handledEvents,stripeConfigured,verifyStripeEvent} from '@/lib/payments/stripe';
import {boundedBody} from '@/lib/storage/validation';
export async function POST(request:Request){
 if(!stripeConfigured()||!process.env.STRIPE_WEBHOOK_SECRET)return Response.json({error:'not_configured'},{status:503});
 let event;
 try{const raw=await boundedBody(request.body,1024*1024);event=verifyStripeEvent(raw,request.headers.get('stripe-signature')||'',process.env.STRIPE_WEBHOOK_SECRET);}catch{return Response.json({error:'invalid_signature_or_event'},{status:400});}
 if(!handledEvents.has(event.type))return Response.json({ignored:true});
 try{
  const db=systemClient(),platform=process.env.STRIPE_EXPECTED_ACCOUNT_ID!;
  if(!('id' in event.data.object))return Response.json({error:'invalid_event'},{status:400});
  const saved=await db.rpc('ingest_stripe_event',{p_account:event.account||platform,p_platform:platform,p_event:event.id,p_type:event.type,p_object:event.data.object.id});
  if(saved.error)return Response.json({error:'event_not_persisted'},{status:saved.error.message.includes('unknown_account')?400:503});
  return Response.json({received:true});
 }catch{return Response.json({error:'event_not_persisted'},{status:503});}
}
