"use server";
import {normalizeConsentSignature} from './signature';
import {revalidatePath} from "next/cache";
import {requireUser} from "@/lib/auth/server";
import {isLocale} from "@/content/public-site";
import {tr} from "@/content/private-app";
import {defaultDocumentLanguage,isDocumentLanguage} from './consent-jurisdiction';
import {consentTerms} from './consent-text';
import {remoteSigningAddendum} from './remote-signing-addendum';
import type {FormState} from "@/components/private/action-form";
export async function consentAction(_:FormState,form:FormData):Promise<FormState>{
 const raw=String(form.get("locale")),locale=isLocale(raw)?raw:"es";
 const {db}=await requireUser(locale),value=(key:string)=>String(form.get(key)||"");
 try{
  let result;
  switch(value("operation")){
   case "remote_policy":{
    const policy=await db.from('biometric_policies').select('locale').eq('id',value('policy_id')).eq('active',true).single();
    if(policy.error||!isDocumentLanguage(policy.data.locale))throw new Error('policy_changed');
    result=await db.rpc('enable_biometric_remote_signing',{p_policy:value('policy_id'),p_addendum:remoteSigningAddendum(policy.data.locale),p_reviewed:value('reviewed')==='on'});break;
   }
   case "policy":{
    const language=value("policy_locale");
    if(value("context_current")!=="yes"||!Object.hasOwn(defaultDocumentLanguage,value("country_code"))||!isDocumentLanguage(language))throw new Error("policy_review_required");
    result=await db.rpc("publish_biometric_policy_v3",{
     p_id:value("id"),p_location:value("location_id"),p_locale:language,
     p_country:value("country_code"),p_country_name:value("country_name"),p_authority:value("authority"),p_validity:value("validity_mode"),
     p_controller:value("controller"),p_address:value("address"),p_email:value("email"),
     p_terms:consentTerms(language,value("terms"),value("validity_mode"),Number(value("months"))),p_months:Number(value("months")),p_reviewed:value("reviewed")==="on",p_remote:value('remote_signing')==='on',
    });break;
   }
   case "withdraw":result=await db.rpc("withdraw_biometric_consent",{p_id:value("id")});break;
   case "sign":{
    if(value("read")!=="yes")throw new Error("read_required");
    const signature=await normalizeConsentSignature(value('signature'));
    result=await db.rpc("sign_biometric_consent",{p_id:value("id"),p_student:value("student_id"),p_policy:value("policy_id"),p_signer:value("signer"),p_role:value("signer_role"),p_identity:value("identity"),p_witness:value("witness"),p_signature:signature,p_explicit:value("explicit")==="on",p_checked:value("checked")==="on"});break;
   }
   default:throw new Error("invalid_operation");
  }
  if(result.error)throw new Error(result.error.message);
  revalidatePath(`/${locale}/app`,"layout");
  if(value('operation')==='remote_policy')return{success:tr(locale,'Firma por correo habilitada. Los permisos ya firmados se conservan.','Email signing enabled. Existing signed consents are preserved.','Assinatura por email ativada. Os consentimentos já assinados mantêm-se.')};
  return{success:value("operation")==="withdraw"?tr(locale,"Permiso retirado. La asistencia manual sigue disponible.","Consent withdrawn. Manual attendance remains available.","Consentimento retirado. O registo manual continua disponível."):tr(locale,"Documento guardado.","Document saved.","Documento guardado.")};
 }catch(error){
  const message=error instanceof Error?error.message:"";
  return{error:message.includes("policy_changed")?tr(locale,"Las condiciones han cambiado. Actualiza la página y léelas antes de firmar.","The conditions have changed. Refresh and read them before signing.","As condições mudaram. Atualize a página e leia-as antes de assinar."):message.includes("already_signed")?tr(locale,"Ya existe un permiso firmado. Actualiza la página para verlo.","Signed consent already exists. Refresh to view it.","Já existe um consentimento assinado. Atualize para o consultar."):message.includes("signature_too_large")?tr(locale,"La firma ocupa demasiado. Bórrala y vuelve a firmar sin repasar los trazos.","The signature is too large. Clear it and sign again without retracing the strokes.","A assinatura ocupa demasiado espaço. Limpe-a e assine de novo sem repetir os traços."):message.includes("invalid_signature")?tr(locale,value("signature")?"No se ha podido leer la firma. Bórrala y vuelve a dibujarla.":"Dibuja la firma antes de guardar.",value("signature")?"The signature could not be read. Clear it and draw it again.":"Draw the signature before saving.",value("signature")?"Não foi possível ler a assinatura. Limpe-a e desenhe-a de novo.":"Desenhe a assinatura antes de guardar."):tr(locale,"No se ha podido guardar. Revisa los campos y vuelve a intentarlo.","Could not save. Check the fields and try again.","Não foi possível guardar. Verifique os campos e tente novamente.")};
 }
}
