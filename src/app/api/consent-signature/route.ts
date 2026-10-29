import {createHash} from 'node:crypto';
import {NextRequest,NextResponse} from 'next/server';
import {appOrigin} from '@/lib/auth/server';
import {systemClient} from '@/lib/db/system';
import {boundedBody} from '@/lib/storage/validation';
import {MAX_SIGNATURE_LENGTH,normalizeConsentSignature} from '@/modules/recognition/signature';
import {remoteConsentPdfInput,type RemoteConsentDocument} from '@/modules/recognition/remote-consent-document';
import {consentPdf} from '@/modules/recognition/consent-pdf';

export const runtime='nodejs';
export const dynamic='force-dynamic';
const headers={'Cache-Control':'private, no-store','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff','X-Robots-Tag':'noindex, nofollow','X-Frame-Options':'DENY'};
const cookie='gymindex_consent_',digest=(token:string)=>createHash('sha256').update(token).digest('hex');
function credential(request:NextRequest,reference:unknown){
 if(typeof reference!=='string'||!/^[a-f0-9]{24}$/.test(reference))throw Error('link_unavailable');
 const token=request.cookies.get(cookie+reference)?.value;
 if(!token||!/^[a-f0-9]{64}$/.test(token)||digest(token).slice(0,24)!==reference)throw Error('link_unavailable');
 return digest(token);
}
async function document(hash:string){
 const result=await systemClient().rpc('remote_biometric_consent',{p_hash:hash});
 if(result.error||!result.data)throw Error('link_unavailable');
 return result.data as unknown as RemoteConsentDocument;
}
export async function GET(request:NextRequest){try{
 const origin=request.headers.get('origin');
 if(request.headers.get('sec-fetch-site')==='cross-site'||(origin&&origin!==new URL(appOrigin()).origin))return NextResponse.json({error:'invalid_request'},{status:403,headers});
 const data=await document(credential(request,request.nextUrl.searchParams.get('reference'))),bytes=await consentPdf(remoteConsentPdfInput(data));
 return new Response(new Uint8Array(bytes).buffer,{headers:{...headers,'Content-Type':'application/pdf','Content-Disposition':`${request.nextUrl.searchParams.get('download')==='1'?'attachment':'inline'}; filename="consent.pdf"`}});
}catch{return NextResponse.json({error:'link_unavailable'},{status:404,headers});}}
export async function POST(request:NextRequest){
 if(request.headers.get('origin')!==new URL(appOrigin()).origin||request.headers.get('content-type')?.split(';')[0]!=='application/json')return NextResponse.json({error:'invalid_request'},{status:403,headers});
 let raw:string;try{raw=(await boundedBody(request.body,MAX_SIGNATURE_LENGTH+4096)).toString('utf8');}catch{return NextResponse.json({error:'signature_too_large'},{status:413,headers});}
 try{
  const input=JSON.parse(raw) as Record<string,unknown>;
  let token:string|undefined,hash:string;
  if(input.action==='open'){
   if(typeof input.token!=='string'||!/^[a-f0-9]{64}$/.test(input.token))throw Error('link_unavailable');
   token=input.token;hash=digest(token);
  }else hash=credential(request,input.reference);
  if(input.action==='sign'){
   if(typeof input.signature!=='string'||typeof input.signer!=='string'||typeof input.identity!=='string'||typeof input.relationship!=='string')throw Error('invalid_signature');
   const signature=await normalizeConsentSignature(input.signature);
   const result=await systemClient().rpc('submit_remote_biometric_consent',{p_hash:hash,p_signer:input.signer,p_identity:input.identity,p_relationship:input.relationship,p_signature:signature,p_explicit:input.explicit===true,p_read:input.read===true});
   if(result.error)throw Error(result.error.message.includes('retry_conflict')?'signature_already_received':'link_unavailable');
  }else if(!['open','view','withdraw'].includes(String(input.action)))throw Error('invalid_request');
  if(input.action==='withdraw'){
   const result=await systemClient().rpc('withdraw_remote_biometric_consent',{p_hash:hash});
   if(result.error)throw Error('link_unavailable');
   return NextResponse.json({withdrawn:true},{headers});
  }
  const data=await document(hash),reference=hash.slice(0,24),response=NextResponse.json({reference,document:{id:data.id,role:data.role,status:data.record?.revoked_at?'withdrawn':data.status,studentName:data.snapshot.student_name,academyName:data.snapshot.organization_name,locationName:data.snapshot.location_name,language:data.snapshot.policy.locale,contact:data.snapshot.policy.contact_email}},{headers});
  if(token){
   const options={httpOnly:true,secure:appOrigin().startsWith('https:'),sameSite:'strict' as const,path:'/api/consent-signature',maxAge:60*60*24*7};
   for(const previous of request.cookies.getAll().filter(c=>/^gymindex_consent_[a-f0-9]{24}$/.test(c.name)&&c.name!==cookie+reference).slice(0,-7))response.cookies.set(previous.name,'',{...options,maxAge:0});
   response.cookies.set(cookie+reference,token,options);
  }
  return response;
 }catch(error){const message=error instanceof Error?error.message:'';return NextResponse.json({error:['invalid_signature','signature_too_large','signature_already_received'].includes(message)?message:'link_unavailable'},{status:400,headers});}
}
