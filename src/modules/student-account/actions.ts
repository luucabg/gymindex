'use server';
import {revalidatePath} from 'next/cache';
import {redirect} from 'next/navigation';
import {requireUser} from '@/lib/auth/server';
import {isLocale} from '@/content/public-site';
import {tr,privateCopy} from '@/content/private-app';
import type {FormState} from '@/components/private/action-form';
import {LEGAL_VERSION} from '@/content/legal/version';
import {trainingHref} from './navigation';
import {sendInvitation} from '@/lib/mail/runtime';

export async function studentAccountAction(_:FormState,form:FormData):Promise<FormState>{
 const raw=String(form.get('locale')),locale=isLocale(raw)?raw:'es',v=(key:string)=>String(form.get(key)||'');
 const operation=v('operation');let result;
 const returnTo=operation==='accept'&&/^[a-f0-9]{64}$/.test(v('token'))?`/${locale}/student-invite?token=${v('token')}`:
  operation==='share'||operation==='unshare'?trainingHref(locale,'sharing'):
  operation==='close'||operation==='forget'||(operation==='disconnect'&&v('area')==='student')?trainingHref(locale,'account'):
  operation==='retain'?trainingHref(locale,'progress'):undefined;
 const {db}=await requireUser(locale,returnTo);
 if((operation==='accept'||operation==='retain')&&v('version')!==LEGAL_VERSION){
  return {error:tr(locale,'Las condiciones han cambiado. Recarga la página y revísalas antes de aceptar.','Terms have changed. Reload the page and review them before accepting.','As condições mudaram. Atualize a página e reveja-as antes de aceitar.')};
 }
 const confirmation=['accept','share','disconnect','close','attest','retain','forget'].includes(operation);
 if(confirmation&&v('confirmed')!=='on')return{error:tr(locale,'Confirma lo que vas a autorizar antes de continuar.','Confirm what you are authorising before continuing.','Confirme o que vai autorizar antes de continuar.')};
 switch(operation){
  case 'invite':result=await db.rpc('invite_student_account',{p_student:v('student'),p_email:v('email').trim(),p_locale:locale});break;
  case 'revoke-invitation':result=await db.rpc('revoke_student_invitation',{p_id:v('invitation')});break;
  case 'accept':result=await db.rpc('accept_student_account',{p_token:v('token'),p_version:LEGAL_VERSION,p_locale:locale});break;
  case 'share':case 'unshare':result=await db.rpc('share_student_history',{p_source:v('source'),p_target:v('target'),p_revoke:operation==='unshare'});break;
  case 'disconnect':result=await db.rpc('disconnect_student_account',{p_student:v('student')});break;
  case 'close':result=await db.rpc('close_student_account');break;
  case 'retain':result=await db.rpc('retain_student_history',{p_student:v('student'),p_version:LEGAL_VERSION,p_locale:locale});break;
  case 'forget':result=await db.rpc('forget_student_history',{p_student:v('student')});break;
  case 'attest':case 'withdraw-attestation':result=await db.rpc('attest_student_grade',{p_history:Number(v('history')),p_professor:v('professor'),p_revoke:operation==='withdraw-attestation'});break;
  default:return{error:privateCopy[locale].accessDenied};
 }
 if(result.error){
  const code=result.error.message;
  if(code.includes('access_denied'))return{error:privateCopy[locale].accessDenied};
  if(code.includes('adult_birth_date_required'))return{error:tr(locale,'Completa la fecha de nacimiento en la ficha. El acceso personal está disponible para mayores de 18 años.','Complete the date of birth in the profile. Personal access is available to adults aged 18 or older.','Preencha a data de nascimento na ficha. O acesso pessoal está disponível para maiores de 18 anos.')};
  if(code.includes('rate_limited'))return{error:tr(locale,'Espera un minuto antes de reenviar. Si continúa, has alcanzado el límite de invitaciones.','Wait one minute before resending. If this continues, you have reached the invitation limit.','Aguarde um minuto antes de reenviar. Se continuar, atingiu o limite de convites.')};
  if(code.includes('student_invitation_invalid'))return{error:tr(locale,'Este enlace ha caducado, se ha retirado o pertenece a otro correo. Pide una nueva invitación a tu academia.','This link has expired, was withdrawn or belongs to another email. Ask your academy for a new invitation.','Esta ligação expirou, foi retirada ou pertence a outro email. Peça um novo convite à academia.')};
  if(code.includes('promotion_details_required'))return{error:tr(locale,'El nivel necesita una fecha de graduación y el nombre del profesor. Corrige esos datos antes de confirmar.','The rank needs a promotion date and the instructor’s name. Correct those details before confirming.','O nível precisa de uma data de graduação e do nome do professor. Corrija esses dados antes de confirmar.')};
  if(code.includes('invalid_history_share'))return{error:tr(locale,'Elige un historial tuyo y una ficha vinculada de otra academia.','Choose a history of yours and a linked profile at another academy.','Escolha um histórico seu e uma ficha ligada de outra academia.')};
  return{error:privateCopy[locale].error};
 }
 revalidatePath(`/${locale}/app`,'layout');revalidatePath(`/${locale}/training`,'layout');
 if(operation==='accept')redirect(`/${locale}/training?joined=1`);
 if(operation==='close')redirect(`/${locale}/training?closed=1`);
 if(operation==='invite'){
  const student=await db.from('students').select('organization_id').eq('id',v('student')).single();
  const sent=student.data&&await sendInvitation(student.data.organization_id,v('email').trim(),result.data as string).catch(()=>false);
  return{success:sent?tr(locale,'Invitación enviada. El alumno deberá aceptarla con ese correo.','Invitation sent. The student must accept using that email.','Convite enviado. O aluno deve aceitar com esse email.'):tr(locale,'Invitación guardada. El correo está pendiente de envío.','Invitation saved. The email is awaiting delivery.','Convite guardado. O email aguarda envio.')};
 }
 return{success:operation==='share'?tr(locale,'Permiso guardado durante 30 días. Puedes retirarlo cuando quieras.','Permission saved for 30 days. You can withdraw it at any time.','Permissão guardada por 30 dias. Pode retirá-la quando quiser.'):privateCopy[locale].saved};
}
