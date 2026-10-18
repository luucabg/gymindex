import {NextRequest} from "next/server";
import {apiUser,apiError,uuid} from "@/lib/auth/api";
import {storage} from "@/lib/storage/runtime";
import {boundedBody} from "@/lib/storage/validation";
export async function POST(request:NextRequest){try{
 const {db}=await apiUser(request);if(!process.env.SUPABASE_SECRET_KEY)throw new Error("system_not_configured");
 const input=JSON.parse((await boundedBody(request.body,2048)).toString());
 if(!uuid(input.organization_id)||(input.purpose==="team_logo"?input.location_id!=null:!uuid(input.location_id))||!Number.isInteger(input.size)||typeof input.purpose!=="string"||(input.session_id&&!uuid(input.session_id))||(input.purpose==="student_photo"&&!uuid(input.student_id)))throw new Error("invalid_input");
 const store=storage();const {data,error}=input.purpose==="student_photo"?await db.rpc("reserve_student_photo",{p_student:input.student_id,p_size:input.size}):await db.rpc("reserve_file",{p_org:input.organization_id,p_location:input.location_id||null,p_session:input.session_id||null,p_purpose:input.purpose,p_size:input.size});
 if(error||!data)throw new Error("access_denied");
 return Response.json({id:data.id,uploadUrl:await store.putUrl(data.staging_key,data.expected_bytes,new Date(data.created_at))||`/api/files/${data.id}`,method:"PUT"},{headers:{"Cache-Control":"private, no-store"}});
 }catch(error){return apiError(error);}}
