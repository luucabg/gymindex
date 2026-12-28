import Form from 'next/form';
import Link from 'next/link';
import {notFound,redirect} from 'next/navigation';
import {CalendarCheck,Check,Minus} from 'lucide-react';
import {isLocale} from '@/content/public-site';
import {tr} from '@/content/private-app';
import {requireUser} from '@/lib/auth/server';
import {lastPage,trainingHref,trainingQuery} from '@/modules/student-account/navigation';
import {studentAttendance} from '@/modules/student-account/data';

export default async function Page({params,searchParams}:{params:Promise<{locale:string}>;searchParams:Promise<{page?:string|string[];academy?:string|string[]}>}){
 const {locale}=await params;
 if(!isLocale(locale))notFound();
 const {page,academy}=trainingQuery(await searchParams);
 const href=(index:number)=>trainingHref(locale,'attendance',{academy,page:index});
 const {db}=await requireUser(locale,href(page));
 const attendance=await studentAttendance(db,page,academy);
 const last=lastPage(attendance.total);
 if(page>last)redirect(href(last));
 const t=(es:string,en:string,pt:string)=>tr(locale,es,en,pt);
 const presentLabel=attendance.present===1?t('asistencia','attendance','presença'):t('asistencias','attendances','presenças');
 const absentLabel=attendance.absent===1?t('ausencia','absence','ausência'):t('ausencias','absences','ausências');
 const cancelled=t('Clase cancelada','Cancelled class','Aula cancelada');
 return <>
  <div className="training-heading"><div><h1>{t('Mis asistencias','My attendance','As minhas presenças')}</h1><p>{t('Las clases registradas por tus academias.','Classes recorded by your academies.','As aulas registadas pelas suas academias.')}</p></div></div>
  {(attendance.academies.length>1||(academy&&attendance.academies.length>0))&&<Form action={`/${locale}/training/attendance`} className="app-form attendance-filter" scroll={false}>
   <label>{t('Academia','Academy','Academia')}<select name="academy" defaultValue={attendance.academies.some(item=>item.id===academy)?academy:''} key={academy||'all'}><option value="">{t('Todas mis academias','All my academies','Todas as minhas academias')}</option>{attendance.academies.map(item=><option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
   <button className="button button-outline" type="submit">{t('Ver asistencias','Show attendance','Ver presenças')}</button>
  </Form>}
  {attendance.total>0&&<div className="attendance-summary" role="status">
   <p>{t(`${attendance.present} ${presentLabel} y ${attendance.absent} ${absentLabel}.`,`${attendance.present} ${presentLabel} and ${attendance.absent} ${absentLabel}.`,`${attendance.present} ${presentLabel} e ${attendance.absent} ${absentLabel}.`)}</p>
   {attendance.cancelled>0&&<p className="field-hint">{t('Las clases canceladas no cuentan como asistencia ni como falta.','Cancelled classes do not count as attendance or absence.','As aulas canceladas não contam como presença nem como falta.')}</p>}
   {academy&&<Link className="back-link" href={`/${locale}/training/attendance`}>{t('Ver todas mis asistencias','Show all my attendance','Ver todas as minhas presenças')}</Link>}
  </div>}
  {attendance.items.length>0?<ul className="personal-attendance-list">{attendance.items.map(item=><li key={item.student_id+item.session_id}>
   <div className="personal-attendance-date"><time dateTime={item.starts_at}>{new Intl.DateTimeFormat(locale,{dateStyle:'medium',timeZone:item.timezone}).format(new Date(item.starts_at))}</time><span>{new Intl.DateTimeFormat(locale,{timeStyle:'short',timeZone:item.timezone}).format(new Date(item.starts_at))}</span></div>
   <div className="personal-attendance-class"><h2>{item.title}</h2><p>{item.academy}, {item.location}</p><small>{item.discipline}, {item.duration_minutes} min</small></div>
   {item.session_status==='cancelled'?<span className="status-pill">{cancelled}</span>:<span className={`status-pill ${item.present?'good':''}`}>{item.present?<Check size={16} aria-hidden/>:<Minus size={16} aria-hidden/>}{item.present?t('Presente','Present','Presente'):t('Ausente','Absent','Ausente')}</span>}
  </li>)}</ul>:<div className="student-portal-empty"><CalendarCheck size={28} aria-hidden/><h2>{t('Todavía no hay asistencias en esta selección','No attendance in this selection yet','Ainda não há presenças nesta seleção')}</h2><p>{academy&&!attendance.academies.some(item=>item.id===academy)?t('Esta academia ya no está vinculada a tu cuenta.','This academy is no longer linked to your account.','Esta academia já não está associada à sua conta.'):t('Aparecerán cuando tu academia registre la lista de clase.','They will appear when your academy records the class register.','Aparecerão quando a academia registar a lista da aula.')}</p>{academy&&<Link className="back-link" href={`/${locale}/training/attendance`}>{t('Ver todas mis asistencias','Show all my attendance','Ver todas as minhas presenças')}</Link>}</div>}
  {last>0&&<nav className="pagination" aria-label={t('Páginas de asistencias','Attendance pages','Páginas de presenças')}>
   {page>0&&<Link href={href(page-1)}>{t('Anterior','Previous','Anterior')}</Link>}<span>{t(`Página ${page+1} de ${last+1}`,`Page ${page+1} of ${last+1}`,`Página ${page+1} de ${last+1}`)}</span>{page<last&&<Link href={href(page+1)}>{t('Siguiente','Next','Seguinte')}</Link>}
  </nav>}
 </>;
}
