import {Camera,CalendarDays,Circle,ChevronRight,ClipboardCheck,Plus,Users,Wallet,TriangleAlert} from 'lucide-react';
import Link from './academy-link';
import {Heading,type PageProps} from './academy-pages';
import {BillingAttention} from './student-billing';
import {OverviewInsights,type Insights} from './overview-insights';
import {checked,type Session} from '@/modules/core/data';
import {privateCopy,tr} from '@/content/private-app';
import {formatMoney} from '@/lib/payments/money';
import '@/styles/overview.css';

export async function Overview({locale,context,query}:PageProps){
 const {db,org,locations,member,writable}=context,t=privateCopy[locale],base=`/${locale}/app/o/${org.slug}`;
 const selected=locations.find(l=>l.id===query.location),finance=member.role!=='instructor',now=new Date();
 const today=new Intl.DateTimeFormat('sv-SE',{timeZone:org.timezone}).format(now),from=today.slice(0,8)+'01';
 const [summaryResult,nextResult,insightsResult]=await Promise.all([
  db.rpc('academy_overview',{p_org:org.id,p_location:query.location||null}),
  db.from('class_sessions').select('*').eq('organization_id',org.id).in('location_id',query.location?[query.location]:locations.map(l=>l.id)).eq('status','scheduled').gte('starts_at',now.toISOString()).order('starts_at').order('id').limit(4).returns<Session[]>(),
  db.rpc('academy_insights',{p_org:org.id,p_location:query.location||null}),
 ]);
 const summary=checked(summaryResult)[0],sessions=checked(nextResult);
 const received=summary.month_received??0,refunded=summary.month_refunded??0,overdueStudents=summary.overdue_students??0,overdueAmount=summary.overdue_amount??0;
 const month=new Intl.DateTimeFormat(locale,{month:'long',timeZone:org.timezone}).format(now);
 const stats=[
  {key:'students',label:tr(locale,'Alumnos activos','Active students','Alunos ativos'),value:String(summary.active_students),hint:selected?.name||t.allLocations,action:tr(locale,'Ver alumnos','View students','Ver alunos'),href:`${base}/students?status=active`,Icon:Users,tone:'students'},
  ...(finance?[
   {key:'income',label:tr(locale,'Cobrado este mes','Collected this month','Recebido este mês'),value:formatMoney(received-refunded,locale),hint:tr(locale,`${month}. Tras devoluciones.`,`${month}. After refunds.`,`${month}. Após reembolsos.`),action:tr(locale,'Ver ingresos','View income','Ver recebimentos'),href:`${base}/reports?from=${from}&to=${today}`,Icon:Wallet,tone:'income'},
   {key:'overdue',label:tr(locale,'Alumnos con deuda','Students with overdue fees','Alunos com quotas vencidas'),value:String(overdueStudents),hint:overdueStudents?tr(locale,`${formatMoney(overdueAmount,locale)} en cuotas vencidas`,`${formatMoney(overdueAmount,locale)} overdue`,`${formatMoney(overdueAmount,locale)} em quotas vencidas`):tr(locale,'Sin cuotas vencidas','No overdue fees','Sem quotas vencidas'),action:tr(locale,'Revisar cuotas','Review fees','Rever quotas'),href:`${base}/payments?fees=overdue#fees`,Icon:TriangleAlert,tone:overdueStudents?'overdue':'clear'},
  ]:[]),
  {key:'attendance',label:tr(locale,'Asistencias hoy','Attendances today','Presenças hoje'),value:String(summary.attendances_today),hint:summary.classes_today===1?tr(locale,'En 1 clase de hoy','Across 1 class today','Em 1 aula de hoje'):tr(locale,`En ${summary.classes_today} clases de hoy`,`Across ${summary.classes_today} classes today`,`Em ${summary.classes_today} aulas de hoje`),action:tr(locale,'Ver clases','View classes','Ver aulas'),href:`${base}/classes?view=sessions`,Icon:ClipboardCheck,tone:'attendance'},
 ];
 const steps=[
  {done:locations.length>0,href:'team#new-location',label:t.newLocation,body:tr(locale,'Cada sede con su propio horario.','Each location has its own timetable.','Cada local com o seu horário.'),visible:['owner','admin'].includes(member.role)},
  {done:summary.active_students>0,href:'students#new',label:t.addStudent,body:tr(locale,'Añádelos uno a uno o importa un CSV.','Add students individually or import a CSV.','Adicione um a um ou importe um CSV.'),visible:finance},
  {done:summary.classes_total>0,href:'classes?view=week',label:tr(locale,'Configurar horario','Set up timetable','Configurar horário'),body:tr(locale,'Las clases se repiten cada semana.','Classes repeat every week.','As aulas repetem-se todas as semanas.'),visible:finance},
 ].filter(step=>step.visible&&!step.done);
 const setup=steps.length>0&&writable;
 return <div className="academy-overview">
  <Heading title={selected?.name||tr(locale,'Tu equipo, de un vistazo','Your team at a glance','A sua equipa num relance')} subtitle={new Intl.DateTimeFormat(locale,{dateStyle:'full',timeZone:selected?.timezone||org.timezone}).format(now)}>
   <div className="overview-heading-actions"><Link className="button button-blue" href={`${base}/photos`}><Camera size={18} aria-hidden/>{writable?tr(locale,'Foto de clase','Class photo','Fotografia de aula'):tr(locale,'Ver fotos','View photos','Ver fotografias')}</Link><Link className="button button-outline" href={`${base}/classes?view=sessions`}><ClipboardCheck size={18} aria-hidden/>{writable?tr(locale,'Pasar lista','Take attendance','Registar presenças'):tr(locale,'Consultar clases','View classes','Consultar aulas')}</Link>{finance&&writable&&<Link className="button button-outline" href={`${base}/students#new`}><Plus size={18} aria-hidden/>{t.addStudent}</Link>}</div>
  </Heading>
  <div className="overview-columns overview-daily">
   <section className="overview-agenda" aria-labelledby="overview-agenda-title">
    <div className="section-toolbar"><h2 id="overview-agenda-title">{tr(locale,'Próximas clases','Upcoming classes','Próximas aulas')}</h2><Link href={`${base}/classes?view=sessions`}>{tr(locale,'Ver clases','View classes','Ver aulas')}<ChevronRight size={15} aria-hidden/></Link></div>
    {sessions.length?<ul className="overview-sessions">{sessions.map(session=>{
     const zone=locations.find(l=>l.id===session.location_id)?.timezone||org.timezone;
     return <li key={session.id}><Link href={`${base}/classes/${session.id}?location=${session.location_id}`}>
      <time dateTime={session.starts_at}><strong>{new Intl.DateTimeFormat(locale,{hour:'2-digit',minute:'2-digit',timeZone:zone}).format(new Date(session.starts_at))}</strong><span>{new Intl.DateTimeFormat(locale,{day:'numeric',month:'short',timeZone:zone}).format(new Date(session.starts_at))}</span></time>
      <span className="overview-session-name"><strong>{session.title}</strong><small>{locations.find(l=>l.id===session.location_id)?.name} / {session.discipline}</small></span><ChevronRight size={18} aria-hidden/>
     </Link></li>;
    })}</ul>:<div className="overview-empty"><CalendarDays size={27} aria-hidden/><h3>{tr(locale,'Sin próximas clases','No upcoming classes','Sem próximas aulas')}</h3><p>{tr(locale,'Tu horario prepara las clases de cada semana.','Your timetable prepares each week’s classes.','O horário prepara as aulas de cada semana.')}</p><Link className="button button-outline" href={`${base}/classes?view=week`}>{writable&&finance?tr(locale,'Configurar horario','Set up timetable','Configurar horário'):tr(locale,'Ver horario','View timetable','Ver horário')}</Link></div>}
   </section>
   <section className="overview-shortcuts" aria-labelledby="overview-shortcuts-title"><div className="section-toolbar"><h2 id="overview-shortcuts-title">{setup?tr(locale,'Para empezar','Get started','Para começar'):tr(locale,'Accesos rápidos','Quick access','Acessos rápidos')}</h2></div>
    {setup?<ul className="checklist">{steps.map(step=><li key={step.href}><Circle size={18} aria-hidden/><div><Link href={`${base}/${step.href}`}>{step.label}</Link><small>{step.body}</small></div></li>)}</ul>:<div className="overview-quick-links">
     <Link href={`${base}/students`}><Users size={19} aria-hidden/><span>{tr(locale,'Buscar un alumno','Find a student','Procurar um aluno')}</span><ChevronRight size={16} aria-hidden/></Link>
     <Link href={`${base}/classes?view=week`}><CalendarDays size={19} aria-hidden/><span>{tr(locale,'Horario semanal','Weekly timetable','Horário semanal')}</span><ChevronRight size={16} aria-hidden/></Link>
     {finance&&<Link href={`${base}/payments?fees=overdue#fees`}><Wallet size={19} aria-hidden/><span>{tr(locale,'Revisar cuotas vencidas','Review overdue fees','Rever quotas vencidas')}</span><ChevronRight size={16} aria-hidden/></Link>}
    </div>}
   </section>
  </div>
  <BillingAttention locale={locale} context={context} locationId={query.location} query={query} basePath={base} compact={!Object.keys(query).some(key=>key.startsWith('incident_'))}/>
  <h2 className="overview-summary-title">{tr(locale,'Tu academia en cifras','Your academy in numbers','A academia em números')}</h2>
  <dl className={`app-stats overview-stats ${finance?'':'overview-stats-compact'}`} aria-label={tr(locale,'Resumen de tu academia','Academy summary','Resumo da academia')}>
   {stats.map(({key,label,value,hint,action,href,Icon,tone})=><div key={key} className={`overview-stat ${tone}`}>
    <dt id={`stat-${key}-label`}><span>{label}</span><Icon size={19} aria-hidden/></dt>
    <dd className="overview-stat-value" id={`stat-${key}-value`}>{value}</dd>
    <dd className="overview-stat-hint">{hint}</dd>
    <dd className="overview-stat-action"><Link href={href} aria-label={`${action}. ${label}: ${value}`}><span>{action}</span><ChevronRight size={16} aria-hidden/></Link></dd>
   </div>)}
  </dl>
  {finance&&<p className="overview-money-note">{tr(locale,'Los ingresos incluyen cuotas y material registrados, menos las devoluciones del mes.','Income includes recorded fees and equipment payments, less refunds made this month.','Os recebimentos incluem quotas e material registados, menos os reembolsos do mês.')}</p>}
  <OverviewInsights key={query.location||'all'} data={checked(insightsResult) as unknown as Insights} locale={locale} base={base} locations={locations.map(l=>({id:l.id,name:l.name}))} timezone={org.timezone}/>
 </div>;
}
