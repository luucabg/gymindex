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
 if(error||!data||data.status!=="ready"||!data.final_key||new Date(data.expires_at)<new Date())throw new Error("access_denied");
 const profile=["logo","team_logo"].includes(data.purpose),cache=profile?"private, max-age=300":"private, no-store";
 const store=storage();const url=await store.getUrl(data.final_key,profile);if(url)return new Response(null,{status:302,headers:{Location:url,"Cache-Control":cache,"Referrer-Policy":"no-referrer","Vary":"Cookie"}});
 const bytes=await store.get(data.final_key);return new Response(new Uint8Array(bytes),{headers:{"Content-Type":"image/webp","X-Content-Type-Options":"nosniff","Content-Security-Policy":"default-src 'none'","Cache-Control":cache,"Vary":"Cookie"}});
 }catch(error){return apiError(error);}}
export async function DELETE(request:NextRequest,{params}:Params){try{
 const {db}=await apiUser(request);const {id}=await params;if(!uuid(id))throw new Error("invalid_input");
 const {data,error}=await db.from("stored_objects").select("organization_id,location_id,purpose").eq("id",id).single();
 if(error||!data||!["logo","team_logo"].includes(data.purpose))throw new Error("access_denied");
 const removed=data.purpose==="team_logo"?await db.rpc("remove_team_logo",{p_org:data.organization_id,p_photo:id}):await db.rpc("remove_location_photo",{p_org:data.organization_id,p_location:data.location_id!,p_photo:id});
 if(removed.error)throw new Error("access_denied");
 return new Response(null,{status:204,headers:{"Cache-Control":"private, no-store"}});
 }catch(error){return apiError(error);}}
