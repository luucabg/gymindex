import Image from 'next/image';
import {FileUpload} from './file-upload';
import {tr} from '@/content/private-app';
import {checked,type OrganizationContext} from '@/modules/core/data';
import type {Locale} from '@/content/public-site';
export async function PrivateFiles({locale,context,sessionId,locationId}:{locale:Locale;context:OrganizationContext;sessionId:string;locationId:string}){
 const files=checked(await context.db.from('stored_objects').select('id,status,created_at,expires_at').eq('organization_id',context.org.id).eq('session_id',sessionId).eq('status','ready').gt('expires_at',new Date().toISOString()).order('created_at',{ascending:false}).limit(10));
 const ready=Boolean(process.env.SUPABASE_SECRET_KEY&&['local','r2'].includes(process.env.OBJECT_STORAGE_PROVIDER||''));
 return <section className="app-editor"><h2>{tr(locale,'Fotos privadas de esta clase','Private photos for this class','Fotografias privadas desta aula')}</h2>
 {ready&&context.writable?<FileUpload locale={locale} organizationId={context.org.id} locationId={locationId} sessionId={sessionId} purpose="class_photo"/>:<p className="field-hint">{!context.writable?tr(locale,'La carga de nuevas fotos está desactivada porque tu acceso es de solo consulta.','New photo uploads are disabled because your access is read only.','O carregamento de novas fotografias está desativado porque o seu acesso é só de consulta.'):tr(locale,'La carga de archivos no está disponible en este entorno.','File uploads are not available in this environment.','O carregamento de ficheiros não está disponível neste ambiente.')}</p>}
 <div className="private-photos">{files.map(file=><figure key={file.id}><Image src={`/api/files/${file.id}`} alt={tr(locale,'Imagen sintética de la clase','Synthetic class image','Imagem sintética da aula')} width={600} height={340} unoptimized/><figcaption>{tr(locale,'Disponible hasta','Available until','Disponível até')} {new Intl.DateTimeFormat(locale,{dateStyle:'medium'}).format(new Date(file.expires_at))}</figcaption></figure>)}</div>
 </section>;
}
