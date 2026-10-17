import {PrivatePhoto} from './private-photo';
import {FileUpload} from './file-upload';
import {tr} from '@/content/private-app';
import {checked,type OrganizationContext} from '@/modules/core/data';
import type {Locale} from '@/content/public-site';
import {storageConfigured} from '@/lib/storage/runtime';
import {RemoveClassPhoto} from './remove-class-photo';
export async function PrivateFiles({locale,context,sessionId,locationId,cancelled=false}:{locale:Locale;context:OrganizationContext;sessionId:string;locationId:string;cancelled?:boolean}){
 const files=checked(await context.db.from('stored_objects').select('id,status,created_at,expires_at').eq('organization_id',context.org.id).eq('session_id',sessionId).eq('status','ready').gt('expires_at',new Date().toISOString()).order('created_at',{ascending:false}).limit(10));
 const ready=storageConfigured();
 return <section id="class-photos" className="app-editor"><h2>{tr(locale,'Fotos privadas de esta clase','Private photos for this class','Fotografias privadas desta aula')}</h2>
 <p>{tr(locale,'Las nuevas fotos están disponibles durante 72 horas. Puedes eliminarlas antes sin perder la asistencia. Las copias que elijas de la galería seguirán en tu móvil.','New photos are available for 72 hours. You can delete them sooner without losing attendance. Images selected from your gallery remain on your phone.','As novas fotografias ficam disponíveis durante 72 horas. Pode eliminá-las antes sem perder as presenças. As imagens escolhidas da galeria permanecem no telemóvel.')}</p>
 {ready&&context.writable&&!cancelled?<FileUpload locale={locale} organizationId={context.org.id} locationId={locationId} sessionId={sessionId} purpose="class_photo"/>:<p className="field-hint">{cancelled&&context.writable?tr(locale,'La clase está cancelada.','This class is cancelled.','A aula está cancelada.'):!context.writable?tr(locale,'La carga de nuevas fotos está desactivada porque tu acceso es de solo consulta.','New photo uploads are disabled because your access is read only.','O carregamento de novas fotografias está desativado porque o seu acesso é só de consulta.'):tr(locale,'No se pueden subir archivos en este momento. Puedes seguir pasando lista.','File uploads are currently unavailable. You can still take attendance.','Não é possível carregar ficheiros neste momento. Pode continuar a registar presenças.')}</p>}
 {ready&&<div className="private-photos">{files.map(file=><figure key={file.id}><PrivatePhoto id={file.id} locale={locale}/><figcaption>{tr(locale,'Disponible hasta','Available until','Disponível até')} {new Intl.DateTimeFormat(locale,{dateStyle:'medium',timeStyle:'short',timeZone:context.locations.find(l=>l.id===locationId)?.timezone||context.org.timezone}).format(new Date(file.expires_at))}</figcaption><RemoveClassPhoto id={file.id} locale={locale}/></figure>)}</div>}
 </section>;
}
