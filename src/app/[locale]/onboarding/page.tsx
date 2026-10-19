import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Check, LogOut } from "lucide-react";
import { Brand } from "@/components/brand";
import { WeeklySchedule } from "@/components/private/weekly-schedule";
import { AppLanguages } from "@/components/private/app-languages";
import { ActionForm } from "@/components/private/action-form";
import { ContextFields, TimezoneField } from "@/components/private/fields";
import { OrganizationName } from "@/components/private/organization-name";
import { LocationSetup } from "@/components/private/location-setup";
import { isLocale } from "@/content/public-site";
import { privateCopy, tr } from "@/content/private-app";
import { requireUser } from "@/lib/auth/server";
import { coreAction } from "@/modules/core/actions";
import { signOut } from "@/modules/auth/actions";
import {LegalAcceptance} from '@/components/private/legal-acceptance';
import { checked, optional, type Onboarding, type Organization, type Location } from "@/modules/core/data";
import "@/styles/private.css";
import "@/styles/location-setup.css";
import "@/styles/onboarding.css";

export const dynamic="force-dynamic";
export default async function Page({params,searchParams}:{params:Promise<{locale:string}>;searchParams:Promise<{step?:string|string[];location?:string;schedule?:string;edit?:string}>}) {
 const {locale}=await params;if(!isLocale(locale))notFound();
 const {db,user}=await requireUser(locale),t=privateCopy[locale];
 const progress=optional(await db.from("onboarding_progress").select("*").eq("user_id",user.id).maybeSingle<Onboarding>());
 if(progress?.completed_at)redirect(`/${locale}/app`);
 const org=progress?checked(await db.from("organizations").select("*").eq("id",progress.organization_id).single<Organization>()):null;
 const [locationResult,subscriptionResult]=await Promise.all([
  org?db.from("locations").select("*").eq("organization_id",org.id).eq("active",true).order("created_at").order("id").returns<Location[]>():null,
  org?db.from("saas_accounts").select("seat_limit").eq("organization_id",org.id).single():null,
 ]);
 const locations=locationResult?checked(locationResult):[],limit=subscriptionResult?checked(subscriptionResult).seat_limit:0;
 const query=await searchParams,rawStep=query.step;
 const requested=typeof rawStep==="string"&&/^[1-4]$/.test(rawStep)?Math.min(Number(rawStep),3):0;
 const maximum=org?(locations.length?3:2):1;
 const step=Math.min(requested||(org?(progress!.step>=4?3:2):1),maximum);
 const labels=[tr(locale,"Tu equipo","Your team","A sua equipa"),tr(locale,"Tus sedes","Your locations","Os seus locais"),tr(locale,"Horarios","Timetables","Horários")];
 const shortLabels=[tr(locale,"Equipo","Team","Equipa"),tr(locale,"Sedes","Locations","Locais"),labels[2]];
 return <main className="onboarding-page"><header>
  <Link href={`/${locale}/app`} aria-label={tr(locale,"gymindex, ir al panel","gymindex, open dashboard","gymindex, abrir painel")}><Brand/></Link><AppLanguages locale={locale}/>
  <form action={signOut}><input type="hidden" name="locale" value={locale}/><button className="button button-text"><LogOut size={17}/>{t.signout}</button></form>
 </header><div className="onboarding-grid"><aside>
  <h1>{tr(locale,"Un equipo. Todas tus sedes.","One team. Every location.","Uma equipa. Todos os locais.")}</h1>
  <p>{tr(locale,"Tu equipo agrupa las academias que gestionas. Cada sede tendrá sus alumnos, clases y cuotas.","Your team brings together the academies you manage. Each location has its own students, classes and fees.","A sua equipa reúne as academias que gere. Cada local terá os seus alunos, aulas e quotas.")}</p>
  <ol className="onboarding-steps">{labels.map((label,index)=><li key={label} aria-current={step===index+1?"step":undefined}>
   {index+1<step?<Link href={`/${locale}/onboarding?step=${index+1}`}><span><Check size={16}/></span><b className="step-long">{label}</b><b className="step-short">{shortLabels[index]}</b></Link>:<><span>{index+1}</span><b className="step-long">{label}</b><b className="step-short">{shortLabels[index]}</b></>}
  </li>)}</ol>
  {org&&<div className="team-tree"><span>{labels[0]}</span><strong>{org.name}</strong>{locations.length>0&&<ul>{locations.map(location=><li key={location.id}>{location.name}</li>)}</ul>}</div>}
  <p className="saved-note">{tr(locale,"Puedes guardar y salir para seguir más tarde.","You can save and exit to continue later.","Pode guardar e sair para continuar mais tarde.")}</p>
 </aside><section className="onboarding-panel" key={step}>
  <p className="step-count">{tr(locale,`Paso ${step} de 3`,`Step ${step} of 3`,`Passo ${step} de 3`)}</p><h2>{labels[step-1]}</h2>
  {step===1&&<>
   <p className="onboarding-lead">{tr(locale,"Empieza por el nombre que comparten tus academias.","Start with the name your academies share.","Comece pelo nome que as suas academias partilham.")}</p>
   <div className="team-example"><span>{tr(locale,"Por ejemplo","For example","Por exemplo")}</span><strong>Equipo Horizonte</strong><ul><li>Academia Horizonte Norte</li><li>Academia Horizonte Centro</li></ul></div>
   {org?<OrganizationName locale={locale} id={org.id} name={org.name} onboarding/>:<ActionForm action={coreAction} label={tr(locale,"Continuar a mis sedes","Continue to my locations","Continuar para os meus locais")} locale={locale} saveAndExit>
    <ContextFields locale={locale} operation="organization"/>
    <label>{tr(locale,"Nombre del equipo","Team name","Nome da equipa")}<input name="name" required minLength={2} maxLength={100} autoComplete="organization" placeholder="Equipo Horizonte"/></label>
    <p className="field-hint">{tr(locale,"Si solo tienes una academia, puedes usar el mismo nombre para el equipo y su sede.","If you have one academy, you can use the same name for your team and location.","Se tem apenas uma academia, pode usar o mesmo nome para a equipa e o local.")}</p>
    <div className="form-row"><label>{tr(locale,"País desde el que gestionas el equipo","Country you manage the team from","País onde gere a equipa")}<select name="country" defaultValue="ES">{["ES","IE","PT","BR","GB"].map(country=><option key={country} value={country}>{new Intl.DisplayNames([locale],{type:"region"}).of(country)}</option>)}</select></label><TimezoneField locale={locale} label={tr(locale,"Tu hora local","Your local time","A sua hora local")}/></div>
    <fieldset className="choice-group"><legend>{tr(locale,"¿Qué enseñáis?","What do you teach?","Que modalidades ensinam?")}</legend>{["BJJ","Judo","Muay Thai","MMA","Grappling","Karate","Taekwondo","Aikido","Boxing","Fitness"].map(discipline=><label key={discipline} className="choice"><input type="checkbox" name="disciplines" value={discipline} defaultChecked={discipline==="BJJ"}/>{discipline}</label>)}</fieldset>
    <p className="field-hint">{tr(locale,"7 días de prueba gratis. Sin tarjeta.","7-day free trial. No card required.","7 dias de teste grátis. Sem cartão.")}</p>
    <p className="field-hint">{tr(locale,'Si no contratas, tendrás otros 30 días para consultar y descargar tus datos. Te avisaremos antes de borrarlos. Consulta las ','If you do not subscribe, you will have another 30 days to view and download your data. We will notify you before deleting it. Read the ','Se não subscrever, terá mais 30 dias para consultar e descarregar os dados. Avisaremos antes de os eliminar. Consulte as ')}<Link href={`/${locale}/legal/terms`} target="_blank" rel="noreferrer">{tr(locale,'condiciones de la prueba','trial terms','condições do teste')}</Link>.</p><LegalAcceptance locale={locale} academy/>
   </ActionForm>}
  </>}
  {step===2&&org&&<>
   <p className="onboarding-lead">{tr(locale,`Añade los lugares donde enseña ${org.name}. Pueden estar en ciudades o países distintos.`,`Add the places where ${org.name} teaches. They can be in different cities or countries.`,`Adicione os espaços onde ${org.name} dá aulas. Podem estar em cidades ou países diferentes.`)}</p>
   <LocationSetup locale={locale} org={org} locations={locations} href={`/${locale}/onboarding?step=2`} editId={query.edit} limit={limit} onboarding>
    {locations.length>0&&<div className="onboarding-finish"><p>{tr(locale,"¿Ya están todas? Continúa con sus horarios. Podrás añadir más sedes desde el panel.","All locations added? Continue to their timetables. You can add more locations from your dashboard.","Já adicionou todos os locais? Continue para os horários. Pode adicionar mais locais no painel.")}</p><ActionForm action={coreAction} label={tr(locale,"Continuar a los horarios","Continue to timetables","Continuar para os horários")} locale={locale} saveAndExit><ContextFields locale={locale} org={org.id} operation="onboarding"/><input type="hidden" name="step" value="4"/></ActionForm></div>}
   </LocationSetup>
  </>}
  {step===3&&org&&<><p className="onboarding-lead">{tr(locale,"Crea el horario semanal de cada sede. Las clases se repetirán automáticamente.","Create each location’s weekly timetable. Classes will repeat automatically.","Crie o horário semanal de cada local. As aulas repetem-se automaticamente.")}</p><WeeklySchedule locale={locale} org={org} locations={locations} db={db} canManage href={`/${locale}/onboarding?step=3`} locationId={query.location} editId={query.schedule} onboarding/>{!query.schedule&&<div className="onboarding-finish"><p className="field-hint">{tr(locale,"También puedes hacerlo más tarde en Clases. Tu equipo y tus sedes ya están guardados.","You can also do this later in Classes. Your team and locations are already saved.","Também pode fazê-lo mais tarde em Aulas. A equipa e os locais já estão guardados.")}</p><ActionForm action={coreAction} label={tr(locale,"Terminar y abrir mi panel","Finish and open my dashboard","Terminar e abrir o meu painel")} locale={locale} saveAndExit><ContextFields locale={locale} org={org.id} operation="onboarding"/><input type="hidden" name="step" value="5"/></ActionForm></div>}</>}
  {step>1&&<Link className="back-link" href={`/${locale}/onboarding?step=${step-1}`}>{tr(locale,`Volver a ${step===2?"mi equipo":"mis sedes"}`,`Back to my ${step===2?"team":"locations"}`,`Voltar ${step===2?"à minha equipa":"aos meus locais"}`)}</Link>}
 </section></div></main>;
}
