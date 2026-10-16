"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/server";
import { isLocale } from "@/content/public-site";
import { privateCopy,tr } from "@/content/private-app";
import type { FormState } from "@/components/private/action-form";

export async function coreAction(_:FormState, form:FormData):Promise<FormState> {
  const requested=String(form.get("locale")); const locale=isLocale(requested)?requested:"es";
  const t=privateCopy[locale]; const {db}=await requireUser(locale);
  const value=(key:string)=>String(form.get(key)||"");
  const operation=value("operation"); const org=value("organization_id");
  let result:{data:unknown;error:{message:string;code?:string}|null};
  switch(operation) {
    case "organization": result=await db.rpc("create_organization",{p_name:value("name"),p_country:value("country"),p_timezone:value("timezone"),p_locale:locale,p_disciplines:form.getAll("disciplines").map(String)}); break;
    case "onboarding": result=await db.rpc("save_onboarding",{p_org:org,p_step:Number(value("step")),p_team:value("team_size")||null,p_students:value("student_range")||null,p_priorities:form.getAll("priorities").map(String)}); break;
    case "location": result=await db.rpc("save_location",{p_org:org,p_id:value("id"),p_name:value("name"),p_timezone:value("timezone")}); break;
    case "student": result=await db.rpc("save_student",{p_org:org,p_location:value("location_id"),p_id:value("id"),p_name:value("name"),p_discipline:value("discipline"),p_grade:value("grade"),p_active:value("active")!=="false"}); break;
    case "session": result=await db.rpc("save_session",{p_org:org,p_location:value("location_id"),p_id:value("id"),p_title:value("title"),p_discipline:value("discipline"),p_local_start:value("starts_at"),p_duration:Number(value("duration_minutes")),p_status:value("status")||"scheduled"}); break;
    case "attendance": result=await db.rpc("record_attendance",{p_session:value("session_id"),p_student:value("student_id"),p_present:value("present")==="true"}); break;
    case "revoke": result=await db.rpc("revoke_membership",{p_org:org,p_user:value("user_id")}); break;
    default: return {error:t.accessDenied};
  }
  if(result.error) return {error:result.error.message.includes("trial_expired")?t.expired:result.error.message.includes("invalid_dst_time")?tr(locale,"Esa hora no existe por el cambio de hora en esta sede. Elige otra hora.","That local time does not exist because the clocks change at this location. Choose another time.","Essa hora não existe devido à mudança de hora neste local. Escolha outra hora."):result.error.code==="42501"?t.accessDenied:t.error};
  revalidatePath(`/${locale}/app`,"layout");
  revalidatePath(`/${locale}/onboarding`);
  if(operation==="location" && value("onboarding")==="true") {
    const progress=await db.rpc("save_onboarding",{p_org:org,p_step:4});
    if(progress.error) return {error:t.error};
  }
  if(value("exit")==="true") {await db.auth.signOut();redirect(`/${locale}/login`);}
  if(operation==="organization"||operation==="onboarding"||(operation==="location"&&value("onboarding")==="true"))redirect(operation==="onboarding"&&Number(value("step"))===5?`/${locale}/app`:`/${locale}/onboarding`);
  return {success:t.saved};
}
