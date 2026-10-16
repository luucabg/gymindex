import {mkdir,writeFile,readFile} from "node:fs/promises";
import path from "node:path";
export type Mail={id:string;to:string;subject:string;html:string};
export type MailConfig={provider:"local";directory:string}|{provider:"resend";key:string;allowedRecipient:string;from:string};
export const escapeHtml=(value:string)=>value.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]!);
export function invitationTemplate(locale:string,link:string){
 const copy=locale==='en'?['Invitation to gymindex','You have been invited to an academy on gymindex.','Accept invitation','Sign in with this email address. If you did not expect this invitation, ignore it. Never share your password.']:locale==='pt'?['Convite para o gymindex','Recebeu um convite para uma academia no gymindex.','Aceitar convite','Entre com este endereço de email. Se não esperava este convite, ignore-o. Nunca partilhe a sua palavra-passe.']:['Invitación a gymindex','Te han invitado a una academia en gymindex.','Aceptar invitación','Accede con este correo. Si no esperabas esta invitación, ignórala. No compartas tu contraseña.'];
 return{subject:copy[0],html:`<p>${copy[1]}</p><p><a href="${escapeHtml(link)}">${copy[2]}</a></p><p>${copy[3]}</p>`};
}
export async function deliverMail(mail:Mail,config:MailConfig){
 if(!/^[a-f0-9-]{36}$/.test(mail.id))throw new Error("invalid_message_id");
 if(config.provider==="local"){
  if(!mail.to.toLowerCase().endsWith("@example.test"))throw new Error("recipient_not_allowed");
  await mkdir(config.directory,{recursive:true});const file=path.join(config.directory,`${mail.id}.json`);const body=JSON.stringify(mail);
  try{await writeFile(file,body,{flag:"wx",mode:0o600});}catch(error){if((error as NodeJS.ErrnoException).code!=="EEXIST")throw error;if(await readFile(file,"utf8")!==body)throw new Error("idempotency_conflict");}
  return `local:${mail.id}`;
 }
 if(!config.key||!config.allowedRecipient||mail.to.toLowerCase()!==config.allowedRecipient.toLowerCase()||config.from!=="onboarding@resend.dev")throw new Error("recipient_not_allowed");
 const response=await fetch("https://api.resend.com/emails",{method:"POST",headers:{Authorization:`Bearer ${config.key}`,"Content-Type":"application/json","Idempotency-Key":`gymindex/${mail.id}`},body:JSON.stringify({from:config.from,to:[mail.to],subject:mail.subject,html:mail.html}),signal:AbortSignal.timeout(15000)});
 if(!response.ok)throw new Error(`mail_http_${response.status}`);const result=await response.json();if(typeof result.id!=="string")throw new Error("invalid_provider_response");return result.id;
}
