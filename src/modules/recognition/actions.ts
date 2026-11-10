"use server";
import {revalidatePath} from 'next/cache';
import {requireUser} from '@/lib/auth/server';
import {isLocale} from '@/content/public-site';
import {privateCopy,tr} from '@/content/private-app';
import type {FormState} from '@/components/private/action-form';
export async function reviewRecognition(_:FormState,form:FormData):Promise<FormState>{
 const raw=String(form.get('locale')),locale=isLocale(raw)?raw:'es';const {db}=await requireUser(locale);
 let assignments;try{const raw=String(form.get('assignments')||'');if(raw.length>40000)throw Error('invalid');assignments=JSON.parse(raw);}catch{return{error:privateCopy[locale].error};}
 const {error}=await db.rpc('review_recognition_faces',{p_job:String(form.get('job_id')),p_assignments:assignments});
 if(error){
  const messages:Record<string,string>={
   signed_consent_required:tr(locale,'Un alumno ya no tiene un permiso vigente o no está activo en esta sede. Revisa su ficha o elige No registrar para esa cara.','A student no longer has current consent or is not active at this location. Check their profile or choose Do not record for that face.','Um aluno já não tem consentimento válido ou não está ativo nesta unidade. Reveja a ficha ou escolha Não registar para esse rosto.'),
   duplicate_student:tr(locale,'Un alumno aparece más de una vez. Corrige las asignaciones repetidas.','A student appears more than once. Correct the duplicate assignments.','Um aluno aparece mais de uma vez. Corrija as atribuições repetidas.'),
   review_every_face:tr(locale,'Los resultados han cambiado. Actualiza la página y revisa todas las caras antes de guardar.','The results have changed. Refresh the page and review every face before saving.','Os resultados mudaram. Atualize a página e reveja todos os rostos antes de guardar.'),
   review_unavailable:tr(locale,'Esta revisión ya no está disponible. Vuelve a la clase para comprobar la asistencia.','This review is no longer available. Return to the class to check attendance.','Esta revisão já não está disponível. Volte à aula para verificar as presenças.'),
   invalid_file:tr(locale,'La foto ha caducado o se ha eliminado. Vuelve a la clase y revisa la lista manualmente.','The photo has expired or been deleted. Return to the class and check the register manually.','A fotografia expirou ou foi eliminada. Volte à aula e reveja a lista manualmente.'),
   attendance_changed:tr(locale,'La lista ya tiene una ausencia registrada para una de estas personas. Revisa la lista de la clase antes de confirmar.','The register already records one of these people as absent. Check the class register before confirming.','A lista já regista uma destas pessoas como ausente. Reveja a lista da aula antes de confirmar.'),
   approved_participant_required:tr(locale,'Solo puedes asignar esta cara a una persona autorizada para esta captura. Usa la lista manual para los demás.','You can only assign this face to someone authorised for this capture. Use the manual register for everyone else.','Só pode atribuir este rosto a alguém autorizado para esta captura. Use a lista manual para as restantes pessoas.'),
  };
  return{error:messages[error.message]||privateCopy[locale].error};
 }
 revalidatePath(`/${locale}/app`,'layout');return{success:privateCopy[locale].saved};
}
