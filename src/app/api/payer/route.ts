import {createHash,randomInt,randomUUID} from 'node:crypto';
import {NextRequest,NextResponse} from 'next/server';
import {systemClient} from '@/lib/db/system';
import {appOrigin} from '@/lib/auth/server';
import {payerCheckout,payerCardPortal} from '@/lib/payments/payer-checkout';
import {boundedBody} from '@/lib/storage/validation';
import {connectReady} from '@/lib/payments/connect-policy';
import {squareConfigured} from '@/lib/payments/square-config';
import {prepareSquareCheckout,chargeSquareCheckout} from '@/lib/payments/square-checkout';
import {prepareSquareCard,updateSquareCard} from '@/lib/payments/square-card-change';
import {mailConfig} from '@/lib/mail/delivery';
import {drainMail} from '@/lib/mail/worker';

export const dynamic='force-dynamic';
const cookie='gymindex_payer',challengeCookie='gymindex_payer_verification';
const headers={'Cache-Control':'private, no-store','Referrer-Policy':'no-referrer'};
const digest=(value:string)=>createHash('sha256').update(value).digest('hex');
export async function POST(request:NextRequest){
 if(request.headers.get('origin')!==new URL(appOrigin()).origin||request.headers.get('content-type')?.split(';')[0]!=='application/json')return NextResponse.json({error:'invalid_request'},{status:403,headers});
 let raw:string;try{raw=(await boundedBody(request.body,8192)).toString('utf8');}catch{return NextResponse.json({error:'invalid_request'},{status:413,headers});}
 try{
  const data=JSON.parse(raw) as Record<string,unknown>,action=data.action,db=systemClient();
  const locale=['es','en','pt'].includes(String(data.locale))?String(data.locale):'es';
  if(data.reference!==undefined&&(typeof data.reference!=='string'||!/^[a-f0-9]{24}$/.test(data.reference)))throw new Error('invalid_payer_link');
  let reference=typeof data.reference==='string'?data.reference:undefined;
  const supplied=action==='open'?data.token:request.cookies.get(reference?cookie+'_'+reference:cookie)?.value;
  if(typeof supplied!=='string'||!/^[a-f0-9]{64}$/.test(supplied))throw new Error('invalid_payer_link');
  const hash=digest(supplied),options={httpOnly:true,secure:appOrigin().startsWith('https:'),sameSite:'strict' as const,path:'/api/payer',maxAge:60*60*24*7};
  if(action==='open'&&data.tabScoped===true)reference=hash.slice(0,24);
  const payerCookie=reference?cookie+'_'+reference:cookie,verificationCookie=reference?challengeCookie+'_'+reference:challengeCookie;
  const reply=(body:unknown)=>NextResponse.json(body,{headers});
  if(action==='open'||action==='offer'){
   const offer=await db.rpc('payer_offer',{p_hash:hash});if(offer.error)throw new Error('invalid_payer_link');
   const provider=(offer.data as {provider?:string})?.provider;
   const response=reply({offer:offer.data,reference,online:provider==='square'?squareConfigured():provider==='stripe'&&connectReady()});
   if(action==='open'){
    const previous=request.cookies.getAll().filter(c=>/^gymindex_payer_[a-f0-9]{24}$/.test(c.name)&&c.name!==payerCookie);
    for(const old of previous.slice(0,Math.max(0,previous.length-7))){response.cookies.set(old.name,'',{...options,maxAge:0});response.cookies.set(challengeCookie+'_'+old.name.slice(cookie.length+1),'',{...options,maxAge:0});}
    response.cookies.set(payerCookie,supplied,options);response.cookies.set(verificationCookie,'',{...options,maxAge:0});
   }return response;
  }
  const scope=await db.rpc('payer_offer',{p_hash:hash});if(scope.error||(scope.data as {terms_version?:string})?.terms_version!==data.terms)throw new Error('invalid_payer_link');
  if(action==='square_prepare'){
   if(data.accepted!==true||typeof data.terms!=='string')throw new Error('terms_required');
   const prepared=await prepareSquareCheckout(db,hash,data.terms,data.recurring===true);
   return reply({square:{environment:prepared.environment,operation:prepared.operation,location:prepared.location,applicationId:prepared.applicationId,intent:prepared.intent,amount:prepared.amount}});
  }
  if(action==='square_charge'){
   if(typeof data.operation!=='string'||!/^[a-f0-9-]{36}$/.test(data.operation)||typeof data.source!=='string')throw new Error('invalid_request');
   return reply(await chargeSquareCheckout(db,hash,data.operation,data.source));
  }
  if(action==='checkout'){
   if(data.accepted!==true||typeof data.terms!=='string')throw new Error('terms_required');
   const url=await payerCheckout(db,hash,data.terms,data.recurring===true,`${appOrigin()}/${locale}/pay`);
   if(new URL(url).hostname!=='checkout.stripe.com'||!url.startsWith('https://'))throw new Error('invalid_redirect');return reply({url});
  }
  if(action==='code'){
   const config=mailConfig(process.env);if(!config)throw new Error('code_unavailable');
   const challenge=randomUUID();
   const result=await db.rpc('request_payer_code',{p_hash:hash,p_id:challenge,p_code:String(randomInt(0,1000000)).padStart(6,'0'),p_locale:locale});
   if(result.error)throw new Error('code_unavailable');
   const delivery=await drainMail(db,config,appOrigin(),undefined,1,undefined,'payer-code:'+challenge);
   const response=reply({sent:delivery.accepted===1,queued:delivery.accepted!==1});response.cookies.set(verificationCookie,challenge,{...options,maxAge:900});return response;
  }
  const challenge=request.cookies.get(verificationCookie)?.value;if(!challenge||!/^[a-f0-9-]{36}$/.test(challenge))throw new Error('verification_required');
  if(action==='verify'){
   if(typeof data.code!=='string'||!/^\d{6}$/.test(data.code))throw new Error('invalid_code');
   const result=await db.rpc('verify_payer_code',{p_hash:hash,p_id:challenge,p_code:data.code});if(result.error||!result.data)throw new Error('invalid_code');return reply({verified:true});
  }
  if(action==='square_card_prepare')return reply({square:await prepareSquareCard(db,hash,challenge)});
  if(action==='square_card_update'){
   if(typeof data.source!=='string'||data.accepted!==true)throw new Error('invalid_request');
   return reply(await updateSquareCard(db,hash,challenge,data.source));
  }
  if(action==='cancel'){
   if(!['end_of_period','immediate','withdrawal','pause'].includes(String(data.kind))||typeof data.reason!=='string'||data.reason.length>500)throw new Error('invalid_request');
   const result=await db.rpc('payer_cancellation',{p_hash:hash,p_challenge:challenge,p_id:challenge,p_kind:String(data.kind),p_reason:data.reason});if(result.error)throw new Error(result.error.message==='payer_verification_required'?'verification_required':'cancellation_unavailable');return reply({notice:result.data});
  }
  if(action==='card')return reply({url:await payerCardPortal(db,hash,challenge,`${appOrigin()}/${locale}/pay`)});
  throw new Error('invalid_request');
 }catch(error){
  const allowed=['invalid_payer_link','invalid_code','code_unavailable','verification_required','confirmation_pending','checkout_expired','contract_not_started','contract_start_expired','card_declined','card_change_complete'];
  const message=error instanceof Error?error.message:'';
  const code=message==='payer_verification_required'?'verification_required':allowed.includes(message)?message:'operation_unavailable';
  return NextResponse.json({error:code},{status:400,headers});
 }
}
