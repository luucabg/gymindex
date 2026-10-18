"use client";
import Image from 'next/image';
import {useState} from 'react';
import {useRouter} from 'next/navigation';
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
  <StudentPhoto id={photo} name={name}/><div><h2>{tr(locale,'Foto del alumno','Student photo','Fotografia do aluno')}</h2><p>{tr(locale,'Para reconocerle en la ficha y en la lista de clase. Guardar una foto no activa el reconocimiento facial.','Identify them in their profile and class register. Saving a photo does not enable facial recognition.','Identifique o aluno na ficha e na lista da aula. Guardar uma fotografia não ativa o reconhecimento facial.')}</p>
  {editable&&<details className="app-details"><summary>{photo?tr(locale,'Cambiar o quitar foto','Change or remove photo','Alterar ou remover fotografia'):tr(locale,'Añadir una foto','Add a photo','Adicionar fotografia')}</summary><p className="field-hint">{tr(locale,'Una persona, de frente y con buena luz. Usa una foto autorizada para la ficha.','One person, facing the camera in good light. Use a photo authorised for their profile.','Uma pessoa, de frente e com boa luz. Use uma fotografia autorizada para a ficha.')}</p><>{uploadEnabled?<FileUpload locale={locale} organizationId={org} locationId={location} studentId={student} purpose="student_photo"/>:<p role="status">{tr(locale,'Ahora no se pueden subir fotos. Puedes seguir completando la ficha.','Photo uploads are currently unavailable. You can continue editing the profile.','Não é possível carregar fotografias neste momento. Pode continuar a completar a ficha.')}</p>}</>{photo&&<button type="button" className="button button-outline" disabled={busy} onClick={()=>void remove()}>{busy?tr(locale,'Quitando…','Removing…','A remover…'):tr(locale,'Quitar foto','Remove photo','Remover fotografia')}</button>}{error&&<p role="alert">{tr(locale,'No se ha podido quitar la foto. Vuelve a intentarlo.','Could not remove the photo. Try again.','Não foi possível remover a fotografia. Tente novamente.')}</p>}</details>}</div>
 </section>;
}
