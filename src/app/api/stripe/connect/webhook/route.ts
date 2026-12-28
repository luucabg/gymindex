import {systemClient} from '@/lib/db/system';
import {handledEvents} from '@/lib/payments/stripe';
import {connectReady,verifyConnectedEvent} from '@/lib/payments/connect-policy';
import {boundedBody} from '@/lib/storage/validation';

export async function POST(request:Request){
 if(!connectReady())return Response.json({error:'not_configured'},{status:503});
 let event;
 try{
  const raw=await boundedBody(request.body,1024*1024);
  event=verifyConnectedEvent(raw,request.headers.get('stripe-signature')||'');
 }catch{return Response.json({error:'invalid_signature_or_event'},{status:400});}
 const object=event.data.object;
 if(!('id' in object)||!object.id||!handledEvents.has(event.type)&&event.type!=='account.application.deauthorized')return Response.json({ignored:true});
 // A full Dashboard can include unrelated subscriptions and purchases.
 if((object.object==='checkout.session'||object.object==='subscription')&&!object.metadata?.gymindex_operation||
   object.object==='invoice'&&!object.parent?.subscription_details?.metadata?.gymindex_operation)return Response.json({ignored:true});
 try{
  const saved=await systemClient().rpc('ingest_connect_event',{p_account:event.account,p_environment:event.livemode?'live':'sandbox',p_event:event.id,p_type:event.type,p_object:object.id});
  if(saved.error?.message==='unknown_account')return Response.json({ignored:true});
  if(saved.error)throw Error('event_not_persisted');
  return Response.json({received:true});
 }catch{return Response.json({error:'event_not_persisted'},{status:503});}
}
