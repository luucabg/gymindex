import {SettingsSections} from './settings-sections';
import {classListSearch} from '@/lib/academy-view';
import {StudentPhoto} from './student-photo';
import {DataExport} from "./data-export";
import {AccountEmail} from './account-email';
import Link from "./academy-link";
import { notFound } from "next/navigation";
import { CalendarDays,Users,Plus } from "lucide-react";
import type { Locale } from "@/content/public-site";
import { privateCopy,tr,subscriptionStatuses } from "@/content/private-app";
import {complimentaryAccess} from '@/lib/saas-access';
import {AccessBadge} from "./student-billing";
import {SaasSeatsForm} from './saas-seats-form';
import {saasStripeConfigured} from '@/lib/payments/stripe';
import {SaasControls} from "./stripe-controls";
import {PrivateFiles} from "./private-files";
import { TeamMembers } from "./team-members";
import { WeeklySchedule } from "./weekly-schedule";
import { SessionPhoto } from "./session-photo";
import { ActionForm } from "./action-form";
import { ContextFields,LocationField } from "./fields";
import { OrganizationName } from "./organization-name";
import {OrganizationSports} from './organization-sports';
import {LocationPhotoEditor} from "./location-photo";
import { LocationSetup } from "./location-setup";
import { coreAction } from "@/modules/core/actions";
import { signOut } from "@/modules/auth/actions";
import { checked,optional,type OrganizationContext,type Student,type Session,type Attendance } from "@/modules/core/data";

export type PageProps={locale:Locale;context:OrganizationContext;query:Record<string,string|undefined>;id?:string};
const basePath=({locale,context}:PageProps)=>`/${locale}/app/o/${context.org.slug}`;
const formatDate=(date:string,locale:Locale,zone:string)=>new Intl.DateTimeFormat(locale,{dateStyle:"medium",timeStyle:"short",timeZone:zone}).format(new Date(date));
export function Heading({title,subtitle,children}:{title:string;subtitle?:string;children?:React.ReactNode}) {return <div className="app-page-heading"><div><h1>{title}</h1>{subtitle&&<p>{subtitle}</p>}</div>{children}</div>;}
function Empty({title,body,href,label,kind="students",enabled=true}:{title:string;body:string;href:string;label:string;kind?:string;enabled?:boolean}) {const Icon=kind==="students"?Users:CalendarDays;return <div className="empty-state"><Icon/><h2>{title}</h2><p>{body}</p>{enabled&&<Link className="button button-blue" href={href}>{label}</Link>}</div>;}
export function LocationRequired({locale,context,title}:{locale:Locale;context:OrganizationContext;title:string}) {
 const canManage=["owner","admin"].includes(context.member.role),t=privateCopy[locale];
 return <><Heading title={title}/><Empty
  title={canManage?tr(locale,"Añade tu primera sede","Add your first location","Adicione o seu primeiro local"):tr(locale,"Sin sedes asignadas","No locations assigned","Sem locais atribuídos")}
  body={!context.writable?t.expired:canManage?tr(locale,"Define dónde se imparten las clases para registrar alumnos, cuotas y material.","Set up where you teach to record students, fees and equipment.","Defina onde dá aulas para registar alunos, quotas e material."):tr(locale,"Pide al administrador que te asigne una sede.","Ask your administrator to assign you a location.","Peça ao administrador que lhe atribua um local.")}
  href={`/${locale}/app/o/${context.org.slug}/team#new-location`} label={t.newLocation} enabled={canManage&&context.writable}/></>;
}
function Pagination({locale,query,page,count}:{locale:Locale;query:PageProps["query"];page:number;count:number}){
 const t=privateCopy[locale];
 const href=(number:number)=>`?${new URLSearchParams({...query,page:String(number)} as Record<string,string>)}`;
 return <nav className="pagination" aria-label={tr(locale,"Páginas de resultados","Result pages","Páginas de resultados")}>
  {page>0&&<Link href={href(page-1)}>{t.back}</Link>}
  {count>(page+1)*25&&<Link href={href(page+1)}>{t.next}</Link>}
 </nav>;
}
function Filters({locale,context,query,students=false}:PageProps&{students?:boolean}){const t=privateCopy[locale];return <form className="filter-form">{query.view&&<input type="hidden" name="view" value={query.view}/>}<label>{t.search}<input name="q" defaultValue={query.q} maxLength={80} type="search"/></label><label>{t.location}<select name="location" defaultValue={query.location||""}><option value="">{t.allLocations}</option>{context.locations.map(l=><option key={l.id} value={l.id}>{l.name}</option>)}</select></label>{students&&<label>{t.status}<select name="status" defaultValue={['active','inactive'].includes(query.status||'')?query.status:''}><option value="">{tr(locale,"Todos","All","Todos")}</option><option value="active">{t.active}</option><option value="inactive">{t.inactive}</option></select></label>}<button className="button button-outline">{tr(locale,"Filtrar","Filter","Filtrar")}</button></form>;}
export {Overview} from './overview-page';

export {Students} from './students-page';

function SessionTable(props:PageProps&{sessions:Session[]}){const {locale,context,sessions}=props;const t=privateCopy[locale];const base=basePath(props);return <div className="app-table-wrap"><table className="app-table"><thead><tr><th>{t.classes}</th><th>{t.start}</th><th>{t.status}</th></tr></thead><tbody>{sessions.map(s=><tr key={s.id}><td><Link href={`${base}/classes/${s.id}?${new URLSearchParams({list:classListSearch(props.query)})}`}>{s.title}</Link><small>{context.locations.find(l=>l.id===s.location_id)?.name} / {s.discipline}</small></td><td>{formatDate(s.starts_at,locale,context.locations.find(l=>l.id===s.location_id)?.timezone||context.org.timezone)}</td><td><span className={`status-pill ${s.status==="completed"?"good":""}`}>{t[s.status]}</span></td></tr>)}</tbody></table></div>;}
export async function Classes(props:PageProps){
 const {locale,context,query,id}=props;const {db,org,locations,writable}=context;const t=privateCopy[locale];const base=basePath(props);
 if(!locations.length&&!id)return <LocationRequired locale={locale} context={context} title={t.classes}/>;
 const view=query.view||((query.q||query.page)?'history':'week');
 const tabs=<nav className="app-tab-links class-view-tabs" aria-label={t.classes}>{[['week',tr(locale,'Horario semanal','Weekly timetable','Horário semanal')],['sessions',tr(locale,'Sesiones y asistencia','Sessions and attendance','Sessões e presenças')],['history',tr(locale,'Historial','History','Histórico')]].map(([key,label])=><Link key={key} href={base+'/classes?'+new URLSearchParams({view:key,...(query.location?{location:query.location}:{})})} aria-current={view===key?'page':undefined}>{label}</Link>)}</nav>;
 if(!id&&view==='week')return <><Heading title={t.classes}/>{tabs}{query.saved==='1'&&<p role="status" className="form-message success">{tr(locale,'Clase y horarios guardados.','Class and times saved.','Aula e horários guardados.')}</p>}<WeeklySchedule locale={locale} org={org} db={db} locations={locations} canManage={writable&&context.member.role!=='instructor'} href={base+'/classes?view=week'} locationId={query.location} editId={query.schedule}/></>;
 const list=classListSearch(query.list||{...query,view}),backHref=base+'/classes'+(list?'?'+list:'');
 const newHref=base+'/classes?'+new URLSearchParams({view:'new',list,...(query.location?{location:query.location}:{})});
 if(!id&&query.view==='new'){
  if(!writable)notFound();
  return <><Heading title={t.addClass}/><Link className="back-link" href={backHref}>{tr(locale,'Volver a clases','Back to classes','Voltar às aulas')}</Link><p className="field-hint">{tr(locale,'Crea una clase para una fecha concreta. Para repetirla cada semana, utiliza el horario semanal.','Create a class on a specific date. Use the weekly timetable for recurring classes.','Crie uma aula para uma data específica. Utilize o horário semanal para aulas recorrentes.')} <Link href={base+'/classes?view=week'}>{tr(locale,'Horario semanal','Weekly timetable','Horário semanal')}</Link></p><SessionEditor {...props}/></>;
 }
 const page=id?0:Math.max(0,Math.min(Math.floor(Number(query.page)||0),10000));
 const hasSchedule=!id&&view==='sessions';
 let request=db.from("class_sessions").select("*",{count:"exact"}).eq("organization_id",org.id).order("starts_at",{ascending:hasSchedule}).order("id");if(id)request=request.eq("id",id);else{if(query.q)request=request.ilike("title",`%${query.q.slice(0,80).replace(/[%_]/g,"")}%`);}
 if(query.location)request=request.eq("location_id",query.location);
 const agendaStart=new Date();agendaStart.setTime(agendaStart.getTime()-6*60*60000);
 if(hasSchedule)request=request.gte("starts_at",agendaStart.toISOString());
 if(!id&&query.view==="pending")request=request.eq("photo_status","pending").eq("status","scheduled").lte("starts_at",new Date().toISOString());
 const response=await request.range(page*25,page*25+24).returns<Session[]>();const sessions=checked(response);if(id&&!sessions[0])notFound();const session=id?sessions[0]:undefined;
 const records=session?checked(await db.from("attendance_records").select("student_id,session_id,present,updated_at").eq("session_id",session.id).returns<Attendance[]>()):[];
 // Include inactive pupils when explicitly reviewing attendance; presence is independent of access.
 const people=session?checked(await db.from("students").select("*").eq("organization_id",org.id).eq("location_id",session.location_id)
  .or(query.include_inactive==="1"?"active.eq.true,active.eq.false":records.length?`active.eq.true,id.in.(${records.map(record=>record.student_id).join(",")})`:"active.eq.true").order("name").order("id").returns<Student[]>()):[]; const zone=locations.find(l=>l.id===session?.location_id)?.timezone||org.timezone;
 const classAccess=session&&people.length?checked(await db.rpc("student_access_status",{p_org:org.id,p_students:people.map(p=>p.id),p_at:session.starts_at,p_discipline:session.discipline})):[];
 const localDate=session?new Intl.DateTimeFormat("sv-SE",{timeZone:zone,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit"}).format(new Date(session.starts_at)).replace(" ","T"):"";
 return <><Heading title={session?.title||t.classes} subtitle={session?`${formatDate(session.starts_at,locale,zone)} (${zone})`:tr(locale,"Abre una sesión para pasar lista o cambiar solo esa fecha.","Open a session to take attendance or change just that date.","Abra uma sessão para registar presenças ou alterar apenas essa data.")}>{session?<span className="status-pill">{t[session.status]}</span>:writable&&<Link href={newHref} className="button button-blue"><Plus size={16}/>{tr(locale,"Añadir sesión puntual","Add one-off session","Adicionar sessão pontual")}</Link>}</Heading>
 {!session&&<>{tabs}<Filters {...props}/>{sessions.length?<SessionTable {...props} sessions={sessions}/>:query.q||query.location||page>0?<p className="app-notice">{t.noResults} <Link href={`${base}/classes`}>{t.reset}</Link></p>:<Empty title={t.emptyClasses} body={t.emptyClassesBody} href={newHref} label={t.addClass} kind="classes" enabled={context.writable}/>}
 <Pagination locale={locale} query={query} page={page} count={response.count??0}/></>}
 {session&&<p className="field-hint"><Link href={base+'/classes/'+session.id+'?include_inactive='+(query.include_inactive==='1'?'0':'1')+'#attendance'}>{query.include_inactive==='1'?tr(locale,'Ocultar alumnos de baja sin asistencia','Hide inactive pupils without attendance','Ocultar alunos inativos sem presença'):tr(locale,'Mostrar también alumnos de baja','Also show inactive pupils','Mostrar também alunos inativos')}</Link></p>}
 {session&&<><SessionPhoto locale={locale} session={session} writable={writable} zone={zone}/><div id="attendance" className="section-toolbar"><h2>{t.attendance}</h2><span className="status-pill good">{records.filter(a=>a.present).length} / {people.length}</span></div>{people.length?<div className="app-table-wrap"><table className="app-table"><thead><tr><th>{t.name}</th><th>{t.grade}</th><th>{t.status}</th><th>{t.attendance}</th></tr></thead><tbody>{people.map(student=>{const present=records.find(a=>a.student_id===student.id)?.present??false;return <tr key={student.id}><td><Link className="student-name" href={`${base}/students/${student.id}`}><StudentPhoto id={student.photo_id} name={student.name}/>{student.name}</Link>{!student.active&&<small>{t.inactive}</small>}</td><td>{student.grade}</td><td><AccessBadge locale={locale} status={classAccess.find(a=>a.student_id===student.id)}/><span className={`status-pill ${present?"good":""}`}>{present?t.present:t.absent}</span></td><td className="inline-attendance"><ActionForm action={coreAction} label={present?tr(locale,"Marcar ausente","Mark absent","Marcar ausente"):tr(locale,"Marcar presente","Mark present","Marcar presente")} locale={locale} disabled={!writable||session.status==="cancelled"}><ContextFields locale={locale} org={org.id} operation="attendance"/><input type="hidden" name="session_id" value={session.id}/><input type="hidden" name="student_id" value={student.id}/><input type="hidden" name="present" value={String(!present)}/></ActionForm></td></tr>})}</tbody></table></div>:<Empty title={t.emptyStudents} body={t.emptyStudentsBody} href={`${base}/students#new`} label={t.addStudent} enabled={context.member.role!=="instructor"&&writable}/>}
 {writable&&session.status==="scheduled"&&<div className="attendance-finish"><p className="field-hint">{tr(locale,"Comprueba quién ha venido y guarda la lista al terminar.","Check who attended and finish the register when ready.","Verifique quem esteve presente e conclua a lista quando terminar.")}</p><ActionForm action={coreAction} locale={locale} label={tr(locale,"Terminar lista","Finish register","Concluir lista")}><ContextFields locale={locale} org={org.id} operation="photo"/><input type="hidden" name="session_id" value={session.id}/><input type="hidden" name="resolution" value="manual"/></ActionForm></div>}<PrivateFiles locale={locale} context={context} sessionId={session.id} locationId={session.location_id} cancelled={session.status==="cancelled"}/>
 </>}
 {writable&&session&&<SessionEditor {...props} session={session} localDate={localDate}/>}
 {session&&<Link className="back-link" href={backHref}>{t.back}</Link>}</>;
}

export async function Settings(props:PageProps){
 const {locale,context,query}=props,{org,member,saas,locations}=context,t=privateCopy[locale],base=basePath(props);
 const canManage=["owner","admin"].includes(member.role);
 const canEditSports=canManage&&context.writable;
 const [platformResult,sportsResult]=await Promise.all([
  context.db.from('platform_roles').select('user_id').eq('user_id',context.user.id).maybeSingle(),
  canEditSports?context.db.rpc('organization_sport_usage',{p_org:org.id}):null,
 ]);
 const platform=optional(platformResult),sportUsage=sportsResult?.data;
 const subscriptionStatus=complimentaryAccess(saas)?tr(locale,'Acceso gratuito sin caducidad','Complimentary access with no expiry','Acesso gratuito sem prazo de validade'):saas.status==="trialing"?  `${context.writable?tr(locale,"Prueba gratuita hasta el","Free trial until","Teste gratuito até"):tr(locale,"Prueba finalizada el","Trial ended on","Teste terminado em")} ${new Intl.DateTimeFormat(locale,{dateStyle:"long",timeZone:org.timezone}).format(new Date(saas.trial_ends_at))}`:
  tr(locale,...(subscriptionStatuses[saas.status]||["Estado no disponible","Status unavailable","Estado indisponível"]));
 return <><Heading title={t.settings}/><SettingsSections>
  <details id="team" className="settings-group"><summary id={canEditSports?'team-logo':undefined}><h2>{tr(locale,'Equipo y sedes','Team and locations','Equipa e locais')}</h2><span>{org.name}</span></summary><div className="settings-group-content">
   <dl><dt>{t.location}</dt><dd>{locations.map(l=>l.name).join(", ")}</dd><dt>{t.role}</dt><dd>{t[member.role]}</dd></dl>
   {canManage&&<Link className="button button-outline" href={base+'/team'}>{tr(locale,'Gestionar sedes y personal','Manage locations and staff','Gerir locais e pessoal')}</Link>}
   {context.writable&&canManage&&<><details className="app-details"><summary>{tr(locale,"Cambiar el nombre del equipo","Change team name","Alterar o nome da equipa")}</summary><OrganizationName locale={locale} id={org.id} name={org.name}/></details><LocationPhotoEditor locale={locale} organizationId={org.id} photoId={org.logo_id} name={org.name} team/></>}
  </div></details>
  <details id="sports" className="settings-group"><summary><h2>{tr(locale,'Deportes','Sports','Modalidades')}</h2><span>{org.disciplines.join(', ')}</span></summary><section className="settings-group-content">
   {sportUsage&&<OrganizationSports key={org.disciplines.join('\0')} locale={locale} org={org.id} base={base} disciplines={org.disciplines} usage={sportUsage}/>}
   {canEditSports&&!sportUsage&&<p role="status" className="field-hint">{tr(locale,'No se pueden editar los deportes ahora. Actualiza la página para volver a intentarlo.','Sports editing is temporarily unavailable. Refresh the page to try again.','A edição das modalidades está temporariamente indisponível. Atualize a página e tente novamente.')}</p>}
   {!canEditSports&&<p>{org.disciplines.join(', ')}</p>}
  </section></details>
  <details id="subscription" className="settings-group" open={saas.status==='past_due'}><summary><h2>{tr(locale,"Suscripción a gymindex","gymindex subscription","Subscrição gymindex")}</h2><span>{subscriptionStatus}</span></summary><section className="settings-group-content">
   <p>{subscriptionStatus}</p><p>{tr(locale,"Este es el plan de tu equipo. Las cuotas de alumnos se gestionan en Cuotas y cobros.","This is your team’s plan. Student fees are managed under Fees and payments.","Este é o plano da equipa. As quotas dos alunos são geridas em Quotas e pagamentos.")}</p><SaasControls locale={locale} context={context}/>
  </section></details>
  <details className="settings-group"><summary><h2>{tr(locale,'Fotos y reconocimiento','Photos and recognition','Fotografias e reconhecimento')}</h2><span>{tr(locale,'Permisos de alumnos y revisión de fotos','Student consent and photo review','Consentimentos dos alunos e revisão de fotografias')}</span></summary><div className="settings-group-content settings-actions">
   <Link className="button button-blue" href={base+'/photos'}>{tr(locale,'Fotos de clase','Class photos','Fotografias de aula')}</Link><Link className="button button-outline" href={base+'/recognition'}>{tr(locale,"Ver estado y revisiones","View status and reviews","Ver estado e revisões")}</Link>
  </div></details>
  <details id="account" className="settings-group"><summary><h2>{t.account}</h2><span>{context.user.email}</span></summary><section className="settings-group-content">
   <AccountEmail locale={locale}/><Link className="back-link" href={`/${locale}/forgot-password`}>{t.recover}</Link>
   <div className="settings-actions"><Link className="button button-outline" href={`/${locale}/install?next=${encodeURIComponent(base+'/settings'+(query.location?'?location='+query.location:'')+'#account')}`}>{tr(locale,"Instalar en mi móvil","Install on my phone","Instalar no meu telemóvel")}</Link>{platform&&<Link href={`/${locale}/platform`}>{tr(locale,"Administración de gymindex","gymindex administration","Administração do gymindex")}</Link>}</div>
   <form action={signOut} className="app-section"><input type="hidden" name="locale" value={locale}/><button className="button button-outline">{t.signout}</button></form>
  </section></details>
  {member.role==="owner"&&<details id="data-export" className="settings-group"><summary><h2>{tr(locale,'Descargar tus datos','Download your data','Transferir os seus dados')}</h2><span>{tr(locale,'Alumnos y copia de los registros','Students and a copy of your records','Alunos e cópia dos registos')}</span></summary><div className="settings-group-content"><DataExport org={org.id} locale={locale}/></div></details>}
 </SettingsSections></>;
}

export async function Team(props:PageProps){
 const {locale,context,query}=props,{org,member,locations,writable}=context,t=privateCopy[locale];
 if(!["owner","admin"].includes(member.role))notFound();
 const subscription=checked(await context.db.from("saas_accounts").select("seat_limit,status,stripe_subscription_id,cancel_at_period_end,current_period_end").eq("organization_id",org.id).single());
 const canExpand=member.role==="owner"&&subscription.status==="active"&&Boolean(subscription.stripe_subscription_id)&&!subscription.cancel_at_period_end&&saasStripeConfigured();
 const renewalDate=subscription.current_period_end?new Intl.DateTimeFormat(locale,{dateStyle:"long",timeZone:org.timezone}).format(new Date(subscription.current_period_end)):undefined;
 const upgrade=member.role!=="owner"?<p className="app-notice">{tr(locale,"El propietario del equipo puede contratar otra sede. Puedes editar las sedes actuales.","The team owner can subscribe to another location. You can edit existing locations.","O proprietário da equipa pode contratar outro local. Pode editar os locais atuais.")}</p>:canExpand&&subscription.seat_limit<10?<SaasSeatsForm locale={locale} org={org.id} limit={subscription.seat_limit} locationsHref={basePath(props)+"/team"} renewalDate={renewalDate}/>:subscription.status==="trialing"&&subscription.stripe_subscription_id?<p className="app-notice">{tr(locale,"Tu suscripción ya está preparada y conserva los días gratis. La ampliación estará disponible cuando se confirme la primera renovación.","Your subscription is set up and keeps your remaining free days. You can expand after the first renewal is confirmed.","A subscrição está preparada e mantém os dias grátis. Pode ampliar após a confirmação da primeira renovação.")} <Link href={basePath(props)+"/settings#subscription"}>{tr(locale,"Ver suscripción","View subscription","Ver subscrição")}</Link></p>:undefined;
 return <><Heading title={t.team} subtitle={org.name}/><section id="new-location"><h2>{tr(locale,"Tus sedes","Your locations","Os seus locais")}</h2><p className="schedule-intro">{tr(locale,"Cada sede tiene sus alumnos, clases y cuotas. Todas forman parte de tu equipo.","Each location has its own students, classes and fees. They all belong to your team.","Cada local tem os seus alunos, aulas e quotas. Todos fazem parte da sua equipa.")}</p>{subscription.status==="trialing"&&!subscription.stripe_subscription_id&&<p className="location-trial-pricing">{tr(locale,"Durante la prueba puedes añadir sedes sin tarjeta. Al contratar: primera sede 49 €/mes y cada adicional 29 €/mes, o 490 € y 290 € con pago anual.","During your trial you can add locations without a card. When subscribing: first location €49/month and each extra €29/month, or €490 and €290 with annual billing.","Durante o teste pode adicionar locais sem cartão. Ao subscrever: primeiro local 49 €/mês e cada adicional 29 €/mês, ou 490 € e 290 € com pagamento anual.")}</p>}<LocationSetup locale={locale} org={org} locations={locations} href={basePath(props)+"/team"} editId={query.edit} limit={subscription.seat_limit} writable={writable} upgrade={upgrade}/></section><TeamMembers {...props}/></>;
}

function SessionEditor({locale,context,query,session,localDate=""}:PageProps&{session?:Session;localDate?:string}){
 const {org,locations}=context,t=privateCopy[locale];
 return <section id="class-form" className="app-editor"><h2>{session?t.edit:tr(locale,"Datos de la clase","Class details","Dados da aula")}</h2>{session?.schedule_id&&<p className="field-hint">{tr(locale,"Este cambio afecta solo a esta clase. Para cambiar todas las semanas, edita el horario semanal.","This change applies only to this class. To change every week, edit the weekly timetable.","Esta alteração afeta apenas esta aula. Para alterar todas as semanas, edite o horário semanal.")}</p>}<ActionForm action={coreAction} label={t.save} locale={locale}><ContextFields locale={locale} org={org.id} operation="session" id={session?.id||crypto.randomUUID()}/>{!session&&<><input type="hidden" name="open" value="true"/><input type="hidden" name="list" value={classListSearch(query.list||query)}/></>}<label>{t.sessionTitle}<input name="title" required minLength={2} maxLength={120} defaultValue={session?.title}/></label>{session?<input type="hidden" name="location_id" value={session.location_id}/>:<LocationField locale={locale} locations={locations} value={query.location}/>}<div className="form-row"><label>{t.discipline}<select name="discipline" defaultValue={session?.discipline||""} required>{!session&&<option value="" disabled>{tr(locale,"Elige una disciplina","Choose a discipline","Escolha uma modalidade")}</option>}{org.disciplines.map(d=><option key={d}>{d}</option>)}</select></label><label>{t.duration}<input type="number" name="duration_minutes" min={15} max={360} defaultValue={session?.duration_minutes||60} required/></label></div><div><label htmlFor="starts-at">{t.start}<input id="starts-at" type="datetime-local" name="starts_at" aria-describedby="starts-at-hint" required defaultValue={localDate}/></label><small id="starts-at-hint">{tr(locale,"Hora local de la sede seleccionada.","Local time at the selected location.","Hora local do local selecionado.")}</small></div>{session&&<label>{t.status}<select name="status" defaultValue={session.status}>{(["scheduled","completed","cancelled"] as const).map(s=><option value={s} key={s}>{t[s]}</option>)}</select></label>}</ActionForm></section>;
}
