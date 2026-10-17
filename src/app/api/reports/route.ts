import {NextRequest} from "next/server";
import {apiUser,apiError,uuid} from "@/lib/auth/api";
import {csvCell} from "@/lib/payments/money";
import {validReportRange} from "@/lib/report-dates";
export async function GET(request:NextRequest){try{
 const {db,user}=await apiUser(request,false);const slug=request.nextUrl.searchParams.get("org");const kind=request.nextUrl.searchParams.get("kind");
 const {data:org}=await db.from("organizations").select("id,timezone").eq("slug",slug||"").single();if(!org)throw new Error("access_denied");
 const {data:membership}=await db.from("organization_memberships").select("role,status").eq("organization_id",org.id).eq("user_id",user.id).single();
 if(!membership||membership.status!=="active"||membership.role==="instructor")throw new Error("access_denied");
 if(kind!=="payments")throw new Error("invalid_report");
 const today=new Intl.DateTimeFormat("sv-SE",{timeZone:org.timezone}).format(new Date()),from=request.nextUrl.searchParams.get("from")??today.slice(0,8)+"01",to=request.nextUrl.searchParams.get("to")??today;
 if(!validReportRange(from,to))throw new Error("invalid_date_range");
 const location=request.nextUrl.searchParams.get("location");
 if(location){if(!uuid(location))throw new Error("invalid_input");const selected=await db.from("locations").select("id").eq("id",location).eq("organization_id",org.id).maybeSingle();if(selected.error||!selected.data)throw new Error("access_denied");}
 const result=await db.rpc("export_payments",{p_org:org.id,p_from:from,p_to:to,p_location:location});if(result.error)throw new Error("query_failed");
 if(result.data.length>1000)return Response.json({error:"report_limit_use_date_range"},{status:422});
 const header=["date","amount_minor","currency","method","reference"];
 const rows=result.data.map(row=>[row.paid_at,row.amount,row.currency,row.method,row.reference]);
 const csv=[header,...rows].map(row=>row.map(csvCell).join(",")).join("\r\n");
 return new Response("\ufeff"+csv,{headers:{"Content-Type":"text/csv;charset=utf-8","Content-Disposition":"attachment; filename=gymindex-payments.csv","Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff"}});
 }catch(error){return apiError(error);}}
