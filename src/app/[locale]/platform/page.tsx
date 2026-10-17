import Link from "next/link";
import { notFound } from "next/navigation";
import { Brand } from "@/components/brand";
import { Heading } from "@/components/private/academy-pages";
import { ActionForm } from "@/components/private/action-form";
import { ContextFields,TimezoneField } from "@/components/private/fields";
import { MfaForm } from "@/components/private/mfa-form";
import { AppLanguages } from "@/components/private/app-languages";
import { isLocale } from "@/content/public-site";
import { privateCopy,tr,subscriptionStatuses } from "@/content/private-app";
import { requireUser } from "@/lib/auth/server";
import { checked } from "@/modules/core/data";
import { pilotAction } from "@/modules/platform/actions";
import { signOut } from "@/modules/auth/actions";
import { stripeConfigured } from "@/lib/payments/stripe";
import { teamAction } from "@/modules/team/actions";
import { mailStatuses } from "@/lib/mail/status";
import {OperationsStatus} from "@/components/private/operations-status";
import "@/styles/private.css";
export const dynamic="force-dynamic";
export default async function Page({params,searchParams}:{params:Promise<{locale:string}>;searchParams:Promise<{q?:string|string[];invitation?:string|string[]}>}){
 const {locale}=await params;if(!isLocale(locale))notFound();const {db,user}=await requireUser(locale);const t=privateCopy[locale];
 const role=await db.from("platform_roles").select("user_id").eq("user_id",user.id).maybeSingle();if(role.error||!role.data)notFound();
 const navigation=<header className="platform-navigation"><Link href={`/${locale}/platform`} aria-label="gymindex"><Brand/></Link><div><Link className="back-link" href={`/${locale}/app`}>{tr(locale,"Mis academias","My academies","As minhas academias")}</Link><AppLanguages locale={locale}/><form action={signOut}><input type="hidden" name="locale" value={locale}/><button className="button button-outline">{t.signout}</button></form></div></header>;
 const {data:assurance}=await db.auth.mfa.getAuthenticatorAssuranceLevel();
 if(assurance?.currentLevel!=="aal2"){
  const factors=await db.auth.mfa.listFactors();return <>{navigation}<main className="organization-picker"><h1>{t.security}</h1><MfaForm locale={locale} factorId={factors.data?.totp.find(f=>f.status==="verified")?.id}/></main></>;
 }
 const organizations=checked(await db.rpc("platform_overview").returns<{organization_id:string;name:string;status:string;expires_at:string;locations:number;owner_email:string|null}[]>());
 const filters=await searchParams;
 const query=(typeof filters.q==='string'?filters.q:'').trim().slice(0,100);
 const visible=organizations.filter(org=>`${org.name} ${org.owner_email||""}`.toLocaleLowerCase(locale).includes(query.toLocaleLowerCase(locale)));
 const selected=organizations.find(org=>org.organization_id===filters.invitation&&!org.owner_email);
 const [pendingResult,deliveryResult]=selected?await Promise.all([
  db.from('organization_invitations').select('id,email,expires_at').eq('organization_id',selected.organization_id).eq('role','owner').eq('status','pending').order('created_at',{ascending:false}).limit(1),
  db.rpc('invitation_delivery',{p_org:selected.organization_id}),
 ]):[];
 const pending=pendingResult?checked(pendingResult)[0]:null;
 const delivery=deliveryResult?checked(deliveryResult).find(item=>item.invitation_id===pending?.id)?.delivery:null;
 const fileProvider=process.env.OBJECT_STORAGE_PROVIDER;
 const fileStatus=fileProvider==='local'?tr(locale,'Almacenamiento local','Local storage','Armazenamento local'):fileProvider==='r2'?tr(locale,'Cloudflare R2 configurado','Cloudflare R2 configured','Cloudflare R2 configurado'):tr(locale,'Sin configurar','Not configured','Por configurar');
 return <>{navigation}<main className="app-main"><section className="app-section"><Heading title={tr(locale,"Administración de gymindex","gymindex administration","Administração do gymindex")}><Link className="button button-blue" href="#pilot">{tr(locale,"Crear academia piloto","Create a pilot academy","Criar academia piloto")}</Link></Heading><form className="filter-form"><label>{tr(locale,"Buscar academia","Find an academy","Procurar academia")}<input type="search" name="q" maxLength={100} defaultValue={query} placeholder={tr(locale,"Nombre o correo del propietario","Name or owner email","Nome ou email do proprietário")}/></label><button className="button button-outline">{tr(locale,"Buscar","Search","Procurar")}</button>{query&&<Link className="back-link" href={`/${locale}/platform`}>{t.reset}</Link>}</form><div className="app-table-wrap"><table className="app-table"><thead><tr><th>{t.name}</th><th>{t.owner}</th><th>{t.status}</th><th>{t.location}</th></tr></thead><tbody>{visible.map(org=><tr key={org.organization_id}><td>{org.name}</td><td>{org.owner_email||<Link className="back-link" href={'/'+locale+'/platform?q='+encodeURIComponent(query)+'&invitation='+org.organization_id+'#invitation'}>{tr(locale,'Revisar invitación','Review invitation','Rever convite')}</Link>}</td><td>{tr(locale,...(subscriptionStatuses[org.status]||["Estado no disponible","Status unavailable","Estado indisponível"]))}</td><td>{org.locations}</td></tr>)}</tbody></table></div>{!visible.length&&<p className="app-notice app-section">{query?t.noResults:t.noData}</p>}{organizations.length===200&&<p className="field-hint">{tr(locale,"Se muestran las 200 academias más recientes.","Showing the 200 most recent academies.","A mostrar as 200 academias mais recentes.")}</p>}</section>
 {selected&&pending&&<section className="app-editor" id="invitation"><h2>{tr(locale,'Invitación del propietario','Owner invitation','Convite do proprietário')}</h2><p>{selected.name}</p><dl className="invitation-summary"><dt>{t.email}</dt><dd>{pending.email}</dd><dt>{tr(locale,'Entrega del correo','Email delivery','Entrega do email')}</dt><dd>{tr(locale,...(mailStatuses[delivery||'pending']||mailStatuses.pending))}</dd><dt>{tr(locale,'Válida hasta','Valid until','Válido até')}</dt><dd>{new Intl.DateTimeFormat(locale,{dateStyle:'medium',timeZone:'UTC'}).format(new Date(pending.expires_at))}</dd></dl><p className="field-hint">{tr(locale,'Al reenviar, el enlace anterior deja de funcionar. La academia se conserva.','Resending invalidates the previous link. The academy is kept.','Ao reenviar, o link anterior deixa de funcionar. A academia é mantida.')}</p><ActionForm action={teamAction} label={tr(locale,'Reenviar invitación','Resend invitation','Reenviar convite')} locale={locale}><ContextFields locale={locale} operation="resend-invitation" id={pending.id}/></ActionForm></section>}
 <section className="app-editor" id="pilot"><h2>{tr(locale,"Crear academia piloto","Create a pilot academy","Criar academia piloto")}</h2><p className="field-hint">{tr(locale,"Acceso de piloto durante 30 días. No crea una factura ni un pago.","Pilot access for 30 days. No invoice or payment is created.","Acesso piloto durante 30 dias. Não cria uma fatura nem um pagamento.")}</p><ActionForm action={pilotAction} label={t.save} locale={locale}><ContextFields locale={locale} operation="pilot"/><label>{t.name}<input name="name" minLength={2} maxLength={100} required/></label><label>{t.email}<input name="email" type="email" required/></label><label>{tr(locale,"País","Country","País")}<select name="country" defaultValue="ES">{["ES","IE","PT","BR","GB"].map(country=><option key={country} value={country}>{new Intl.DisplayNames([locale],{type:"region"}).of(country)}</option>)}</select></label><TimezoneField locale={locale}/></ActionForm></section>
 <OperationsStatus db={db} locale={locale}/><section className="app-section"><h2>{tr(locale,"Estado de los servicios","Service status","Estado dos serviços")}</h2><ul className="checklist"><li>Supabase Auth: {tr(locale,'sesión y MFA verificados','session and MFA verified','sessão e MFA verificados')}</li><li>{tr(locale,'Archivos privados','Private files','Ficheiros privados')}: {fileStatus}</li><li>{stripeConfigured()?tr(locale,'Stripe sandbox configurado. La identidad se comprueba en cada operación.','Stripe sandbox configured. Account identity is checked for each operation.','Stripe sandbox configurado. A identidade é verificada em cada operação.'):tr(locale,"Pagos: desactivados hasta configurar el sandbox","Payments: disabled until sandbox setup","Pagamentos: desativados até configurar o sandbox")}</li><li>{tr(locale,"Reconocimiento facial: desactivado","Facial recognition: disabled","Reconhecimento facial: desativado")}</li></ul></section></main></>;
}
