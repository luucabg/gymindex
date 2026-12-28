import Link from './academy-link';
import {ScanFace,ClipboardCheck} from 'lucide-react';
import {Heading,type PageProps} from './academy-pages';
import {FaceReview} from './face-review';
import {RecognitionRefresh,RecognitionPaused,RecognitionFailure} from './recognition-controls';
import {facialConfig,analysisAvailable,recognitionStatus} from '@/modules/recognition/config';
import {storageConfigured} from '@/lib/storage/runtime';
import {privateCopy,tr} from '@/content/private-app';
import {checked} from '@/modules/core/data';
import {ConsentPolicies} from './biometric-consent';
import {notFound} from 'next/navigation';
import {uuid} from '@/lib/auth/api';

export async function RecognitionPage({locale,context,query}:PageProps){
 const {db,org,writable}=context,t=privateCopy[locale];
 if(query.job&&!uuid(query.job))notFound();
 const scope=context.locations.filter(location=>!query.location||location.id===query.location);
 const locationIds=scope.map(location=>location.id);
 const configured=!!facialConfig()&&storageConfigured();
 // Five results of at most 200 faces stay within the Data API's 1000-row cap.
 const pageSize=5,page=Math.max(0,Math.min(10000,Math.floor(Number(query.page)||0)));
 const pageHref=(index:number)=>'?'+new URLSearchParams({...(query.location?{location:query.location}:{}),page:String(index)});
 let request=db.from('recognition_jobs').select('*',{count:'exact'}).eq('organization_id',org.id).in('location_id',locationIds).order('created_at',{ascending:false}).order('id',{ascending:false});
 if(query.job)request=request.eq('id',query.job);
 const response=await request.range(query.job?0:page*pageSize,query.job?0:page*pageSize+pageSize-1),jobs=checked(response);
 if(query.job&&!jobs.length)notFound();
 const classes=jobs.length?checked(await db.from('class_sessions').select('id,title,starts_at').in('id',jobs.map(j=>j.session_id))):[];
 const reviews=jobs.filter(j=>j.status==='needs_review');
 const candidates=reviews.length?checked(await db.from('recognition_candidates').select('*').in('job_id',reviews.map(j=>j.id)).order('job_id').order('face_index')):[];
 const ids=[...new Set(candidates.map(c=>c.student_id).filter((id):id is string=>!!id))];
 const students=ids.length?checked(await db.from('students').select('id,name').in('id',ids)):[];
 const queued=jobs.filter(j=>['queued','processing'].includes(j.status));
 const [locations,available]=configured&&locationIds.length?await Promise.all([
  db.from('recognition_locations').select('location_id,enabled,analysis_remaining,analysis_expires_at').eq('organization_id',org.id).in('location_id',locationIds),
  db.rpc('available_facial_locations',{p_locations:locationIds}),
 ]):[null,null];
 const settings=(locations?.data??[]).map(s=>available?.data?.includes(s.location_id)?s:{...s,analysis_remaining:0});
 const status=recognitionStatus(configured,locationIds,settings);
 const processing=queued.some(j=>j.provider==='fixture'||analysisAvailable(settings.find(s=>s.location_id===j.location_id)));
 const heading={
  off:tr(locale,'Procesamiento facial desactivado','Facial processing disabled','Processamento facial desativado'),
  paused:tr(locale,'Reconocimiento facial en pausa','Facial recognition paused','Reconhecimento facial em pausa'),
  partial:tr(locale,'La disponibilidad varía según la sede','Availability varies by location','A disponibilidade varia por local'),
  available:tr(locale,'Solo fotos autorizadas','Approved photos only','Apenas fotografias autorizadas'),
 }[status];
 const guidance=status==='off'||status==='paused'
  ?tr(locale,'Las fotos de clase se guardan sin identificar a nadie. Abre la clase, marca quién ha venido y guarda la lista.','Class photos are saved without identifying anyone. Open the class, mark who attended and save the register.','As fotografias são guardadas sem identificar ninguém. Abra a aula, assinale quem esteve presente e guarde a lista.')
  :tr(locale,'Cada foto requiere autorización y permisos vigentes. Revisa las coincidencias antes de guardar la lista.','Each photo requires approval and current consent. Review matches before saving attendance.','Cada fotografia requer autorização e consentimentos válidos. Reveja as correspondências antes de guardar as presenças.');
 return <><Heading title={query.job?tr(locale,'Revisar foto de clase','Review class photo','Rever fotografia da aula'):t.recognition} subtitle={query.job?tr(locale,'Comprueba cada persona antes de guardar la asistencia.','Check each person before saving attendance.','Verifique cada pessoa antes de guardar as presenças.'):scope.length===1?scope[0].name:t.allLocations}/>
 {!query.job&&<>
  <section className="recognition-availability" aria-labelledby="recognition-state">
   <ScanFace size={23} aria-hidden/>
   <div><h2 id="recognition-state">{heading}</h2><p>{writable?guidance:tr(locale,'Puedes consultar las listas de asistencia de tus clases.','You can view attendance records for your classes.','Pode consultar os registos de presenças das suas aulas.')}</p></div>
   <Link className="button button-outline" href={`/${locale}/app/o/${org.slug}/classes`}><ClipboardCheck size={18} aria-hidden/>{tr(locale,'Ver clases','View classes','Ver aulas')}</Link>
  </section>
  <ConsentPolicies locale={locale} context={context} locationId={query.location}/>
 </>}
 {processing&&<RecognitionRefresh locale={locale}/>}
 {queued.length>0&&!processing&&<RecognitionPaused locale={locale}/>}
 {jobs.map(job=><section className="app-editor" key={job.id}><h2>{classes.find(c=>c.id===job.session_id)?.title||tr(locale,'Revisión de clase','Class review','Revisão da aula')}</h2><Link className="back-link" href={`/${locale}/app/o/${org.slug}/classes/${job.session_id}`}>{tr(locale,'Volver a la clase','Back to class','Voltar à aula')}</Link><p className="field-hint">{job.provider==='fixture'?tr(locale,'Prueba de flujo con coincidencias sintéticas. No identifica personas.','Workflow test with synthetic matches. It does not identify people.','Teste do fluxo com correspondências sintéticas. Não identifica pessoas.'):t.recognition}</p><p>{({queued:tr(locale,'En cola','Queued','Em fila'),processing:tr(locale,'Procesando','Processing','A processar'),needs_review:tr(locale,'Pendiente de revisión','Awaiting review','A aguardar revisão'),completed:t.saved,failed:tr(locale,'Análisis no completado','Analysis incomplete','Análise não concluída'),cancelled:tr(locale,'Cancelado','Cancelled','Cancelado')} as Record<string,string>)[job.status]}</p>{job.status==='failed'&&job.error_code&&<RecognitionFailure locale={locale} code={job.error_code}/>}
 {job.status==='needs_review'&&candidates.some(c=>c.job_id===job.id)&&<FaceReview locale={locale} job={job.id} photo={job.object_id} disabled={!writable} faces={candidates.filter(c=>c.job_id===job.id).map(c=>({face_index:c.face_index,student_id:c.student_id,name:students.find(s=>s.id===c.student_id)?.name||null,box:c.box as number[]|null}))}/>}</section>)}
 {!query.job&&(page>0||(response.count||0)>pageSize)&&<nav className="pagination" aria-label={tr(locale,'Páginas de revisiones','Review pages','Páginas de revisões')}>{page>0&&<Link href={pageHref(page-1)}>{tr(locale,'Más recientes','Newer reviews','Mais recentes')}</Link>}{(response.count||0)>(page+1)*pageSize&&<Link href={pageHref(page+1)}>{tr(locale,'Revisiones anteriores','Older reviews','Revisões anteriores')}</Link>}</nav>}
 </>;
}
