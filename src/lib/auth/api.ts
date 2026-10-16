import {NextRequest} from "next/server";
import {createClient,authConfigured,appOrigin} from "./server";
export async function apiUser(request:NextRequest,mutation=true){
 if(mutation&&request.headers.get("origin")!==appOrigin())throw new Error("origin_denied");
 if(!authConfigured())throw new Error("not_configured");
 const db=await createClient();const {data:{user},error}=await db.auth.getUser();
 if(error||!user?.email_confirmed_at)throw new Error("unauthorized");return{db,user};
}
export const uuid=(input:string)=>/^[a-f0-9]{8}-[a-f0-9]{4}-[1-8][a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(input);
export function apiError(error:unknown){
 const message=error instanceof Error?error.message:"request_failed";
 const status=message==="unauthorized"?401:message==="origin_denied"?403:message.includes("not_configured")?503:400;
 return Response.json({error:status===503?"service_unavailable":status===401?"unauthorized":"request_rejected"},{status,headers:{"Cache-Control":"private, no-store"}});
}
