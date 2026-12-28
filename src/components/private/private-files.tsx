import Link from './academy-link';
import {facialConfig} from '@/modules/recognition/config';
import {SupervisedCapture} from './supervised-capture';
import {RecognitionStart,RecognitionRefresh,RecognitionPaused} from './recognition-controls';
import {PrivatePhoto} from './private-photo';
import {FileUpload} from './file-upload';
import {tr} from '@/content/private-app';
import {checked,type OrganizationContext} from '@/modules/core/data';
import type {Locale} from '@/content/public-site';
import {storageConfigured} from '@/lib/storage/runtime';
import {RemoveClassPhoto} from './remove-class-photo';
import {Check,ClipboardCheck} from 'lucide-react';
export async function PrivateFiles({locale,context,sessionId,locationId,cancelled=false,attendanceHref}:{locale:Locale;context:OrganizationContext;sessionId:string;locationId:string;cancelled?:boolean;attendanceHref?:string}){
 const ready=storageConfigured();
 const config=ready&&facialConfig();
 const [setting,approved,assignment]=config?await Promise.all([
  context.db.rpc('available_facial_locations',{p_locations:[locationId]}),
  context.db.rpc('approved_facial_captures',{p_location:locationId}),
  context.writable&&!cancelled?context.db.rpc('supervised_capture_permit',{p_location:locationId,p_student:null,p_session:sessionId}).maybeSingle():null,
 ]):[null,null,null];
 const available=setting?.data?.includes(locationId)===true;
 const permit=available?assignment?.data:null;
 const approvedIds=new Set((approved?.data??[]).filter(capture=>capture.session_id===sessionId).map(capture=>capture.object_id));
 const facial=approvedIds.size>0;
 const fileQuery=context.db.from('stored_objects').select('id,purpose,expires_at').eq('organization_id',context.org.id).eq('session_id',sessionId).eq('status','ready').gt('expires_at',new Date().toISOString()).order('created_at',{ascending:false}).limit(10);
 const files=checked(await (facial?fileQuery.in('purpose',['class_photo','face_reference']):fileQuery.eq('purpose','class_photo')));
 const jobs=facial&&files.length?checked(await context.db.from('recognition_jobs').select('id,object_id,status').in('object_id',files.map(f=>f.id))):[];
 const pending=jobs.some(j=>['queued','processing'].includes(j.status));
 return <section id="class-photos" className={`app-editor${attendanceHref?' class-photo-task':''}`}><h2>{attendanceHref?tr(locale,'Foto de clase','Class photo','Fotografia de aula'):tr(locale,'Fotos privadas de esta clase','Private photos for this class','Fotografias privadas desta aula')}</h2>
 {permit&&<SupervisedCapture key={permit.permit_id} permit={permit} kind="class" locale={locale}/>}
 <p className="field-hint">{tr(locale,'Las fotos de clase se guardan hasta 72 horas. La asistencia se conserva.','Class photos are kept for up to 72 hours. Attendance is kept.','As fotografias da aula são guardadas até 72 horas. As presenças mantêm-se.')}</p>
 {ready&&context.writable&&!cancelled?<FileUpload locale={locale} organizationId={context.org.id} locationId={locationId} sessionId={sessionId} purpose="class_photo"/>:<p className="field-hint">{cancelled&&context.writable?tr(locale,'La clase está cancelada.','This class is cancelled.','A aula está cancelada.'):!context.writable?tr(locale,'La carga de nuevas fotos está desactivada porque tu acceso es de solo consulta.','New photo uploads are disabled because your access is read only.','O carregamento de novas fotografias está desativado porque o seu acesso é só de consulta.'):tr(locale,'No se pueden subir archivos en este momento. Puedes seguir pasando lista.','File uploads are currently unavailable. You can still take attendance.','Não é possível carregar ficheiros neste momento. Pode continuar a registar presenças.')}</p>}
 {attendanceHref&&<div className="class-photo-next">
  {files.length>0&&context.writable&&!cancelled&&<p><Check size={18} aria-hidden/>{tr(locale,'Foto guardada. Revisa quién ha venido.','Photo saved. Check who attended.','Fotografia guardada. Confirme quem esteve presente.')}</p>}
  <Link className={`button ${files.length?'button-blue':'button-outline'}`} href={attendanceHref}><ClipboardCheck size={18} aria-hidden/>{!context.writable||cancelled?tr(locale,'Ver asistencia','View attendance','Ver presenças'):files.length?tr(locale,'Revisar asistencia','Review attendance','Rever presenças'):tr(locale,'Pasar lista sin foto','Take attendance without a photo','Registar presenças sem fotografia')}</Link>
  {!facial&&context.writable&&!cancelled&&ready&&<p className="field-hint">{tr(locale,'La foto es privada. Para registrar la asistencia, marca a quienes han venido y guarda la lista.','The photo is private. To record attendance, mark who attended and save the register.','A fotografia é privada. Para registar presenças, assinale quem esteve presente e guarde a lista.')}</p>}
 </div>}
 <details className="photo-storage-note"><summary>{tr(locale,'Privacidad de las fotos','Photo privacy','Privacidade das fotografias')}</summary><p>{tr(locale,'Solo el personal autorizado puede verlas. Puedes eliminarlas antes sin perder la asistencia. Las copias elegidas de la galería seguirán en tu móvil.','Only authorised staff can view them. You can delete them sooner without losing attendance. Copies chosen from your gallery remain on your phone.','Só o pessoal autorizado pode vê-las. Pode apagá-las antes sem perder as presenças. As cópias escolhidas da galeria permanecem no telemóvel.')}</p></details>
 {pending&&(available?<RecognitionRefresh locale={locale}/>:<RecognitionPaused locale={locale}/>)}
 {ready&&<div className="private-photos">{files.map(file=><figure key={file.id}><PrivatePhoto id={file.id} locale={locale}/><figcaption>{tr(locale,'Disponible hasta','Available until','Disponível até')} {new Intl.DateTimeFormat(locale,{dateStyle:'medium',timeStyle:'short',timeZone:context.locations.find(l=>l.id===locationId)?.timezone||context.org.timezone}).format(new Date(file.expires_at))}</figcaption>{!approvedIds.has(file.id)&&<RemoveClassPhoto id={file.id} locale={locale}/>} {approvedIds.has(file.id)&&context.writable&&!cancelled&&(jobs.some(j=>j.object_id===file.id)?<Link className="button button-outline" href={`/${locale}/app/o/${context.org.slug}/recognition?location=${locationId}&job=${jobs.find(j=>j.object_id===file.id)?.id}`}>{tr(locale,'Ver reconocimiento','View recognition','Ver reconhecimento')}</Link>:<RecognitionStart locale={locale} kind="class" id={file.id} paused={!available}/>)}</figure>)}</div>}
 </section>;
}
