"use server";
import { requireUser } from "@/lib/auth/server";
import { isLocale } from "@/content/public-site";
import { privateCopy } from "@/content/private-app";
import { revalidatePath } from "next/cache";
import type { FormState } from "@/components/private/action-form";
export type MfaState=FormState&{qr?:string;factorId?:string};
export async function mfaAction(previous:MfaState,form:FormData):Promise<MfaState>{
 const value=String(form.get("locale"));const locale=isLocale(value)?value:"es";const t=privateCopy[locale];const {db,user}=await requireUser(locale);
 const {data:role}=await db.from("platform_roles").select("user_id").eq("user_id",user.id).maybeSingle();if(!role)return{error:t.accessDenied};
 if(form.get("operation")==="enroll"){
  const {data,error}=await db.auth.mfa.enroll({factorType:"totp",friendlyName:"gymindex"});if(error)return{error:t.error};
  return{qr:data.totp.qr_code,factorId:data.id};
 }
 const factorId=String(form.get("factor_id")||previous.factorId||"");const code=String(form.get("code")||"");
 if(!/^\d{6}$/.test(code))return{...previous,error:t.authError};
 const {error}=await db.auth.mfa.challengeAndVerify({factorId,code});if(error)return{...previous,error:t.authError};
 revalidatePath(`/${locale}/platform`);return{success:t.saved};
}
export async function pilotAction(_:FormState,form:FormData):Promise<FormState>{
 const value=String(form.get("locale"));const locale=isLocale(value)?value:"es";const {db}=await requireUser(locale);const t=privateCopy[locale];
 const {error}=await db.rpc("create_pilot",{p_name:String(form.get("name")),p_email:String(form.get("email")),p_country:String(form.get("country")),p_timezone:String(form.get("timezone")),p_locale:locale});
 if(error)return{error:t.error};revalidatePath(`/${locale}/platform`);return{success:t.saved};
}
