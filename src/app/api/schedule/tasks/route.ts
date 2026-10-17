import { NextRequest,NextResponse } from "next/server";
import { apiUser,apiError,uuid } from "@/lib/auth/api";

export async function GET(request:NextRequest) {try {
 const org=request.nextUrl.searchParams.get("org");
 if(!org||!uuid(org))throw new Error("invalid_input");
 const {db}=await apiUser(request,false);
 const location=request.nextUrl.searchParams.get("location");if(location&&!uuid(location))throw new Error("invalid_input");
 const result=await db.rpc("session_photo_tasks",{p_org:org,p_location:location||null});
 if(result.error)throw new Error("service_not_configured");
 return NextResponse.json(result.data,{headers:{"Cache-Control":"private, no-store"}});
}catch(error){return apiError(error);}}
