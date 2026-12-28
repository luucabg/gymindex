import {storageConfigured} from '@/lib/storage/runtime';
import {facialConfig} from '@/modules/recognition/config';
import {SupervisedCapture} from './supervised-capture';
import {RecognitionRefresh,RecognitionStart,RecognitionPaused,RecognitionFailure} from './recognition-controls';
import {checked,type OrganizationContext,type Student} from '@/modules/core/data';
import {tr} from '@/content/private-app';
import type {Locale} from '@/content/public-site';
export async function StudentFaceEnrollment({locale,context,student}:{locale:Locale;context:OrganizationContext;student:Student}){
 if(!facialConfig()||!storageConfigured()||context.member.role==='instructor')return null;
 const [setting,approved,refsResult,assignment]=await Promise.all([
  context.db.rpc('available_facial_locations',{p_locations:[student.location_id]}),
  context.db.rpc('approved_facial_captures',{p_location:student.location_id}),
  context.db.from('face_references').select('id,photo_id,status,error_code,created_at').eq('student_id',student.id).order('created_at',{ascending:false}).limit(5),
  context.writable&&student.active?context.db.rpc('supervised_capture_permit',{p_location:student.location_id,p_student:student.id,p_session:null}).maybeSingle():null,
 ]);
 if(refsResult.error||approved.error)return null;
 const available=setting.data?.includes(student.location_id)===true;
 const permit=available?assignment?.data:null;
 const captures=new Set((approved.data??[]).filter(capture=>capture.student_id===student.id).map(capture=>capture.object_id));
 const refs=checked(refsResult),current=refs.find(r=>captures.has(r.photo_id)),pending=current&&['queued','indexing'].includes(current.status),deleting=refs.some(r=>['delete_pending','deleting'].includes(r.status));
 if(!captures.size&&!deleting&&!permit)return null;
 return <section className="app-editor"><h2>{tr(locale,'Referencia facial','Facial reference','Referência facial')}</h2><p>{tr(locale,'La referencia utiliza una captura individual aprobada y un permiso vigente de esta sede. La foto de perfil se guarda por separado.','The reference uses an approved individual capture and current consent for this location. The profile photo is stored separately.','A referência usa uma captura individual aprovada e consentimento válido nesta unidade. A fotografia de perfil é guardada em separado.')}</p>
  {current?.status==='ready'?<p className="status-pill good">{tr(locale,'Referencia preparada. Cada asistencia se revisa antes de guardarse.','Reference ready. Attendance is reviewed before saving.','Referência preparada. Cada presença é revista antes de guardar.')}</p>:pending?(available?<RecognitionRefresh locale={locale}/>:<RecognitionPaused locale={locale}/>):context.writable&&student.active&&captures.size>0&&<RecognitionStart locale={locale} kind="enroll" id={student.id} paused={!available}/>}
  {permit&&!pending&&current?.status!=='ready'&&<SupervisedCapture key={permit.permit_id} permit={permit} kind="reference" locale={locale}/>}
  {current?.error_code&&current.error_code!=='analysis_paused'&&<RecognitionFailure locale={locale} code={current.error_code}/>}
  {deleting&&<p role="status">{tr(locale,'Borrado de una referencia anterior pendiente de confirmación del proveedor. Ya no se utiliza para buscar coincidencias.','Deletion of an earlier reference awaits provider confirmation. It is no longer used for matching.','A eliminação de uma referência anterior aguarda confirmação do fornecedor. Já não é utilizada nas pesquisas.')}</p>}
 </section>;
}
