"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/server";
import { isLocale } from "@/content/public-site";
import { privateCopy,tr } from "@/content/private-app";
import type { FormState } from "@/components/private/action-form";
import {sendInvitation} from "@/lib/mail/runtime";
export async function teamAction(_:FormState,form:FormData):Promise<FormState>{
 const selected=String(form.get("locale"));const locale=isLocale(selected)?selected:"es";const t=privateCopy[locale];const {db}=await requireUser(locale);
 const operation=String(form.get("operation"));let result;
 let org=String(form.get("organization_id")),email=String(form.get("email")).trim();
 if(operation==="invite") result=await db.rpc("invite_member",{p_org:String(form.get("organization_id")),p_email:String(form.get("email")).trim(),p_role:String(form.get("role")),p_locations:form.getAll("locations").map(String)});
 else if(operation==="revoke-invitation") result=await db.rpc("revoke_invitation",{p_id:String(form.get("id"))});
 else if(operation==="accept") result=await db.rpc("accept_invitation",{p_token:String(form.get("token"))});
 else if(operation==="resend-invitation"){
  const {data}=await db.from('organization_invitations').select('organization_id,email').eq('id',String(form.get('id'))).single();
  if(!data)return{error:t.accessDenied};org=data.organization_id;email=data.email;
  result=await db.rpc('resend_invitation',{p_id:String(form.get('id'))});
 }
 else return {error:t.accessDenied};
 if(result.error?.message==='rate_limited')return{error:tr(locale,'Espera un minuto antes de reenviar. Si sigue fallando, se ha alcanzado el límite de invitaciones.','Wait one minute before resending. If it still fails, the invitation limit has been reached.','Aguarde um minuto antes de reenviar. Se continuar a falhar, foi atingido o limite de convites.')};
 if(result.error)return{error:operation==="accept"?tr(locale,"La invitación no es válida para esta cuenta, ha caducado o ya se ha utilizado. Usa el correo que recibió la invitación o pide a tu academia un nuevo enlace.","This invitation does not match this account, has expired or has already been used. Use the email that received the invitation or ask your academy for a new link.","O convite não corresponde a esta conta, expirou ou já foi utilizado. Use o email que recebeu o convite ou peça uma nova ligação à sua academia."):t.error};
 const sending=operation==='invite'||operation==='resend-invitation';
 const sent=sending&&await sendInvitation(org,email,result.data as string);
 revalidatePath(`/${locale}/app`,"layout");
 revalidatePath(`/${locale}/platform`);
 if(operation==="accept"){
  // Open the accepted academy even if another academy's onboarding is unfinished.
  const {data:org}=await db.from("organizations").select("slug").eq("id",result.data as string).maybeSingle();
  redirect(org?`/${locale}/app/o/${org.slug}`:`/${locale}/app`);
 }
 return{success:sending?(sent?tr(locale,"Invitación enviada. Puedes consultar su entrega en la lista.","Invitation sent. Check delivery in the list.","Convite enviado. Consulte a entrega na lista."):tr(locale,"Invitación guardada. El envío está pendiente; consulta su estado en la lista.","Invitation saved. Delivery is pending; check its status in the list.","Convite guardado. O envio está pendente; consulte o estado na lista.")):t.saved};
}
