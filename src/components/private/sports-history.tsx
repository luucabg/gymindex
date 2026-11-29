import Link from 'next/link';
import {ShieldCheck} from 'lucide-react';
import {Belt} from './belt';
import {GraduationDiplomaLink} from './graduation-diploma-link';
import {gradeFederationLabel,tr} from '@/content/private-app';
import type {Locale} from '@/content/public-site';
import type {SportsHistory as History} from '@/modules/student-account/data';
export function SportsHistory({history,locale,page,href,param='page',canDownloadDiplomas=false}:{history:History;locale:Locale;page:number;href:string;param?:string;canDownloadDiplomas?:boolean}){
 const t=(es:string,en:string,pt:string)=>tr(locale,es,en,pt),date=(value:string)=>new Intl.DateTimeFormat(locale,{dateStyle:'long',timeZone:'UTC'}).format(new Date(value));
 const pageHref=(n:number)=>{const url=new URL(href,'https://gymindex.app');url.searchParams.set(param,String(n));return url.pathname+url.search+'#sports-history';};
 return <section id="sports-history" className="sports-history"><h2>{t('Historial deportivo','Sports history','Histórico desportivo')}</h2>
 <p className="field-hint">{t('Cada registro conserva su academia de origen. Un nivel registrado no equivale a una graduación confirmada.','Each record retains its source academy. A recorded rank is not a confirmed promotion.','Cada registo mantém a academia de origem. Um nível registado não equivale a uma graduação confirmada.')}</p>
 {!history.items.length?<p className="app-notice">{t('No hay registros disponibles en esta selección.','No records are available in this selection.','Não existem registos disponíveis nesta seleção.')}</p>:<ol className="sports-timeline">{history.items.map(record=><li key={record.student_id+':'+record.id}><div className="sports-timeline-heading"><strong>{record.discipline}</strong><time dateTime={record.effective_on||record.recorded_at}>{record.effective_on?date(record.effective_on):t('Fecha del nivel no indicada','Rank date not provided','Data do nível não indicada')}</time></div><Belt locale={locale} discipline={record.discipline} grade={record.grade} degrees={record.degrees} color={record.color}/>
 {record.grade_federation&&<p className="field-hint">{gradeFederationLabel(locale)}: {record.grade_federation}</p>}
 <p>{record.academy}. {record.location}</p>{record.withdrawn_at?<p className="field-hint">{t('Registro retirado por la academia de origen','Record withdrawn by the source academy','Registo retirado pela academia de origem')}</p>:record.confirmed_at?<p className="history-confirmed"><ShieldCheck size={18} aria-hidden/>{t('Confirmado por la academia','Confirmed by the academy','Confirmado pela academia')}. {t('Profesor','Instructor','Professor')}: {record.professor}</p>:<p className="field-hint">{t('Registrado, sin confirmación de graduación','Recorded, promotion not confirmed','Registado, graduação não confirmada')}</p>}{record.frozen_at&&<p className="field-hint">{t('Copia personal. Sin actualizaciones desde el','Personal copy. No updates since','Cópia pessoal. Sem atualizações desde')} {date(record.frozen_at)}.</p>}
 {canDownloadDiplomas&&record.confirmed_at&&record.effective_on&&!record.frozen_at&&!record.withdrawn_at&&<GraduationDiplomaLink locale={locale} student={record.student_id} history={record.id}/>}
 <small>{t('Anotado el' ,'Recorded on','Registado em')} {date(record.recorded_at)}</small></li>)}</ol>}
 {history.total>30&&<nav className="pagination" aria-label={t('Páginas del historial','History pages','Páginas do histórico')}>{page>0&&<Link href={pageHref(page-1)}>{t('Anterior','Previous','Anterior')}</Link>}<span>{page+1} / {Math.ceil(history.total/30)}</span>{(page+1)*30<history.total&&<Link href={pageHref(page+1)}>{t('Siguiente','Next','Seguinte')}</Link>}</nav>}
 </section>;
}
