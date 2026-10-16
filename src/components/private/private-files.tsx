import Image from 'next/image';
import {FileUpload} from './file-upload';
import {tr} from '@/content/private-app';
import {checked,type OrganizationContext} from '@/modules/core/data';
import type {Locale} from '@/content/public-site';
import {storageConfigured} from '@/lib/storage/runtime';
export async function PrivateFiles({locale,context,sessionId,locationId,cancelled=false}:{locale:Locale;context:OrganizationContext;sessionId:string;locationId:string;cancelled?:boolean}){
 const files=checked(await context.db.from('stored_objects').select('id,status,created_at,expires_at').eq('organization_id',context.org.id).eq('session_id',sessionId).eq('status','ready').gt('expires_at',new Date().toISOString()).order('created_at',{ascending:false}).limit(10));
 const ready=storageConfigured();
 return <section id="class-photos" className="app-editor"><h2>{tr(locale,'Fotos privadas de esta clase','Private photos for this class','Fotografias privadas desta aula')}</h2>
 {ready&&context.writable&&!cancelled?<FileUpload locale={locale} organizationId={context.org.id} locationId={locationId} sessionId={sessionId} purpose="class_photo"/>:<p className="field-hint">{cancelled&&context.writable?tr(locale,'La clase está cancelada.','This class is cancelled.','A aula está cancelada.'):!context.writable?tr(locale,'La carga de nuevas fotos está desactivada porque tu acceso es de solo consulta.','New photo uploads are disabled because your access is read only.','O carregamento de novas fotografias está desativado porque o seu acesso é só de consulta.'):tr(locale,'No se pueden subir archivos en este momento. Puedes seguir pasando lista.','File uploads are currently unavailable. You can still take attendance.','Não é possível carregar ficheiros neste momento. Pode continuar a registar presenças.')}</p>}
 {ready&&<div className="private-photos">{files.map(file=><figure key={file.id}><Image src={`/api/files/${file.id}`} alt={tr(locale,'Foto privada de la clase','Private class photo','Fotografia privada da aula')} width={600} height={340} unoptimized/><figcaption>{tr(locale,'Disponible hasta','Available until','Disponível até')} {new Intl.DateTimeFormat(locale,{dateStyle:'medium'}).format(new Date(file.expires_at))}</figcaption></figure>)}</div>}
 </section>;
}
