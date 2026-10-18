import Link from './academy-link';
import {ScanFace,ClipboardCheck} from 'lucide-react';
import {Heading,type PageProps} from './academy-pages';
import {ActionForm} from './action-form';
import {privateCopy,tr} from '@/content/private-app';
import {checked} from '@/modules/core/data';
import {ConsentPolicies} from './biometric-consent';
import {reviewRecognition} from '@/modules/recognition/actions';
export async function RecognitionPage({locale,context,query}:PageProps){
 const {db,org,writable}=context,t=privateCopy[locale];
 const [jobsResult,studentsResult,candidatesResult]=await Promise.all([
  db.from('recognition_jobs').select('*').eq('organization_id',org.id).in('location_id',query.location?[query.location]:context.locations.map(l=>l.id)).order('created_at',{ascending:false}).limit(30),
  db.from('students').select('id,name').eq('organization_id',org.id).eq('active',true),
  db.from('recognition_candidates').select('*').eq('organization_id',org.id),
 ]);
 const jobs=checked(jobsResult),students=checked(studentsResult),candidates=checked(candidatesResult);
 return <><Heading title={t.recognition} subtitle={tr(locale,'Prepara y recoge el permiso de cada alumno que quiera utilizarlo.','Prepare and collect consent from each student who wants to use it.','Prepare e recolha o consentimento de cada aluno que queira utilizá-lo.')}/>
 <ConsentPolicies locale={locale} context={context} locationId={query.location}/>
 <section className="app-notice recognition-availability"><ScanFace size={22} aria-hidden/><h2>{tr(locale,'Procesamiento facial desactivado','Facial processing disabled','Processamento facial desativado')}</h2><p>{tr(locale,'El reconocimiento facial aún no está disponible. Registra la asistencia desde la lista de cada clase.','Facial recognition is not available yet. Record attendance from each class list.','O reconhecimento facial ainda não está disponível. Registe presenças na lista de cada aula.')}</p><Link className="button button-dark" href={`/${locale}/app/o/${org.slug}/classes`}><ClipboardCheck size={18}/>{t.classes}</Link></section>
 {jobs.map(job=><section className="app-editor" key={job.id}><h2>{tr(locale,'Revisión de clase','Class review','Revisão da aula')}</h2><p className="field-hint">{job.provider==='fixture'?tr(locale,'Prueba de flujo con coincidencias sintéticas. No identifica personas.','Workflow test with synthetic matches. It does not identify people.','Teste do fluxo com correspondências sintéticas. Não identifica pessoas.'):t.recognition}</p><p>{({queued:tr(locale,'En cola','Queued','Em fila'),processing:tr(locale,'Procesando','Processing','A processar'),needs_review:tr(locale,'Pendiente de revisión','Awaiting review','A aguardar revisão'),completed:t.saved,failed:t.error,cancelled:tr(locale,'Cancelado','Cancelled','Cancelado')} as Record<string,string>)[job.status]}</p>{job.status==='needs_review'&&<ActionForm action={reviewRecognition} locale={locale} label={tr(locale,'Confirmar asistencia seleccionada','Confirm selected attendance','Confirmar presenças selecionadas')} disabled={!writable}><input type="hidden" name="locale" value={locale}/><input type="hidden" name="job_id" value={job.id}/>{candidates.filter(c=>c.job_id===job.id).map(c=><label className="check-option" key={c.face_index}>{c.student_id?<><input type="checkbox" name="student_id" value={c.student_id}/>{students.find(s=>s.id===c.student_id)?.name||tr(locale,'Alumno no disponible','Student unavailable','Aluno indisponível')}</>:tr(locale,'Sin coincidencia. Revísalo en la lista de clase.','No match. Check the class list.','Sem correspondência. Reveja a lista da aula.')}</label>)}</ActionForm>}</section>)}
 </>;
}
