import {NextRequest} from "next/server";
import {apiUser,apiError,uuid} from "@/lib/auth/api";
import {storage} from "@/lib/storage/runtime";
import {boundedBody} from "@/lib/storage/validation";
type Params={params:Promise<{id:string}>};
export async function PUT(request:NextRequest,{params}:Params){try{
 const {db,user}=await apiUser(request);const {id}=await params;if(!uuid(id)||process.env.OBJECT_STORAGE_PROVIDER!=="local")throw new Error("invalid_input");
 const {data,error}=await db.from("stored_objects").select("*").eq("id",id).single();
 if(error||!data||data.uploaded_by!==user.id||data.status!=="reserved"||new Date(data.expires_at)<new Date())throw new Error("access_denied");
 const bytes=await boundedBody(request.body,data.expected_bytes);await storage().put(data.staging_key,bytes);return new Response(null,{status:204});
 }catch(error){return apiError(error);}}
export async function GET(request:NextRequest,{params}:Params){try{
 const {db}=await apiUser(request,false);const {id}=await params;if(!uuid(id))throw new Error("invalid_input");
 const {data,error}=await db.from("stored_objects").select("*").eq("id",id).single();
 const expiresAt=data?.expires_at==='infinity'?Infinity:Date.parse(data?.expires_at||'');
 if(error||!data||data.status!=="ready"||!data.final_key||!(expiresAt>Date.now()))throw new Error("access_denied");
 const profile=["logo","team_logo"].includes(data.purpose),cache=profile?"private, max-age=300":"private, no-store";
 // Pilot captures are served only after a fresh permission check, without a transferable URL.
 const store=storage();const url=data.purpose==='face_reference'?null:await store.getUrl(data.final_key,profile,Math.max(1,Math.min(60,Math.floor((expiresAt-Date.now())/1000))));if(url)return new Response(null,{status:302,headers:{Location:url,"Cache-Control":cache,"Referrer-Policy":"no-referrer","Vary":"Cookie"}});
 const bytes=await store.get(data.final_key);return new Response(new Uint8Array(bytes),{headers:{"Content-Type":"image/webp","X-Content-Type-Options":"nosniff","Content-Security-Policy":"default-src 'none'","Cache-Control":cache,"Vary":"Cookie"}});
 }catch(error){return apiError(error);}}
export async function DELETE(request:NextRequest,{params}:Params){try{
 const {db}=await apiUser(request);const {id}=await params;if(!uuid(id))throw new Error("invalid_input");
 const {data,error}=await db.from("stored_objects").select("organization_id,location_id,student_id,purpose,staging_key,final_key").eq("id",id).single();
 if(error||!data||!["logo","team_logo","class_photo","student_photo"].includes(data.purpose))throw new Error("access_denied");
 const removed=data.purpose==="student_photo"?await db.rpc("remove_student_photo",{p_student:data.student_id!,p_photo:id}):data.purpose==="class_photo"?await db.rpc("remove_class_photo",{p_photo:id}):data.purpose==="team_logo"?await db.rpc("remove_team_logo",{p_org:data.organization_id,p_photo:id}):await db.rpc("remove_location_photo",{p_org:data.organization_id,p_location:data.location_id!,p_photo:id});
 if(removed.error)throw new Error("access_denied");
 if(["class_photo","student_photo"].includes(data.purpose)){
  try{const store=storage();await store.remove(data.staging_key);if(data.final_key)await store.remove(data.final_key);}
  catch{return new Response(null,{status:202,headers:{"Cache-Control":"private, no-store"}});}
 }
 return new Response(null,{status:204,headers:{"Cache-Control":"private, no-store"}});
 }catch(error){return apiError(error);}}
