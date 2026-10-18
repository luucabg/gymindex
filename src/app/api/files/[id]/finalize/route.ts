import {NextRequest} from "next/server";
import {apiUser,apiError,uuid} from "@/lib/auth/api";
import {systemClient} from "@/lib/db/system";
import {storage} from "@/lib/storage/runtime";
import {validateImage} from "@/lib/storage/validation";
export const maxDuration=30;
export async function POST(request:NextRequest,{params}:{params:Promise<{id:string}>}){
 let claimed:string|null=null;
 try{
  const {db,user}=await apiUser(request);const {id}=await params;if(!uuid(id))throw new Error("invalid_input");
  const trusted=systemClient(),store=storage();
  const {data:object,error}=await db.from("stored_objects").select("*").eq("id",id).single();
  if(error||!object||object.uploaded_by!==user.id)throw new Error("access_denied");
  if(object.status==="ready")return Response.json({id,status:"ready"},{headers:{"Cache-Control":"private, no-store"}});
  const claim=await db.rpc("claim_file",{p_id:id});if(claim.error||!claim.data)throw new Error("file_busy");claimed=id;
  const original=await store.get(object.staging_key);if(original.length>object.expected_bytes)throw new Error("invalid_size");
  const validated=await validateImage(original,["logo","team_logo","student_photo"].includes(object.purpose),object.purpose==='student_photo'?'cover':'contain');
  const finalKey=`private/${object.organization_id}/${id}`;await store.put(finalKey,validated.bytes);
  const completion=await trusted.rpc("complete_file",{p_id:id,p_actor:user.id,p_key:finalKey,p_bytes:validated.bytes.length,p_width:validated.width,p_height:validated.height,p_mime:validated.mime});
  if(completion.error)throw new Error("finalization_failed");
  claimed=null;await store.remove(object.staging_key).catch(()=>{});
  return Response.json({id,status:"ready"},{headers:{"Cache-Control":"private, no-store"}});
 }catch(error){
  // The destination is recorded before upload. Cleanup owns failed writes.
  // A lost completion response must not delete an already validated image.
  if(claimed)await systemClient().rpc("reject_file",{p_id:claimed}).then(()=>{},()=>{});
  return apiError(error);
 }
}
