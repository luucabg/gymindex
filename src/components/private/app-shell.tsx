import {TrialNotice} from "./trial-notice";
import {AppLanguages} from "./app-languages";
import {AppNavigation} from "./app-navigation";
import {PhotoReminders} from "./photo-reminders";
import Link from "./academy-link";
import {AcademySwitcher} from "./academy-switcher";
import {LocationPhoto} from "./location-photo";
import { LogOut } from "lucide-react";
import {academyNavigation} from "@/content/app-navigation";
import { Brand } from "@/components/brand";
import type { Locale } from "@/content/public-site";
import { privateCopy,tr } from "@/content/private-app";
import { signOut } from "@/modules/auth/actions";
import type { OrganizationContext } from "@/modules/core/data";
import "@/styles/private.css";
import "@/styles/operations.css";
import "@/styles/consent.css";
import "@/styles/location-setup.css";

export function AppShell({locale,context,children}:{locale:Locale;context:OrganizationContext;children:React.ReactNode}) {
  const {org,member,writable,organizations,saas,locations}=context; const t=privateCopy[locale]; const base=`/${locale}/app/o/${org.slug}`;
  const {items,groups}=academyNavigation(locale);
  const graceDate=saas.payment_grace_ends_at?new Intl.DateTimeFormat(locale,{dateStyle:'long',timeStyle:'short',timeZone:org.timezone}).format(new Date(saas.payment_grace_ends_at)):'';
  const visible=(key:keyof typeof items)=>!(member.role==="instructor"&&["payments","inventory","reports"].includes(key))&&!(["manager","instructor"].includes(member.role)&&key==="team");
  const link=(key:keyof typeof items,compact=false)=>{
    const {icon:Icon,label}=items[key];
    return <Link key={key} href={`${base}${key==="overview"?"":`/${key}`}`} navKey={key}><Icon size={19} aria-hidden="true"/><span>{compact?(key==='photos'?tr(locale,'Fotos','Photos','Fotos'):key in t?t[key as keyof typeof t]:label):label}</span></Link>;
  };
  return <div className="app-shell"><a href="#app-main" className="skip-link">{tr(locale,"Ir al contenido","Skip to content","Ir para o conteúdo")}</a><aside className="app-sidebar"><Link href={base} aria-label={tr(locale,"gymindex, ir al resumen","gymindex, open overview","gymindex, abrir resumo")}><Brand/></Link><AcademySwitcher locale={locale} base={base} locations={locations} teams={organizations} teamId={org.id}/>
    <AppNavigation locale={locale} label={tr(locale,"Navegación principal","Main navigation","Navegação principal")} overview={link("overview")} shortcuts={<>{link("overview",true)}{link("students",true)}{link("classes",true)}{link("photos",true)}</>} account={<><Link href={`${base}/settings#account`}>{t.account}</Link><form action={signOut}><input type="hidden" name="locale" value={locale}/><button type="submit"><LogOut size={18} aria-hidden/>{t.signout}</button></form></>}>
      {groups.map(group=>{const keys=group.keys.filter(visible);return keys.length>0&&<div className="app-nav-group" key={group.label}><h2>{group.label}</h2><ul>{keys.map(key=><li key={key}>{link(key)}</li>)}</ul></div>;})}
    <div className="app-nav-group"><h2>{tr(locale,"Personal","Personal","Pessoal")}</h2><ul><li><Link href={`/${locale}/training`}>{tr(locale,"Mi progreso como alumno","My progress as a student","O meu progresso como aluno")}</Link></li></ul></div></AppNavigation><div className="sidebar-bottom"><form action={signOut}><input type="hidden" name="locale" value={locale}/><button><LogOut size={17}/>{t.signout}</button></form></div></aside>
    <div className="app-workspace"><header className="app-topbar"><Link href={`${base}/settings#team`} className="team-identity" aria-label={tr(locale,`Configurar ${org.name}`,`Configure ${org.name}`,`Configurar ${org.name}`)}><LocationPhoto id={org.logo_id} name={org.name} team decorative/><span className="team-name">{org.name}</span></Link><AppLanguages locale={locale} compact/><Link href={`${base}/settings#account`} className="account-avatar" aria-label={t.account}>{context.user.email?.slice(0,2).toUpperCase()}</Link></header>
    {!writable&&<p className="trial-banner">{saas.status==="trialing"?t.expired:saas.status==="past_due"?tr(locale,"Pago pendiente. Puedes consultar datos y tramitar bajas.","Payment outstanding. You can view data and record cancellations.","Pagamento pendente. Pode consultar dados e registar cancelamentos."):tr(locale,"Academia en modo consulta.","Academy in view-only mode.","Academia em modo de consulta.")} <Link href={`${base}/settings#subscription`}>{t.settings}</Link></p>}
    {writable&&saas.status==='past_due'&&<p className="trial-banner" role="status">{tr(locale,`Pago pendiente. Modo consulta a partir del ${graceDate}.`,`Payment outstanding. View-only mode starts on ${graceDate}.`,`Pagamento pendente. Modo de consulta a partir de ${graceDate}.`)} <Link href={`${base}/settings#subscription`}>{t.settings}</Link></p>}
    <main id="app-main" className="app-main">{!writable&&<TrialNotice context={context} locale={locale}/>}{writable&&<PhotoReminders org={org.id} base={base} locale={locale}/>} {children}</main></div></div>;
}
