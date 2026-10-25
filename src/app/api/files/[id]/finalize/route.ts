import {NextRequest} from "next/server";
import {apiUser,apiError,uuid} from "@/lib/auth/api";
import {systemClient} from "@/lib/db/system";
import {storage} from "@/lib/storage/runtime";
import {validateImage} from "@/lib/storage/validation";
export const maxDuration=60;
const reply=(error:string,status:number)=>Response.json({error},{status,headers:{"Cache-Control":"private, no-store"}});
export async function POST(request:NextRequest,{params}:{params:Promise<{id:string}>}){
 let claimed:{id:string;lease:string}|null=null,terminal=false;
 try{
  const {db,user}=await apiUser(request);const {id}=await params;if(!uuid(id))throw new Error("invalid_input");
  const trusted=systemClient(),store=storage();
  const {data:object,error}=await db.from("stored_objects").select("*").eq("id",id).single();
  if(error||!object||object.uploaded_by!==user.id)throw new Error("access_denied");
  if(object.status==="ready")return Response.json({id,status:"ready"},{headers:{"Cache-Control":"private, no-store"}});
  if(["rejected","deleted"].includes(object.status)||Date.parse(object.expires_at)<=Date.now())return reply("upload_expired",410);
  const claim=await db.rpc("claim_file_finalization",{p_id:id});if(claim.error)throw new Error("access_denied");
  if(claim.data?.status==="ready")return Response.json({id,status:"ready"},{headers:{"Cache-Control":"private, no-store"}});
  if(!claim.data?.finalize_lease)return reply("file_busy",409);
  claimed={id,lease:claim.data.finalize_lease};
  const original=await store.get(object.staging_key);
  // Validation failures are terminal; unavailable storage can be retried.
  terminal=true;if(original.length>object.expected_bytes)throw new Error("invalid_size");
  const validated=await validateImage(original,["logo","team_logo","student_photo"].includes(object.purpose),object.purpose==='student_photo'?'cover':'contain');terminal=false;
  const finalKey=`private/${object.organization_id}/${id}`;
  try{await store.put(finalKey,validated.bytes);}catch{
   // A previous write may have succeeded before its response was lost.
   // Never overwrite immutable bytes or accept a different image.
   const existing=await store.get(finalKey);
   if(!validated.bytes.equals(existing)){terminal=true;throw new Error("file_conflict");}
  }
  const completion=await trusted.rpc("complete_file_finalization",{p_id:id,p_lease:claimed.lease,p_actor:user.id,p_key:finalKey,p_bytes:validated.bytes.length,p_width:validated.width,p_height:validated.height,p_mime:validated.mime});
  if(completion.error)throw new Error("finalization_failed");
  claimed=null;await store.remove(object.staging_key,AbortSignal.timeout(3000)).catch(()=>{});
  return Response.json({id,status:"ready"},{headers:{"Cache-Control":"private, no-store"}});
 }catch(error){
  // The destination is recorded before upload. Cleanup owns failed writes.
  // A lost completion response must not delete an already validated image.
  if(claimed){
   await systemClient().rpc("release_file_finalization",{p_id:claimed.id,p_lease:claimed.lease,p_retry:!terminal}).then(()=>{},()=>{});
   return reply(terminal?"invalid_image":"retry_finalization",terminal?422:503);
  }
  return apiError(error);
 }
}
