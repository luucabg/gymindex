import {AppLanguages} from "./app-languages";
import {AppNavigation} from "./app-navigation";
import {PhotoReminders} from "./photo-reminders";
import Link from "next/link";
import { LayoutDashboard,Users,CalendarDays,Wallet,Package,Settings,Building2,ChartNoAxesCombined,LogOut } from "lucide-react";
import { Brand } from "@/components/brand";
import type { Locale } from "@/content/public-site";
import { privateCopy,tr } from "@/content/private-app";
import { signOut } from "@/modules/auth/actions";
import type { OrganizationContext } from "@/modules/core/data";
import "@/styles/private.css";
import "@/styles/location-setup.css";

export function AppShell({locale,context,section,children}:{locale:Locale;context:OrganizationContext;section:string;children:React.ReactNode}) {
  const {org,member,writable,organizations,saas}=context; const t=privateCopy[locale]; const base=`/${locale}/app/o/${org.slug}`;
  const items={
    overview:{icon:LayoutDashboard,label:t.overview},
    students:{icon:Users,label:t.students},
    classes:{icon:CalendarDays,label:tr(locale,"Clases y asistencias","Classes and attendance","Aulas e presenças")},
    payments:{icon:Wallet,label:tr(locale,"Cuotas y cobros","Fees and payments","Quotas e pagamentos")},
    inventory:{icon:Package,label:tr(locale,"Material y ventas","Equipment and sales","Material e vendas")},
    reports:{icon:ChartNoAxesCombined,label:t.reports},
    team:{icon:Building2,label:t.team},
    settings:{icon:Settings,label:t.settings},
  };
  const groups=[
    {label:tr(locale,"Academia","Academy","Academia"),keys:["students","classes"]},
    {label:tr(locale,"Gestión","Management","Gestão"),keys:["payments","inventory","reports"]},
    {label:tr(locale,"Equipo","Team","Equipa"),keys:["team","settings"]},
  ] as const;
  const visible=(key:keyof typeof items)=>!(member.role==="instructor"&&["payments","inventory","reports"].includes(key))&&!(["manager","instructor"].includes(member.role)&&key==="team");
  const link=(key:keyof typeof items,compact=false)=>{
    const {icon:Icon,label}=items[key];
    return <Link key={key} href={`${base}${key==="overview"?"":`/${key}`}`} aria-current={section===key?"page":section==="recognition"&&key==="settings"?"location":undefined}><Icon size={19} aria-hidden="true"/><span>{compact?t[key]:label}</span></Link>;
  };
  return <div className="app-shell"><a href="#app-main" className="skip-link">{tr(locale,"Ir al contenido","Skip to content","Ir para o conteúdo")}</a><aside className="app-sidebar"><Link href={base} aria-label={tr(locale,"gymindex, ir al resumen","gymindex, open overview","gymindex, abrir resumo")}><Brand/></Link><details className="org-switch"><summary><span className="org-monogram">{org.name.slice(0,2).toUpperCase()}</span><span>{org.name}<small>{t[member.role]}</small></span></summary><div>{organizations.map(o=><Link key={o.id} href={`/${locale}/app/o/${o.slug}`}>{o.name}</Link>)}</div></details>
    <AppNavigation locale={locale} label={tr(locale,"Navegación principal","Main navigation","Navegação principal")} overview={link("overview")} shortcuts={<>{link("overview",true)}{link("students",true)}{link("classes",true)}</>} moreActive={!["overview","students","classes"].includes(section)}>
      {groups.map(group=>{const keys=group.keys.filter(visible);return keys.length>0&&<div className="app-nav-group" key={group.label}><h2>{group.label}</h2><ul>{keys.map(key=><li key={key}>{link(key)}</li>)}</ul></div>;})}
    </AppNavigation><div className="sidebar-bottom"><form action={signOut}><input type="hidden" name="locale" value={locale}/><button><LogOut size={17}/>{t.signout}</button></form></div></aside>
    <div className="app-workspace"><header className="app-topbar"><span>{org.name}</span><AppLanguages locale={locale}/><Link href={`${base}/settings`} className="account-avatar" aria-label={t.account}>{context.user.email?.slice(0,2).toUpperCase()}</Link></header>
    {!writable&&<p className="trial-banner">{saas.status==="trialing"?t.expired:tr(locale,"Tu academia está en modo de consulta. Revisa tu suscripción en Configuración.","Your academy is in view-only mode. Review your subscription in Settings.","A sua academia está em modo de consulta. Consulte a subscrição nas Definições.")} <Link href={`${base}/settings`}>{t.settings}</Link></p>}
    <main id="app-main" className="app-main">{writable&&<PhotoReminders org={org.id} base={base} locale={locale}/>} {children}</main></div></div>;
}
