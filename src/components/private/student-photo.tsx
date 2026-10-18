"use client";
import Image from 'next/image';
import {useState} from 'react';
import {useRouter} from 'next/navigation';
import {Pencil} from 'lucide-react';
import {tr} from '@/content/private-app';
import type {Locale} from '@/content/public-site';
import {FileUpload} from './file-upload';

export function StudentPhoto({id,name}:{id?:string|null;name:string}){
 const [failed,setFailed]=useState<string|null>(null);
 return <span className="student-initials" aria-hidden>{id&&failed!==id?<Image src={`/api/files/${id}`} alt="" width={80} height={80} unoptimized onError={()=>setFailed(id)}/>:name.trim().split(/\s+/).slice(0,2).map(n=>n[0]).join('').toUpperCase()}</span>;
}
export function StudentPhotoEditor({locale,org,location,student,photo,name,editable,uploadEnabled}:{locale:Locale;org:string;location:string;student:string;photo?:string|null;name:string;editable:boolean;uploadEnabled:boolean}){
 const [busy,setBusy]=useState(false),[error,setError]=useState(false),router=useRouter();
 async function remove(){if(!photo||busy)return;setBusy(true);setError(false);try{const r=await fetch(`/api/files/${photo}`,{method:'DELETE',signal:AbortSignal.timeout(15000)});if(!r.ok)throw Error('remove');router.refresh();}catch{setError(true);}finally{setBusy(false);}}
 return <section className="student-photo-editor" aria-label={tr(locale,'Foto del alumno','Student photo','Fotografia do aluno')}>
  <div><h2>{tr(locale,'Foto del alumno','Student photo','Fotografia do aluno')}</h2>
   {editable&&uploadEnabled?<FileUpload locale={locale} organizationId={org} locationId={location} studentId={student} purpose="student_photo" picker={{content:<><StudentPhoto id={photo} name={name}/><span className="student-photo-edit-icon"><Pencil size={18} aria-hidden/></span></>,label:photo?tr(locale,'Cambiar foto del alumno','Change student photo','Alterar fotografia do aluno'):tr(locale,'Añadir foto del alumno','Add student photo','Adicionar fotografia do aluno'),description:tr(locale,'Toca la foto para elegir otra. Una persona, de frente y con buena luz. Revisa la imagen antes de guardarla.','Tap the photo to choose another. One person, facing the camera in good light. Review the image before saving.','Toque na fotografia para escolher outra. Uma pessoa, de frente e com boa luz. Reveja a imagem antes de guardar.')}}/>:<StudentPhoto id={photo} name={name}/>}
   <p className="field-hint">{tr(locale,'Para identificarle en la ficha y la clase. Utiliza una foto autorizada. No activa el reconocimiento facial.','Identify them in their profile and class. Use an authorised photo. This does not enable facial recognition.','Para identificar o aluno na ficha e na aula. Use uma fotografia autorizada. Não ativa o reconhecimento facial.')}</p>
   {editable&&!uploadEnabled&&<p role="status">{tr(locale,'Ahora no se pueden subir fotos. Puedes seguir completando la ficha.','Photo uploads are currently unavailable. You can continue editing the profile.','Não é possível carregar fotografias neste momento. Pode continuar a completar a ficha.')}</p>}
   {editable&&photo&&<button type="button" className="photo-remove" disabled={busy} onClick={()=>void remove()}>{busy?tr(locale,'Quitando…','Removing…','A remover…'):tr(locale,'Quitar foto','Remove photo','Remover fotografia')}</button>}
   {error&&<p role="alert">{tr(locale,'No se ha podido quitar la foto. Vuelve a intentarlo.','Could not remove the photo. Try again.','Não foi possível remover a fotografia. Tente novamente.')}</p>}
  </div>
 </section>;
}
