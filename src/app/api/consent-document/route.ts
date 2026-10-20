import {NextRequest} from 'next/server';
import {apiUser,apiError,uuid} from '@/lib/auth/api';
import {consentPdf,type ConsentPdfInput} from '@/modules/recognition/consent-pdf';
import {remoteConsentPdfInput,type RemoteConsentDocument} from '@/modules/recognition/remote-consent-document';
export const runtime='nodejs';
export async function GET(request:NextRequest){try{
 const {db}=await apiUser(request,false),params=request.nextUrl.searchParams,recordId=params.get('record'),studentId=params.get('student');
 let input:ConsentPdfInput;
 const requestId=params.get('request');
 if(requestId&&uuid(requestId)){
  const result=await db.rpc('remote_biometric_review_document',{p_id:requestId});if(result.error||!result.data)throw new Error('document_unavailable');
  input=remoteConsentPdfInput(result.data as unknown as RemoteConsentDocument);
 }else if(recordId&&uuid(recordId)){
  const {data:record,error}=await db.from('biometric_consents').select('*').eq('id',recordId).or(`expires_at.is.null,expires_at.gt.${new Date().toISOString()}`).maybeSingle();
  if(error||!record||!record.record_hash)throw new Error('document_unavailable');
  const snapshot=record.snapshot as unknown as {policy:ConsentPdfInput['policy'];student_name:string;student_birth_date?:string|null;organization_name:string;location_name:string;declaration:string};
  const metadata=record.snapshot as {signature_method?:string;verified_at?:string;signer_relationship?:string};
  input={policy:snapshot.policy,studentName:snapshot.student_name,birthDate:snapshot.student_birth_date,organizationName:snapshot.organization_name,locationName:snapshot.location_name,declaration:snapshot.declaration,record:{...record,record_hash:record.record_hash,signature_method:metadata.signature_method,verified_at:metadata.verified_at,signer_relationship:metadata.signer_relationship}};
 }else if(studentId&&uuid(studentId)){
  const {data:student,error}=await db.from('students').select('id,name,organization_id,location_id').eq('id',studentId).maybeSingle();
  if(error||!student)throw new Error('document_unavailable');
  const [policy,profile,organization,location]=await Promise.all([
   db.from('biometric_policies').select('*').eq('location_id',student.location_id).eq('active',true).eq('id',params.get('policy')||'').maybeSingle(),
   db.from('student_profiles').select('birth_date').eq('student_id',student.id).maybeSingle(),
   db.from('organizations').select('name').eq('id',student.organization_id).single(),
   db.from('locations').select('name').eq('id',student.location_id).single(),
  ]);
  if(policy.error||!policy.data||profile.error||organization.error||location.error)throw new Error('document_unavailable');
  input={policy:policy.data,studentName:student.name,birthDate:profile.data?.birth_date,organizationName:organization.data.name,locationName:location.data.name};
 }else throw new Error('invalid_document');
 const bytes=await consentPdf(input),name=recordId?'consent-signed.pdf':'consent.pdf';
 return new Response(new Uint8Array(bytes).buffer,{headers:{'Content-Type':'application/pdf','Content-Disposition':`${params.get('download')==='1'?'attachment':'inline'}; filename="${name}"`,'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','X-Robots-Tag':'noindex, nofollow'}});
}catch(error){return apiError(error);}}
