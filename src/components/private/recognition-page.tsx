import Link from './academy-link';
import {ScanFace,ClipboardCheck} from 'lucide-react';
import {Heading,type PageProps} from './academy-pages';
import {FaceReview} from './face-review';
import {RecognitionRefresh,RecognitionPaused,RecognitionFailure} from './recognition-controls';
import {facialConfig,analysisAvailable} from '@/modules/recognition/config';
import {privateCopy,tr} from '@/content/private-app';
import {checked} from '@/modules/core/data';
import {ConsentPolicies} from './biometric-consent';

export async function RecognitionPage({locale,context,query}:PageProps){
 const {db,org,writable}=context,t=privateCopy[locale];
 let request=db.from('recognition_jobs').select('*').eq('organization_id',org.id).in('location_id',query.location?[query.location]:context.locations.map(l=>l.id)).order('created_at',{ascending:false}).limit(30);
 if(query.job)request=request.eq('id',query.job);
 const jobs=checked(await request);
 const classes=jobs.length?checked(await db.from('class_sessions').select('id,title,starts_at').in('id',jobs.map(j=>j.session_id))):[];
 const candidates=jobs.length?checked(await db.from('recognition_candidates').select('*').in('job_id',jobs.map(j=>j.id))):[];
 const ids=[...new Set(candidates.map(c=>c.student_id).filter((id):id is string=>!!id))];
 const students=ids.length?checked(await db.from('students').select('id,name').in('id',ids)):[];
 const queued=jobs.filter(j=>['queued','processing'].includes(j.status));
 const settings=queued.length?checked(await db.from('recognition_locations').select('location_id,enabled,analysis_remaining,analysis_expires_at').in('location_id',[...new Set(queued.map(j=>j.location_id))])):[];
 const processing=queued.some(j=>j.provider==='fixture'||analysisAvailable(settings.find(s=>s.location_id===j.location_id)));
 return <><Heading title={t.recognition} subtitle={tr(locale,'Prepara y recoge el permiso de cada alumno que quiera utilizarlo.','Prepare and collect consent from each student who wants to use it.','Prepare e recolha o consentimento de cada aluno que queira utilizá-lo.')}/>
 <ConsentPolicies locale={locale} context={context} locationId={query.location}/>
 {!facialConfig()&&<section className="app-notice recognition-availability"><ScanFace size={22} aria-hidden/><h2>{tr(locale,'Procesamiento facial desactivado','Facial processing disabled','Processamento facial desativado')}</h2><p>{tr(locale,'El reconocimiento facial aún no está disponible. Registra la asistencia desde la lista de cada clase.','Facial recognition is not available yet. Record attendance from each class list.','O reconhecimento facial ainda não está disponível. Registe presenças na lista de cada aula.')}</p><Link className="button button-dark" href={`/${locale}/app/o/${org.slug}/classes`}><ClipboardCheck size={18}/>{t.classes}</Link></section>}
 {processing&&<RecognitionRefresh locale={locale}/>}
 {queued.length>0&&!processing&&<RecognitionPaused locale={locale}/>}
 {jobs.map(job=><section className="app-editor" key={job.id}><h2>{classes.find(c=>c.id===job.session_id)?.title||tr(locale,'Revisión de clase','Class review','Revisão da aula')}</h2><Link className="back-link" href={`/${locale}/app/o/${org.slug}/classes/${job.session_id}`}>{tr(locale,'Volver a la clase','Back to class','Voltar à aula')}</Link><p className="field-hint">{job.provider==='fixture'?tr(locale,'Prueba de flujo con coincidencias sintéticas. No identifica personas.','Workflow test with synthetic matches. It does not identify people.','Teste do fluxo com correspondências sintéticas. Não identifica pessoas.'):t.recognition}</p><p>{({queued:tr(locale,'En cola','Queued','Em fila'),processing:tr(locale,'Procesando','Processing','A processar'),needs_review:tr(locale,'Pendiente de revisión','Awaiting review','A aguardar revisão'),completed:t.saved,failed:tr(locale,'Análisis no completado','Analysis incomplete','Análise não concluída'),cancelled:tr(locale,'Cancelado','Cancelled','Cancelado')} as Record<string,string>)[job.status]}</p>{job.status==='failed'&&job.error_code&&<RecognitionFailure locale={locale} code={job.error_code}/>}
 {job.status==='needs_review'&&<FaceReview locale={locale} job={job.id} photo={job.object_id} location={job.location_id} disabled={!writable} faces={candidates.filter(c=>c.job_id===job.id).map(c=>({face_index:c.face_index,student_id:c.student_id,name:students.find(s=>s.id===c.student_id)?.name||null,box:c.box as number[]|null}))}/>}</section>)}
 </>;
}
