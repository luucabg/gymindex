"use server";
import {revalidatePath} from "next/cache";
import {requireUser} from "@/lib/auth/server";
import {isLocale} from "@/content/public-site";
import {privateCopy} from "@/content/private-app";
import {parseAmount} from "@/lib/payments/money";
import type {FormState} from "@/components/private/action-form";
export async function billingAction(_:FormState,form:FormData):Promise<FormState>{
 const selected=String(form.get("locale"));const locale=isLocale(selected)?selected:"es";const t=privateCopy[locale];const {db}=await requireUser(locale);const v=(key:string)=>String(form.get(key)||"");
 try{
  let result;
  switch(v("operation")){
   case "entity":result=await db.rpc("save_billing_entity",{p_org:v("organization_id"),p_location:v("location_id"),p_id:v("id"),p_name:v("name"),p_country:v("country")});break;
   case "due":result=await db.rpc("create_due",{p_org:v("organization_id"),p_location:v("location_id"),p_id:v("id"),p_student:v("student_id"),p_concept:v("concept"),p_amount:parseAmount(v("amount")),p_due:v("due_on")});break;
   case "payment":result=await db.rpc("record_payment",{p_due:v("due_id"),p_id:v("id"),p_amount:parseAmount(v("amount")),p_method:v("method"),p_paid_at:new Date(`${v("paid_on")}T12:00:00Z`).toISOString(),p_reference:v("reference")});break;
   case "refund":result=await db.rpc("refund_manual_payment",{p_payment:v("payment_id"),p_id:v("id"),p_amount:parseAmount(v("amount")),p_reason:v("reason")});break;
   case "plan":result=await db.rpc("create_plan",{p_org:v("organization_id"),p_location:v("location_id"),p_id:v("id"),p_name:v("name"),p_amount:parseAmount(v("amount"))});break;
   case "void":result=await db.rpc("void_manual_due",{p_due:v("due_id"),p_reason:v("reason")});break;
   case "archive-plan":result=await db.rpc("archive_plan",{p_id:v("plan_id")});break;
   default:return{error:t.accessDenied};
  }
  if(result.error)return{error:result.error.message.includes("trial_expired")?t.expired:t.error};
  revalidatePath(`/${locale}/app`,"layout");return{success:t.saved};
 }catch{return{error:t.error};}
}
