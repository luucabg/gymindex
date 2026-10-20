'use server';
import {revalidatePath} from 'next/cache';
import {requireUser} from '@/lib/auth/server';
import {sendInvitation} from '@/lib/mail/runtime';
import {isLocale} from '@/content/public-site';
import {tr} from '@/content/private-app';
import type {FormState} from '@/components/private/action-form';

export async function remoteConsentAction(_:FormState,form:FormData):Promise<FormState>{
 const raw=String(form.get('locale')),locale=isLocale(raw)?raw:'es',v=(key:string)=>String(form.get(key)||'');
 const {db}=await requireUser(locale);
 try{
  if(v('operation')==='invite'){
   const result=await db.rpc('issue_biometric_consent_request',{p_id:v('id'),p_student:v('student_id'),p_policy:v('policy_id'),p_email:v('email'),p_role:v('signer_role'),p_locale:locale});
   if(result.error)throw new Error(result.error.message);
   // The RLS-scoped transaction commits before privileged delivery begins.
   const scope=await db.from('biometric_consent_requests').select('organization_id,recipient').eq('id',result.data).single();
   if(scope.error)throw new Error('request_unavailable');
   const sent=await sendInvitation(scope.data.organization_id,scope.data.recipient,undefined,'biometric-request:'+result.data);
   revalidatePath(`/${locale}/app`,'layout');
   return{success:sent?tr(locale,'Correo enviado. El permiso seguirá pendiente hasta comprobar la firma.','Email sent. Consent stays pending until the signature is verified.','Email enviado. O consentimento fica pendente até verificar a assinatura.'):tr(locale,'Solicitud guardada. El correo está pendiente de envío.','Request saved. Email delivery is pending.','Pedido guardado. O envio do email está pendente.')};
  }
  const accept=v('operation')==='approve';
  if(!accept&&v('operation')!=='cancel')throw new Error('invalid_request');
  if(accept&&v('checked')!=='on')throw new Error('identity_check_required');
  const result=await db.rpc('review_remote_biometric_consent',{p_id:v('id'),p_accept:accept,p_witness:v('witness'),p_identity:v('identity'),p_method:v('method'),p_note:v('note')});
  if(result.error)throw new Error(result.error.message);
  revalidatePath(`/${locale}/app`,'layout');
  return{success:accept?tr(locale,'Identidad comprobada y permiso registrado. El reconocimiento sigue sujeto a la configuración de la sede.','Identity verified and consent recorded. Recognition still depends on location settings.','Identidade verificada e consentimento registado. O reconhecimento depende da configuração da unidade.'):tr(locale,'Solicitud cancelada. El enlace ya no funciona.','Request cancelled. The link no longer works.','Pedido cancelado. A ligação deixou de funcionar.')};
 }catch(error){
  const code=error instanceof Error?error.message:'';
  return{error:code.includes('birth_date_required')?tr(locale,'Añade la fecha de nacimiento en la ficha antes de enviar el documento.','Add the birth date to the profile before sending the document.','Adicione a data de nascimento à ficha antes de enviar o documento.'):code.includes('request_limit')?tr(locale,'Se ha alcanzado el límite de envíos de esta hora. Espera antes de enviar otra solicitud.','This hour’s sending limit has been reached. Wait before sending another request.','Foi atingido o limite de envios desta hora. Aguarde antes de enviar outro pedido.'):code.includes('request_pending')?tr(locale,'Ya hay una solicitud activa. Revísala o cancélala antes de enviar otra.','An active request already exists. Review or cancel it before sending another.','Já existe um pedido ativo. Reveja ou cancele antes de enviar outro.'):code.includes('identity_check_required')?tr(locale,'Comprueba los cuatro caracteres del documento e indica cómo has verificado la identidad y representación.','Check the four document characters and state how you verified identity and authority.','Verifique os quatro caracteres e indique como confirmou identidade e representação.'):code.includes('guardian_required')?tr(locale,'Debe firmar su representante legal. Revisa quién recibirá el documento.','Their legal guardian must sign. Check who will receive the document.','Deve assinar o representante legal. Verifique quem receberá o documento.'):tr(locale,'No se ha completado. Revisa el correo, la versión del documento y el estado de la solicitud antes de reintentar.','Not completed. Check the email, document version and request status before retrying.','Não foi concluído. Verifique o email, a versão do documento e o estado do pedido antes de tentar novamente.')};
 }
}
