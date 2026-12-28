"use server";
import { requireUser } from "@/lib/auth/server";
import { isLocale } from "@/content/public-site";
import { privateCopy } from "@/content/private-app";
import { revalidatePath } from "next/cache";
import type { FormState } from "@/components/private/action-form";
import {sendInvitation} from "@/lib/mail/runtime";
import {isAcademyTimezone} from '@/lib/geography';
export type MfaState=FormState&{qr?:string;factorId?:string};
export async function mfaAction(previous:MfaState,form:FormData):Promise<MfaState>{
 const value=String(form.get("locale"));const locale=isLocale(value)?value:"es";const t=privateCopy[locale];const {db,user}=await requireUser(locale);
 const {data:role}=await db.from("platform_roles").select("user_id").eq("user_id",user.id).maybeSingle();if(!role)return{error:t.accessDenied};
 if(form.get("operation")==="enroll"){
  const factors=await db.auth.mfa.listFactors();if(factors.error)return{error:t.error};
  const verified=factors.data.totp.find(f=>f.status==="verified");
  if(verified)return{factorId:verified.id};
  // Restart only this user's unfinished gymindex setup. Verified factors remain intact.
  for(const factor of factors.data.all.filter(f=>f.factor_type==="totp"&&f.status==="unverified"&&f.friendly_name==="gymindex")){
   const removed=await db.auth.mfa.unenroll({factorId:factor.id});if(removed.error)return{error:t.error};
  }
  const {data,error}=await db.auth.mfa.enroll({factorType:"totp",friendlyName:"gymindex",issuer:"gymindex"});if(error)return{error:t.error};
  // The SDK returns a raw SVG data URL, including whitespace invalid for next/image.
  const svg=data.totp.qr_code.slice(data.totp.qr_code.indexOf(",")+1);
  return{qr:`data:image/svg+xml;base64,${Buffer.from(svg,"utf8").toString("base64")}`,factorId:data.id};
 }
 const factorId=String(form.get("factor_id")||previous.factorId||"");const code=String(form.get("code")||"");
 if(!/^\d{6}$/.test(code))return{...previous,error:t.authError};
 const {error}=await db.auth.mfa.challengeAndVerify({factorId,code});if(error)return{...previous,error:t.authError};
 revalidatePath(`/${locale}/platform`);return{success:t.saved};
}
export async function pilotAction(_:FormState,form:FormData):Promise<FormState>{
 const value=String(form.get("locale"));const locale=isLocale(value)?value:"es";const {db}=await requireUser(locale);const t=privateCopy[locale];
 if(!isAcademyTimezone(String(form.get('country')),String(form.get('timezone'))))return{error:t.error};
 const {data,error}=await db.rpc("create_pilot",{p_name:String(form.get("name")),p_email:String(form.get("email")),p_country:String(form.get("country")),p_timezone:String(form.get("timezone")),p_locale:locale});
 if(error||!data)return{error:t.error};await sendInvitation(data,String(form.get("email")).trim());revalidatePath(`/${locale}/platform`);return{success:t.saved};
}
