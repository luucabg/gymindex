import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Check, LogOut } from "lucide-react";
import { Brand } from "@/components/brand";
import { WeeklySchedule } from "@/components/private/weekly-schedule";
import { AppLanguages } from "@/components/private/app-languages";
import { ActionForm } from "@/components/private/action-form";
import { ContextFields } from "@/components/private/fields";
import {OrganizationRegionFields} from '@/components/private/organization-region-fields';
import { OrganizationName } from "@/components/private/organization-name";
import { LocationSetup } from "@/components/private/location-setup";
import { isLocale, type Locale } from "@/content/public-site";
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

function OnboardingProgress({locale,org,step,label,secondary=false}:{locale:Locale;org:string;step:4|5;label:string;secondary?:boolean}) {
 return <ActionForm action={coreAction} label={label} locale={locale} submitVariant={secondary?"outline":"blue"}>
  <ContextFields locale={locale} org={org} operation="onboarding"/>
  <input type="hidden" name="step" value={step}/>
 </ActionForm>;
}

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
 const disciplines=["BJJ","Judo","Muay Thai","MMA","Grappling",tr(locale,"Karate","Karate","Karaté"),"Taekwondo","Kickboxing","Aikido",tr(locale,"Lucha","Wrestling","Luta"),tr(locale,"Boxeo","Boxing","Boxe"),"Fitness"];
 return <main className="onboarding-page"><header>
  <Link href={`/${locale}/app`} aria-label={tr(locale,"gymindex, ir al panel","gymindex, open dashboard","gymindex, abrir painel")}><Brand/></Link><AppLanguages locale={locale}/>
  <form action={signOut}><input type="hidden" name="locale" value={locale}/><button className="button button-text"><LogOut size={17}/>{t.signout}</button></form>
 </header><div className="onboarding-grid"><aside>
  <h1>{tr(locale,"Un equipo. Todas tus sedes.","One team. Every location.","Uma equipa. Todos os locais.")}</h1>
  <p>{tr(locale,"Tu equipo agrupa las academias que gestionas. Cada sede tendrá sus alumnos, clases y cuotas.","Your team brings together the academies you manage. Each location has its own students, classes and fees.","A sua equipa reúne as academias que gere. Cada local terá os seus alunos, aulas e quotas.")}</p>
  <ol className="onboarding-steps">{labels.slice(0,step===3?3:2).map((label,index)=><li key={label} aria-current={step===index+1?"step":undefined}>
   {index+1<step?<Link href={`/${locale}/onboarding?step=${index+1}`}><span><Check size={16}/></span><b className="step-long">{label}</b><b className="step-short">{shortLabels[index]}</b></Link>:<><span>{index+1}</span><b className="step-long">{label}</b><b className="step-short">{shortLabels[index]}</b></>}
  </li>)}</ol>
  {org&&<div className="team-tree"><span>{labels[0]}</span><strong>{org.name}</strong>{locations.length>0&&<ul>{locations.map(location=><li key={location.id}>{location.name}</li>)}</ul>}</div>}
  <p className="saved-note">{tr(locale,"Puedes guardar y salir para seguir más tarde.","You can save and exit to continue later.","Pode guardar e sair para continuar mais tarde.")}</p>
 </aside><section className="onboarding-panel" key={step}>
  <p className="step-count">{step===3?tr(locale,"Paso opcional","Optional step","Passo facultativo"):tr(locale,`Paso ${step} de 2`,`Step ${step} of 2`,`Passo ${step} de 2`)}</p><h2>{labels[step-1]}</h2>
  {step===1&&<>
   <p className="onboarding-lead">{tr(locale,"Usa el nombre de tu academia o del equipo que reúne tus sedes.","Use your academy name or the team name that ties your locations together.","Usa o nome da academia ou da equipa que reúne os teus locais.")}</p>
   {org?<OrganizationName locale={locale} id={org.id} name={org.name} onboarding/>:<ActionForm action={coreAction} label={tr(locale,"Continuar a mis sedes","Continue to my locations","Continuar para os meus locais")} locale={locale} saveAndExit>
    <ContextFields locale={locale} operation="organization"/>
    <label>{tr(locale,"Nombre del equipo","Team name","Nome da equipa")}<input name="name" required minLength={2} maxLength={100} autoComplete="organization" placeholder="Equipo Horizonte"/></label>
    <OrganizationRegionFields locale={locale}/>
    <fieldset className="choice-group"><legend>{tr(locale,"¿Qué enseñáis?","What do you teach?","Que modalidades ensinam?")}</legend>{disciplines.map(discipline=>
     <label key={discipline} className="choice"><input type="checkbox" name="disciplines" value={discipline} defaultChecked={discipline==="BJJ"}/>{discipline}</label>
    )}</fieldset>
    <p className="field-hint">{tr(locale,"7 días de prueba gratis. Sin tarjeta.","7-day free trial. No card required.","7 dias de teste grátis. Sem cartão.")}</p>
    <p className="field-hint">{tr(locale,'Si no contratas, tendrás otros 30 días para consultar y descargar tus datos. Te avisaremos antes de borrarlos. Consulta las ','If you do not subscribe, you will have another 30 days to view and download your data. We will notify you before deleting it. Read the ','Se não subscrever, terá mais 30 dias para consultar e descarregar os dados. Avisaremos antes de os eliminar. Consulte as ')}<Link href={`/${locale}/legal/terms`} target="_blank" rel="noreferrer">{tr(locale,'condiciones de la prueba','trial terms','condições do teste')}</Link>.</p><LegalAcceptance locale={locale} academy/>
   </ActionForm>}
  </>}
  {step===2&&org&&<>
   {!locations.length&&<p className="onboarding-lead">{tr(locale,"Añade tu primera sede. Podrás añadir más desde el panel.","Add your first location. You can add more from the dashboard.","Adicione o primeiro local. Pode adicionar mais a partir do painel.")}</p>}
   <LocationSetup locale={locale} org={org} locations={locations} href={`/${locale}/onboarding?step=2`} editId={query.edit} limit={limit} onboarding>
    {locations.length>0&&<div className="onboarding-progress-actions">
     <OnboardingProgress locale={locale} org={org.id} step={5} label={tr(locale,"Abrir mi panel","Open my dashboard","Abrir o meu painel")}/>
     <OnboardingProgress locale={locale} org={org.id} step={4} label={tr(locale,"Configurar horario semanal","Set up weekly timetable","Configurar horário semanal")} secondary/>
    </div>}
   </LocationSetup>
  </>}
  {step===3&&org&&<>
   {!query.schedule&&<div className="onboarding-progress-actions">
    <OnboardingProgress locale={locale} org={org.id} step={5} label={tr(locale,"Terminar y abrir mi panel","Finish and open my dashboard","Terminar e abrir o meu painel")} secondary/>
   </div>}
   <WeeklySchedule locale={locale} org={org} locations={locations} db={db} canManage href={`/${locale}/onboarding?step=3`} locationId={query.location} editId={query.schedule} onboarding/>
  </>}
  {step>1&&<Link className="back-link" href={`/${locale}/onboarding?step=${step-1}`}>{tr(locale,`Volver a ${step===2?"mi equipo":"mis sedes"}`,`Back to my ${step===2?"team":"locations"}`,`Voltar ${step===2?"à minha equipa":"aos meus locais"}`)}</Link>}
 </section></div></main>;
}
