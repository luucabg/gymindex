import type {ConsentPdfInput} from './consent-pdf.ts';

export type RemoteConsentDocument={id:string;role:'adult'|'guardian';status:string;signed_at:string|null;snapshot:{policy:ConsentPdfInput['policy'];student_name:string;student_birth_date:string;organization_name:string;location_name:string;declaration:string};submission:{signer_name:string;identity_last4:string;relationship:string;signature:string}|null;record?:ConsentPdfInput['record']&{snapshot:{signature_method?:string;verified_at?:string;signer_relationship?:string}}};
export function remoteConsentPdfInput(data:RemoteConsentDocument):ConsentPdfInput{
 const s=data.snapshot;
 return{policy:s.policy,studentName:s.student_name,birthDate:s.student_birth_date,organizationName:s.organization_name,locationName:s.location_name,declaration:s.declaration,remoteSigning:true,pendingReview:!!data.submission&&!data.record,
  record:data.record?{...data.record,signature_method:data.record.snapshot.signature_method,verified_at:data.record.snapshot.verified_at,signer_relationship:data.record.snapshot.signer_relationship}:data.submission&&data.signed_at?{...data.submission,id:data.id,signer_role:data.role,witness_name:'',signed_at:data.signed_at,expires_at:null,signature_method:'remote_pending',revoked_at:null,record_hash:''}:undefined};
}
