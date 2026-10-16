import {createHash,randomInt,randomUUID} from 'node:crypto';
import {NextRequest,NextResponse} from 'next/server';
import {systemClient} from '@/lib/db/system';
import {appOrigin} from '@/lib/auth/server';
import {payerCheckout,payerCardPortal} from '@/lib/payments/payer-checkout';
import {boundedBody} from '@/lib/storage/validation';
import {stripeConfigured} from '@/lib/payments/stripe';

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
  const supplied=action==='open'?data.token:request.cookies.get(cookie)?.value;
  if(typeof supplied!=='string'||!/^[a-f0-9]{64}$/.test(supplied))throw new Error('invalid_payer_link');
  const hash=digest(supplied),options={httpOnly:true,secure:appOrigin().startsWith('https:'),sameSite:'strict' as const,path:'/api/payer',maxAge:60*60*24*7};
  const reply=(body:unknown)=>NextResponse.json(body,{headers});
  if(action==='open'||action==='offer'){
   const offer=await db.rpc('payer_offer',{p_hash:hash});if(offer.error)throw new Error('invalid_payer_link');
   const response=reply({offer:offer.data,online:stripeConfigured()});
   if(action==='open'){response.cookies.set(cookie,supplied,options);response.cookies.set(challengeCookie,'',{...options,maxAge:0});}return response;
  }
  const scope=await db.rpc('payer_offer',{p_hash:hash});if(scope.error||(scope.data as {terms_version?:string})?.terms_version!==data.terms)throw new Error('invalid_payer_link');
  if(action==='checkout'){
   if(data.accepted!==true||typeof data.terms!=='string')throw new Error('terms_required');
   const url=await payerCheckout(db,hash,data.terms,data.recurring===true,`${appOrigin()}/${locale}/pay`);
   if(new URL(url).hostname!=='checkout.stripe.com'||!url.startsWith('https://'))throw new Error('invalid_redirect');return reply({url});
  }
  if(action==='code'){
   const challenge=randomUUID();
   const result=await db.rpc('request_payer_code',{p_hash:hash,p_id:challenge,p_code:String(randomInt(0,1000000)).padStart(6,'0'),p_locale:locale});
   if(result.error)throw new Error('code_unavailable');
   const response=reply({sent:true});response.cookies.set(challengeCookie,challenge,{...options,maxAge:900});return response;
  }
  const challenge=request.cookies.get(challengeCookie)?.value;if(!challenge||!/^[a-f0-9-]{36}$/.test(challenge))throw new Error('verification_required');
  if(action==='verify'){
   if(typeof data.code!=='string'||!/^\d{6}$/.test(data.code))throw new Error('invalid_code');
   const result=await db.rpc('verify_payer_code',{p_hash:hash,p_id:challenge,p_code:data.code});if(result.error||!result.data)throw new Error('invalid_code');return reply({verified:true});
  }
  if(action==='cancel'){
   if(!['end_of_period','immediate','withdrawal','pause'].includes(String(data.kind))||typeof data.reason!=='string'||data.reason.length>500)throw new Error('invalid_request');
   const result=await db.rpc('payer_cancellation',{p_hash:hash,p_challenge:challenge,p_id:challenge,p_kind:String(data.kind),p_reason:data.reason});if(result.error)throw new Error('cancellation_unavailable');return reply({notice:result.data});
  }
  if(action==='card')return reply({url:await payerCardPortal(db,hash,challenge,`${appOrigin()}/${locale}/pay`)});
  throw new Error('invalid_request');
 }catch(error){
  const allowed=['invalid_payer_link','invalid_code','code_unavailable','verification_required','confirmation_pending','checkout_expired'];
  const code=error instanceof Error&&allowed.includes(error.message)?error.message:'operation_unavailable';
  return NextResponse.json({error:code},{status:400,headers});
 }
}
