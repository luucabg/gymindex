import Link from "next/link";
import { notFound,redirect } from "next/navigation";
import { WeeklySchedule } from "@/components/private/weekly-schedule";
import { AppLanguages } from "@/components/private/app-languages";
import { Check, LogOut } from "lucide-react";
import { Brand } from "@/components/brand";
import { ActionForm } from "@/components/private/action-form";
import { ContextFields,TimezoneField } from "@/components/private/fields";
import { isLocale } from "@/content/public-site";
import { privateCopy,tr } from "@/content/private-app";
import { requireUser } from "@/lib/auth/server";
import { coreAction } from "@/modules/core/actions";
import { signOut } from "@/modules/auth/actions";
import { checked,optional,type Onboarding,type Organization,type Location } from "@/modules/core/data";
import "@/styles/private.css";

export const dynamic="force-dynamic";
export default async function Page({params,searchParams}:{params:Promise<{locale:string}>;searchParams:Promise<{step?:string|string[];location?:string;schedule?:string}>}) {
  const {locale}=await params; if(!isLocale(locale)) notFound();
  const {db,user}=await requireUser(locale); const t=privateCopy[locale];
  const progress=optional(await db.from("onboarding_progress").select("*").eq("user_id",user.id).maybeSingle<Onboarding>());
  const org=progress?checked(await db.from("organizations").select("*").eq("id",progress.organization_id).single<Organization>()):null;
  if(progress?.completed_at) redirect(`/${locale}/app`);
  const query=await searchParams; const rawStep=query.step;
  const requested=typeof rawStep==="string"&&/^[1-4]$/.test(rawStep)?Number(rawStep):0;
  const step=progress?Math.max(2,Math.min(requested||progress.step+1,progress.step+1,4)):1;
  const labels=[tr(locale,"Tu academia","Your academy","A sua academia"),tr(locale,"Tu equipo","Your team","A sua equipa"),tr(locale,"Primera sede","First location","Primeiro local"),tr(locale,"Tu horario","Your timetable","O seu horário")];
  const locations=org?checked(await db.from("locations").select("*").eq("organization_id",org.id).returns<Location[]>()):[];
  return <main className="onboarding-page"><header><Link href={`/${locale}`}><Brand/></Link><AppLanguages locale={locale}/><form action={signOut}><input type="hidden" name="locale" value={locale}/><button className="button button-text"><LogOut size={17}/>{t.signout}</button></form></header>
    <div className="onboarding-grid"><aside><h1>{tr(locale,"Haz espacio para enseñar.","Make room for teaching.","Abra espaço para ensinar.")}</h1><p>{tr(locale,"Configura lo esencial. Podrás completar el resto desde tu panel.","Set up the essentials. You can finish the rest from your dashboard.","Configure o essencial. Pode completar o resto no seu painel.")}</p><ol className="onboarding-steps">{labels.map((label,i)=><li key={label} aria-current={step===i+1?"step":undefined}><span>{step>i+1?<Check size={16}/>:i+1}</span>{label}</li>)}</ol><p className="saved-note">{tr(locale,"Guardamos cada paso al continuar.","Each step is saved when you continue.","Cada passo é guardado ao continuar.")}</p></aside>
    <section className="onboarding-panel" key={step}><p className="step-count">{step} / 4</p><h2>{labels[step-1]}</h2>
    {step===1&&<ActionForm action={coreAction} label={t.next} locale={locale} saveAndExit><ContextFields locale={locale} operation="organization"/><label>{t.name}<input name="name" required minLength={2} maxLength={100} autoComplete="organization"/></label><div className="form-row"><label>{tr(locale,"País","Country","País")}<select name="country" defaultValue="ES">{["ES","IE","PT","BR","GB"].map(country=><option key={country} value={country}>{new Intl.DisplayNames([locale],{type:"region"}).of(country)}</option>)}</select></label><TimezoneField locale={locale}/></div><fieldset className="choice-group"><legend>{tr(locale,"¿Qué enseñáis?","What do you teach?","Que modalidades ensinam?")}</legend>{["BJJ","Judo","Muay Thai","MMA","Grappling","Karate","Taekwondo","Aikido","Boxing","Fitness"].map(d=><label key={d} className="choice"><input type="checkbox" name="disciplines" value={d} defaultChecked={d==="BJJ"}/>{d}</label>)}</fieldset><p className="field-hint">{tr(locale,"Moneda inicial: EUR. La prueba dura 7 días y no exige tarjeta.","Initial currency: EUR. Your 7-day trial requires no card.","Moeda inicial: EUR. O teste de 7 dias não exige cartão.")}</p></ActionForm>}
    {step===2&&org&&<ActionForm action={coreAction} label={t.next} locale={locale} saveAndExit><ContextFields locale={locale} org={org.id} operation="onboarding"/><input type="hidden" name="step" value="2"/><label>{tr(locale,"Personas en el equipo","People in your team","Pessoas na equipa")}<select name="team_size" defaultValue={progress?.team_size||"1"}>{["1","2-5","6-15","16+"].map(x=><option key={x}>{x}</option>)}</select></label><label>{tr(locale,"Alumnos actuales","Current students","Alunos atuais")}<select name="student_range" defaultValue={progress?.student_range||"0"}>{["0","1-50","51-150","151-500","500+"].map(x=><option key={x}>{x}</option>)}</select></label><p className="field-hint">{tr(locale,"Estas estimaciones no cambian tu precio.","These estimates do not affect your price.","Estas estimativas não alteram o preço.")}</p><fieldset className="choice-group"><legend>{tr(locale,"¿Qué quieres organizar primero?","What would you like to organise first?","O que quer organizar primeiro?")}</legend>{(["students","classes","payments"] as const).map(p=><label key={p} className="choice"><input type="checkbox" name="priorities" value={p} defaultChecked={progress?.priorities.includes(p)}/>{t[p]}</label>)}</fieldset></ActionForm>}
    {step===3&&org&&<ActionForm action={coreAction} label={t.next} locale={locale} saveAndExit><ContextFields locale={locale} org={org.id} operation="location" id={locations[0]?.id||crypto.randomUUID()}/><input type="hidden" name="onboarding" value="true"/><label>{t.name}<input name="name" defaultValue={locations[0]?.name||org.name} required minLength={2} maxLength={100}/></label><TimezoneField locale={locale} value={locations[0]?.timezone||org.timezone}/><p className="field-hint">{tr(locale,"Las clases se mostrarán en la hora local de esta sede.","Classes will use this location’s local time.","As aulas serão apresentadas na hora local deste local.")}</p></ActionForm>}
    {step===4&&org&&<><WeeklySchedule locale={locale} org={org} locations={locations} db={db} canManage href={`/${locale}/onboarding?step=4`} locationId={query.location} editId={query.schedule} onboarding/><div className="onboarding-finish"><p className="field-hint">{tr(locale,"Puedes completar o cambiar el horario más adelante en Clases.","You can finish or change the timetable later in Classes.","Pode completar ou alterar o horário mais tarde em Aulas.")}</p><ActionForm action={coreAction} label={tr(locale,"Entrar en mi academia","Open my academy","Entrar na minha academia")} locale={locale}><ContextFields locale={locale} org={org.id} operation="onboarding"/><input type="hidden" name="step" value="5"/></ActionForm></div></>}
    {step>2&&<Link className="back-link" href={`/${locale}/onboarding?step=${step-1}`}>{t.back}</Link>}
    </section></div></main>;
}
