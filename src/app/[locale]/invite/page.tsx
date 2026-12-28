import Link from "next/link";
import { notFound } from "next/navigation";
import { Brand } from "@/components/brand";
import { ActionForm } from "@/components/private/action-form";
import { ContextFields } from "@/components/private/fields";
import { isLocale } from "@/content/public-site";
import { tr,privateCopy } from "@/content/private-app";
import { createClient } from "@/lib/auth/server";
import { teamAction } from "@/modules/team/actions";
import { signOut } from "@/modules/auth/actions";
import { AppLanguages } from "@/components/private/app-languages";
import "@/styles/private.css";
export default async function Page({params,searchParams}:{params:Promise<{locale:string}>;searchParams:Promise<{token?:string|string[]}>}){
 const {locale}=await params;const {token}=await searchParams;if(!isLocale(locale))notFound();
 if(typeof token!=='string'||!/^[a-f0-9]{64}$/.test(token))return <main className="organization-picker"><header className="invitation-header"><Link href={`/${locale}`} aria-label="gymindex"><Brand/></Link><AppLanguages locale={locale}/></header><h1>{tr(locale,'El enlace de invitación no es válido','Invalid invitation link','A ligação do convite não é válida')}</h1><p>{tr(locale,'Abre el enlace completo del correo o pide a tu academia que te envíe una nueva invitación.','Open the full link from your email or ask your academy to send a new invitation.','Abra a ligação completa do email ou peça à sua academia um novo convite.')}</p><Link className="back-link" href={`/${locale}/login`}>{privateCopy[locale].login}</Link></main>;
 const db=await createClient();const {data:{user}}=await db.auth.getUser();const next=encodeURIComponent(`/${locale}/invite?token=${token}`);
 return <main className="organization-picker"><Brand/><h1>{tr(locale,"Forma parte del equipo","Join the team","Faça parte da equipa")}</h1>{user?.email_confirmed_at?<><p>{user.email}</p><ActionForm action={teamAction} label={tr(locale,"Aceptar invitación","Accept invitation","Aceitar convite")} locale={locale}><ContextFields locale={locale} operation="accept"/><input type="hidden" name="token" value={token}/></ActionForm><form action={signOut} className="app-section"><input type="hidden" name="locale" value={locale}/><input type="hidden" name="next" value={`/${locale}/invite?token=${token}`}/><button className="button button-outline">{tr(locale,"Usar otra cuenta","Use another account","Usar outra conta")}</button></form></>:<><p>{tr(locale,"Accede con el correo que ha recibido la invitación.","Sign in with the email address that received this invitation.","Entre com o email que recebeu este convite.")}</p><div className="app-tab-links"><Link href={`/${locale}/login?next=${next}`}>{privateCopy[locale].login}</Link><Link href={`/${locale}/register?next=${next}`}>{privateCopy[locale].register}</Link></div></>}</main>;
}
