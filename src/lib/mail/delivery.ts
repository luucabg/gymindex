import {mkdir,writeFile,readFile} from "node:fs/promises";
import path from "node:path";
export {escapeHtml,invitationTemplate} from './template.ts';
export type Mail={id:string;to:string;subject:string;html:string;text?:string};
export type MailConfig={provider:"local";directory:string}|{provider:"resend";key:string;allowedRecipients:string[]|null;from:string;environment:string;replyTo?:string};
// The public installation can retain staging send restrictions. Its event namespace
// must still differ from the isolated payment project; it grants no send permissions.
export function mailEventEnvironment(env:Partial<NodeJS.ProcessEnv>):string|undefined{
 if(!env.APP_ENV||!['production','staging','development'].includes(env.APP_ENV))return;
 try{
  const url=new URL(env.APP_URL||'');
  if(!['http:','https:'].includes(url.protocol)||url.username||url.password||url.search||url.hash||url.pathname!=='/')return;
  if(url.origin==='https://gymindex.app')return 'production';
  if(url.origin==='https://staging.gymindex.app')return 'staging';
  if(env.APP_ENV==='development'&&!env.VERCEL&&['localhost','127.0.0.1','[::1]'].includes(url.hostname))return 'development';
 }catch{return;}
}
export function mailConfig(env:Partial<NodeJS.ProcessEnv>):MailConfig|null{
 if(env.MAIL_PROVIDER==='local'&&env.APP_ENV==='development'&&!env.VERCEL)return{provider:'local',directory:'.local-data/mail'};
 if(env.MAIL_PROVIDER!=='resend'||!env.RESEND_API_KEY)return null;
 const environment=mailEventEnvironment(env);if(!environment)return null;
 const recipients=(env.MAIL_ALLOWED_RECIPIENTS||'').split(',').map(s=>s.trim().toLowerCase()).filter(Boolean);
 const unrestricted=env.APP_ENV==='production'&&environment==='production';
 if(!unrestricted&&!recipients.length)return null;
 return{provider:'resend',key:env.RESEND_API_KEY,...(env.SUPPORT_EMAIL==='soporte@gymindex.app'?{replyTo:env.SUPPORT_EMAIL}:{}),from:'gymindex <no-reply@gymindex.app>',environment,allowedRecipients:unrestricted?null:recipients};
}
export function recipientAllowed(recipient:string,config:MailConfig){
 return config.provider==='local'?recipient.toLowerCase().endsWith('@example.test'):!recipient.toLowerCase().endsWith('.test')&&(config.allowedRecipients===null||config.allowedRecipients.includes(recipient.toLowerCase()));
}
export async function deliverMail(mail:Mail,config:MailConfig){
 if(!/^[a-f0-9-]{36}$/.test(mail.id))throw new Error("invalid_message_id");
 if(config.provider==="local"){
  if(!mail.to.toLowerCase().endsWith("@example.test"))throw new Error("recipient_not_allowed");
  await mkdir(config.directory,{recursive:true});const file=path.join(config.directory,`${mail.id}.json`);const body=JSON.stringify(mail);
  try{await writeFile(file,body,{flag:"wx",mode:0o600});}catch(error){if((error as NodeJS.ErrnoException).code!=="EEXIST")throw error;if(await readFile(file,"utf8")!==body)throw new Error("idempotency_conflict");}
  return `local:${mail.id}`;
 }
 if(!config.key||!recipientAllowed(mail.to,config)||config.from!=="gymindex <no-reply@gymindex.app>")throw new Error("recipient_not_allowed");
 const response=await fetch("https://api.resend.com/emails",{method:"POST",headers:{Authorization:`Bearer ${config.key}`,"Content-Type":"application/json","Idempotency-Key":`gymindex/${mail.id}`},body:JSON.stringify({from:config.from,...(config.replyTo?{reply_to:config.replyTo}:{}),to:[mail.to],subject:mail.subject,html:mail.html,text:mail.text,tags:[{name:'gymindex_environment',value:config.environment}]}),signal:AbortSignal.timeout(12000)});
 if(!response.ok)throw new Error(`mail_http_${response.status}`);const result=await response.json();if(typeof result.id!=="string")throw new Error("invalid_provider_response");return result.id;
}
