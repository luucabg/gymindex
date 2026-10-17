import {Webhook} from 'standardwebhooks';

export function verifyMailEvent(raw:string,headers:Headers,secret:string,environment:string|undefined){
 const id=headers.get('svix-id')||'';
 const event=new Webhook(secret).verify(raw,{
  'webhook-id':id,'webhook-timestamp':headers.get('svix-timestamp')||'','webhook-signature':headers.get('svix-signature')||'',
 }) as {type?:string;created_at?:string;data?:{email_id?:string;to?:string[];from?:string;tags?:Record<string,string>}};
 // Resend fans out account events to every endpoint. Keep test suppressions out of production.
 if(!environment||!['production','staging','development'].includes(environment))return null;
 const sender=event.data?.tags?.gymindex_environment;
 if(sender!==environment&&!(sender===undefined&&environment==='production'))return null;
 const status=event.type?.replace(/^email\./,'');
 if(!status||!['sent','delivered','delivery_delayed','bounced','complained','failed','suppressed'].includes(status))return null;
 if(!event.type?.startsWith('email.')||!id||id.length>128||!event.data?.email_id||event.data.email_id.length>128||!event.created_at||!Number.isFinite(Date.parse(event.created_at)))throw new Error('invalid_mail_event');
 const recipient=event.data.to;
 if(!Array.isArray(recipient)||recipient.length!==1||typeof recipient[0]!=='string'||recipient[0].length>254||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipient[0]))throw new Error('invalid_recipient');
 // This endpoint belongs to gymindex, even if another domain is added to the provider account.
 if(!/(?:^|<)no-reply@gymindex\.app>?$/i.test(event.data.from||''))return null;
 return{p_id:id,p_provider:event.data.email_id,p_status:status,p_recipient:recipient[0].toLowerCase(),p_occurred:event.created_at};
}
