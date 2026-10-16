import {AppLanguages} from "./app-languages";
import {AppNavigation} from "./app-navigation";
import {PhotoReminders} from "./photo-reminders";
import Link from "next/link";
import { LayoutDashboard,Users,CalendarDays,Wallet,Package,Settings,Building2,ChartNoAxesCombined,ScanFace,LogOut } from "lucide-react";
import { Brand } from "@/components/brand";
import type { Locale } from "@/content/public-site";
import { privateCopy,tr } from "@/content/private-app";
import { signOut } from "@/modules/auth/actions";
import type { OrganizationContext } from "@/modules/core/data";
import "@/styles/private.css";
import "@/styles/location-setup.css";

export function AppShell({locale,context,section,children}:{locale:Locale;context:OrganizationContext;section:string;children:React.ReactNode}) {
  const {org,member,writable,organizations,saas}=context; const t=privateCopy[locale]; const base=`/${locale}/app/o/${org.slug}`;
  const items=[{key:"overview",path:"",icon:LayoutDashboard},{key:"students",path:"students",icon:Users},{key:"classes",path:"classes",icon:CalendarDays},{key:"payments",path:"payments",icon:Wallet},{key:"inventory",path:"inventory",icon:Package},{key:"recognition",path:"recognition",icon:ScanFace},{key:"reports",path:"reports",icon:ChartNoAxesCombined},{key:"team",path:"team",icon:Building2},{key:"settings",path:"settings",icon:Settings}] as const;
  return <div className="app-shell"><a href="#app-main" className="skip-link">{tr(locale,"Ir al contenido","Skip to content","Ir para o conteúdo")}</a><aside className="app-sidebar"><Link href={base} aria-label={tr(locale,"gymindex, ir al resumen","gymindex, open overview","gymindex, abrir resumo")}><Brand/></Link><details className="org-switch"><summary><span className="org-monogram">{org.name.slice(0,2).toUpperCase()}</span><span>{org.name}<small>{t[member.role]}</small></span></summary><div>{organizations.map(o=><Link key={o.id} href={`/${locale}/app/o/${o.slug}`}>{o.name}</Link>)}</div></details>
    <AppNavigation locale={locale} label={tr(locale,"Academia","Academy","Academia")}>{items.filter(item=>!(member.role==="instructor"&&["payments","inventory","reports"].includes(item.key))&&!(["manager","instructor"].includes(member.role)&&item.key==="team")).map(({key,path,icon:Icon})=><Link key={key} href={`${base}${path?`/${path}`:""}`} aria-current={section===key?"page":undefined}><Icon size={19}/><span>{t[key]}</span></Link>)}</AppNavigation><div className="sidebar-bottom"><form action={signOut}><input type="hidden" name="locale" value={locale}/><button><LogOut size={17}/>{t.signout}</button></form></div></aside>
    <div className="app-workspace"><header className="app-topbar"><span>{org.name}</span><AppLanguages locale={locale}/><Link href={`${base}/settings`} className="account-avatar" aria-label={t.account}>{context.user.email?.slice(0,2).toUpperCase()}</Link></header>
    {!writable&&<p className="trial-banner">{saas.status==="trialing"?t.expired:tr(locale,"Tu academia está en modo de consulta. Revisa tu suscripción en Configuración.","Your academy is in view-only mode. Review your subscription in Settings.","A sua academia está em modo de consulta. Consulte a subscrição nas Definições.")} <Link href={`${base}/settings`}>{t.settings}</Link></p>}
    <main id="app-main" className="app-main">{writable&&<PhotoReminders org={org.id} base={base} locale={locale}/>} {children}</main></div></div>;
}
