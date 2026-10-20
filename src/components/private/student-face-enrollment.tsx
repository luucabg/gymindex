import {facialConfig,analysisAvailable} from '@/modules/recognition/config';
import {RecognitionRefresh,RecognitionStart,RecognitionPaused,RecognitionFailure} from './recognition-controls';
import {checked,type OrganizationContext,type Student} from '@/modules/core/data';
import {tr} from '@/content/private-app';
import type {Locale} from '@/content/public-site';
export async function StudentFaceEnrollment({locale,context,student}:{locale:Locale;context:OrganizationContext;student:Student}){
 if(!facialConfig()||context.member.role==='instructor')return null;
 const setting=await context.db.from('recognition_locations').select('enabled,analysis_remaining,analysis_expires_at').eq('location_id',student.location_id).maybeSingle();if(setting.error)throw Error('recognition_unavailable');if(!setting.data?.enabled)return null;
 const available=analysisAvailable(setting.data);
 const refs=checked(await context.db.from('face_references').select('id,photo_id,status,error_code,created_at').eq('student_id',student.id).order('created_at',{ascending:false}).limit(5)),current=refs.find(r=>r.photo_id===student.photo_id),pending=current&&['queued','indexing'].includes(current.status),deleting=refs.some(r=>['delete_pending','deleting'].includes(r.status));
 return <section className="app-editor"><h2>{tr(locale,'Referencia para reconocer al alumno','Student recognition reference','Referência para reconhecer o aluno')}</h2><p>{tr(locale,'Necesita una foto individual y el permiso firmado de esta sede. Revisa que la foto corresponde al alumno antes de prepararla.','An individual photo and this location’s signed consent are required. Check that the photo belongs to the student before preparing it.','Precisa de uma fotografia individual e do consentimento assinado desta unidade. Verifique se a fotografia corresponde ao aluno antes de a preparar.')}</p>
  {current?.status==='ready'?<p className="status-pill good">{tr(locale,'Referencia preparada. Cada asistencia se revisa antes de guardarse.','Reference ready. Attendance is reviewed before saving.','Referência preparada. Cada presença é revista antes de guardar.')}</p>:pending?(available?<RecognitionRefresh locale={locale}/>:<RecognitionPaused locale={locale}/>):context.writable&&student.active&&student.photo_id&&<RecognitionStart locale={locale} kind="enroll" id={student.id} paused={!available}/>}
  {!student.photo_id&&<p>{tr(locale,'Añade primero una foto del alumno.','Add a student photo first.','Adicione primeiro uma fotografia do aluno.')}</p>}
  {current?.error_code&&current.error_code!=='analysis_paused'&&<RecognitionFailure locale={locale} code={current.error_code}/>}
  {deleting&&<p role="status">{tr(locale,'Borrado de una referencia anterior pendiente de confirmación del proveedor. Ya no se utiliza para buscar coincidencias.','Deletion of an earlier reference awaits provider confirmation. It is no longer used for matching.','A eliminação de uma referência anterior aguarda confirmação do fornecedor. Já não é utilizada nas pesquisas.')}</p>}
 </section>;
}
