"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/server";
import { isLocale } from "@/content/public-site";
import { privateCopy,tr } from "@/content/private-app";
import type { FormState } from "@/components/private/action-form";
export async function teamAction(_:FormState,form:FormData):Promise<FormState>{
 const selected=String(form.get("locale"));const locale=isLocale(selected)?selected:"es";const t=privateCopy[locale];const {db}=await requireUser(locale);
 const operation=String(form.get("operation"));let result;
 if(operation==="invite") result=await db.rpc("invite_member",{p_org:String(form.get("organization_id")),p_email:String(form.get("email")).trim(),p_role:String(form.get("role")),p_locations:form.getAll("locations").map(String)});
 else if(operation==="revoke-invitation") result=await db.rpc("revoke_invitation",{p_id:String(form.get("id"))});
 else if(operation==="accept") result=await db.rpc("accept_invitation",{p_token:String(form.get("token"))});
 else return {error:t.accessDenied};
 if(result.error)return{error:operation==="accept"?tr(locale,"La invitación no es válida para esta cuenta, ha caducado o ya se ha utilizado.","This invitation does not match this account, has expired or has already been used.","O convite não corresponde a esta conta, expirou ou já foi utilizado."):t.error};
 revalidatePath(`/${locale}/app`,"layout");
 if(operation==="accept"){
  // Open the accepted academy even if another academy's onboarding is unfinished.
  const {data:org}=await db.from("organizations").select("slug").eq("id",result.data as string).maybeSingle();
  redirect(org?`/${locale}/app/o/${org.slug}`:`/${locale}/app`);
 }
 return{success:operation==="invite"?tr(locale,"Invitación guardada para enviar.","Invitation queued for sending.","Convite guardado para envio."):t.saved};
}
