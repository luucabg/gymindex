import Link from "next/link";
import { notFound } from "next/navigation";
import { Brand } from "@/components/brand";
import { Heading } from "@/components/private/academy-pages";
import { ActionForm } from "@/components/private/action-form";
import { ContextFields,TimezoneField } from "@/components/private/fields";
import { MfaForm } from "@/components/private/mfa-form";
import { isLocale } from "@/content/public-site";
import { privateCopy,tr } from "@/content/private-app";
import { requireUser } from "@/lib/auth/server";
import { checked } from "@/modules/core/data";
import { pilotAction } from "@/modules/platform/actions";
import { stripeConfigured } from "@/lib/payments/stripe";
import "@/styles/private.css";
export const dynamic="force-dynamic";
export default async function Page({params}:{params:Promise<{locale:string}>}){
 const {locale}=await params;if(!isLocale(locale))notFound();const {db,user}=await requireUser(locale);const t=privateCopy[locale];
 const role=await db.from("platform_roles").select("user_id").eq("user_id",user.id).maybeSingle();if(role.error||!role.data)notFound();
 const {data:assurance}=await db.auth.mfa.getAuthenticatorAssuranceLevel();
 if(assurance?.currentLevel!=="aal2"){
  const factors=await db.auth.mfa.listFactors();return <main className="organization-picker"><Brand/><h1>{t.security}</h1><MfaForm locale={locale} factorId={factors.data?.totp.find(f=>f.status==="verified")?.id}/></main>;
 }
 const organizations=checked(await db.rpc("platform_overview").returns<{organization_id:string;name:string;status:string;expires_at:string;locations:number;owner_email:string|null}[]>());
 const fileProvider=process.env.OBJECT_STORAGE_PROVIDER;
 const fileStatus=fileProvider==='local'?tr(locale,'Local, solo desarrollo','Local, development only','Local, apenas desenvolvimento'):fileProvider==='r2'?tr(locale,'R2 seleccionado, comprobar conexión','R2 selected, connection check required','R2 selecionado, verificar ligação'):tr(locale,'Sin configurar','Not configured','Por configurar');
 return <main className="app-main"><Link href={`/${locale}`}><Brand/></Link><section className="app-section"><Heading title={tr(locale,"Administración de gymindex","gymindex administration","Administração do gymindex")}/><div className="app-table-wrap"><table className="app-table"><thead><tr><th>{t.name}</th><th>{t.owner}</th><th>{t.status}</th><th>{t.location}</th></tr></thead><tbody>{organizations.map(org=><tr key={org.organization_id}><td>{org.name}</td><td>{org.owner_email||t.pending}</td><td>{org.status}</td><td>{org.locations}</td></tr>)}</tbody></table></div></section>
 <section className="app-editor"><h2>{tr(locale,"Crear academia piloto","Create a pilot academy","Criar academia piloto")}</h2><p className="field-hint">{tr(locale,"Acceso de piloto durante 30 días. No crea una factura ni un pago.","Pilot access for 30 days. No invoice or payment is created.","Acesso piloto durante 30 dias. Não cria uma fatura nem um pagamento.")}</p><ActionForm action={pilotAction} label={t.save} locale={locale}><ContextFields locale={locale} operation="pilot"/><label>{t.name}<input name="name" minLength={2} maxLength={100} required/></label><label>{t.email}<input name="email" type="email" required/></label><input type="hidden" name="country" value="ES"/><TimezoneField locale={locale}/></ActionForm></section>
 <section className="app-section"><h2>{tr(locale,"Integraciones del entorno","Environment integrations","Integrações do ambiente")}</h2><ul className="checklist"><li>Supabase Auth: {tr(locale,'sesión y MFA verificados','session and MFA verified','sessão e MFA verificados')}</li><li>{tr(locale,'Archivos privados','Private files','Ficheiros privados')}: {fileStatus}</li><li>{stripeConfigured()?tr(locale,'Stripe sandbox configurado. La identidad se comprueba en cada operación.','Stripe sandbox configured. Account identity is checked for each operation.','Stripe sandbox configurado. A identidade é verificada em cada operação.'):tr(locale,"Pagos: desactivados hasta configurar el sandbox","Payments: disabled until sandbox setup","Pagamentos: desativados até configurar o sandbox")}</li><li>{tr(locale,"Reconocimiento facial: desactivado","Facial recognition: disabled","Reconhecimento facial: desativado")}</li></ul></section></main>;
}
