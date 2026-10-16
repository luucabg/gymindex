import {NextRequest} from "next/server";
import {apiUser,apiError} from "@/lib/auth/api";
import {csvCell} from "@/lib/payments/money";
export async function GET(request:NextRequest){try{
 const {db,user}=await apiUser(request,false);const slug=request.nextUrl.searchParams.get("org");const kind=request.nextUrl.searchParams.get("kind");
 const {data:org}=await db.from("organizations").select("id").eq("slug",slug||"").single();if(!org)throw new Error("access_denied");
 const {data:membership}=await db.from("organization_memberships").select("role,status").eq("organization_id",org.id).eq("user_id",user.id).single();
 if(!membership||membership.status!=="active"||membership.role==="instructor")throw new Error("access_denied");
 if(kind!=="payments")throw new Error("invalid_report");
 const today=new Date().toISOString().slice(0,10),from=request.nextUrl.searchParams.get("from")||today.slice(0,8)+"01",to=request.nextUrl.searchParams.get("to")||today;
 if(!/^\d{4}-\d{2}-\d{2}$/.test(from)||!/^\d{4}-\d{2}-\d{2}$/.test(to)||!Number.isFinite(Date.parse(from))||!Number.isFinite(Date.parse(to))||Date.parse(to)<Date.parse(from)||(Date.parse(to)-Date.parse(from))/86400000>366)throw new Error("invalid_date_range");
 const result=await db.rpc("export_payments",{p_org:org.id,p_from:from,p_to:to});if(result.error)throw new Error("query_failed");
 if(result.data.length>1000)return Response.json({error:"report_limit_use_date_range"},{status:422});
 const header=["date","amount_minor","currency","method","reference"];
 const rows=result.data.map(row=>[row.paid_at,row.amount,row.currency,row.method,row.reference]);
 const csv=[header,...rows].map(row=>row.map(csvCell).join(",")).join("\r\n");
 return new Response("\ufeff"+csv,{headers:{"Content-Type":"text/csv;charset=utf-8","Content-Disposition":"attachment; filename=gymindex-payments.csv","Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff"}});
 }catch(error){return apiError(error);}}
