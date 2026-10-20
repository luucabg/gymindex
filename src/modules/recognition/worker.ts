import {createHash} from 'node:crypto';
import type {SupabaseClient} from '@supabase/supabase-js';
import type {Database} from '../../lib/db/database.types.ts';
import type {objectStore} from '../../lib/storage/store.ts';
import type {FacialConfig} from './config.ts';
import {rekognition,type FaceReference} from './rekognition.ts';
const codes=new Set(['analysis_paused','access_changed','single_face_required','face_quality','no_faces','too_many_faces','no_references','invalid_photo','invalid_provider_context']);
const code=(error:unknown)=>error instanceof Error&&codes.has(error.message)?error.message:'provider_unavailable';

// One bounded, awaited unit of work. Leases survive process loss; no browser timer owns a job.
export async function workRecognition(db:SupabaseClient<Database>,store:Pick<ReturnType<typeof objectStore>,'get'>,config:FacialConfig){
 let location='';
 const provider=rekognition(config,undefined,undefined,async()=>{
  const budget=await db.rpc('consume_recognition_operation',{p_location:location});
  if(budget.error||budget.data!==true)throw Error('analysis_paused');
 });
 const claim=await db.rpc('claim_face_reference',{p_namespace:config.namespace,p_region:config.region});if(claim.error)throw Error('reference_claim_failed');
 const ref=claim.data?.[0];
 if(ref){
  if(ref.region!==config.region||!ref.collection_id||!ref.lease)throw Error('invalid_provider_context');
  location=ref.location_id;let face:string|null=null,model:string|null=null,error:string|null=null,deleted=false;
  try{
   await provider.verify();
   if(ref.status==='deleting'){await provider.remove(ref.collection_id,ref.id,ref.provider_face_id);deleted=true;}
   else{
    const authorize=async()=>{const r=await db.rpc('face_reference_input',{p_id:ref.id,p_lease:ref.lease!});if(r.error||!r.data)throw Error('access_changed');return r.data as {key:string};};
    const input=await authorize(),bytes=await store.get(input.key);
    const result=await provider.enroll(bytes,ref.collection_id,ref.id,async()=>{await authorize();});face=result.face;model=result.model;
   }
  }catch(e){error=code(e);}
  const done=await db.rpc('finish_face_reference',{p_id:ref.id,p_lease:ref.lease,p_face:face!,p_model:model!,p_error:error!,p_deleted:deleted});if(done.error)throw Error('reference_completion_failed');
  return{kind:'reference',processed:1,failed:!!error};
 }
 const jobs=await db.rpc('claim_recognition',{p_provider:'rekognition'});if(jobs.error)throw Error('recognition_claim_failed');const job=jobs.data?.[0];if(!job)return{kind:'idle',processed:0,failed:false};
 try{
  location=job.location_id;await provider.verify();
  const input=async()=>{const r=await db.rpc('recognition_input',{p_job:job.id,p_attempt:job.attempts});if(r.error||!r.data)throw Error('access_changed');return r.data as {key:string;threshold:number;references:FaceReference[]};};
  const current=await input(),bytes=await store.get(current.key);
  const dedupe=await db.rpc('claim_recognition_image',{p_job:job.id,p_attempt:job.attempts,p_hash:createHash('sha256').update(bytes).digest('hex')});if(dedupe.error)throw Error('image_claim_failed');if(!dedupe.data)return{kind:'duplicate',processed:1,failed:false};
  const result=await provider.analyse(bytes,current.threshold,async()=>(await input()).references);
  const done=await db.rpc('finish_recognition_faces',{p_job:job.id,p_attempt:job.attempts,p_candidates:result.candidates,p_model:result.model});if(done.error)throw Error('access_changed');
  return{kind:'class',processed:1,failed:false};
 }catch(e){const done=await db.rpc('fail_recognition',{p_job:job.id,p_attempt:job.attempts,p_code:code(e)});if(done.error)throw Error('recognition_failure_not_saved');return{kind:'class',processed:1,failed:true};}
}
