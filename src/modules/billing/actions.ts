"use server";
import {revalidatePath} from "next/cache";
import {requireUser} from "@/lib/auth/server";
import {isLocale} from "@/content/public-site";
import {privateCopy,tr} from "@/content/private-app";
import {parseAmount} from "@/lib/payments/money";
import {payerEmail} from "@/lib/payments/stripe-connect";
import {connectReady,connectEnvironment} from "@/lib/payments/connect-policy";
import {squareConfigured} from "@/lib/payments/square-config";
import type {FormState} from "@/components/private/action-form";
export async function billingAction(_:FormState,form:FormData):Promise<FormState>{
 const selected=String(form.get("locale"));const locale=isLocale(selected)?selected:"es";const t=privateCopy[locale];const {db}=await requireUser(locale);const v=(key:string)=>String(form.get(key)||"");
 try{
  if(['contract','enrolment','tuition-preference'].includes(v('operation'))){
   const provider=v('provider');
   if(!['manual','stripe','square'].includes(provider))return{error:t.error};
   if(provider==='stripe'&&v('operation')!=='tuition-preference'&&!payerEmail(v('payer_email'),connectEnvironment()==='live')){
    return {error:connectEnvironment()==='sandbox'?tr(locale,'Usa un correo de prueba terminado en @example.test.','Use a test email ending in @example.test.','Use um email de teste terminado em @example.test.'):tr(locale,'Para cobrar con Stripe, indica un correo válido del pagador.','Enter a valid payer email for Stripe.','Para cobrar com Stripe, indique um email válido do pagador.')};
   }
   if((provider==='stripe'&&!connectReady())||(provider==='square'&&!squareConfigured()))return{error:t.accessDenied};
  }
  let result;
  switch(v("operation")){
   case "assign-entity":{
    const existing=await db.from('billing_entities').select('id,name,country').eq('id',v('entity_id')).eq('organization_id',v('organization_id')).single();
    if(existing.error||!existing.data)return{error:t.accessDenied};
    result=await db.rpc('save_billing_entity',{p_org:v('organization_id'),p_location:v('location_id'),p_id:existing.data.id,p_name:existing.data.name,p_country:existing.data.country});break;
   }
   case "tuition-preference":result=await db.rpc("set_tuition_preference",{p_entity:v("entity_id"),p_provider:v("provider")});break;
   case "enrolment":if(v("terms_confirmed")!=="on")return{error:t.error};result=v("provider")!=="manual"?await db.rpc("create_student_contract",{p_id:v("id"),p_plan:v("plan_id"),p_student:v("student_id"),p_payer_name:v("payer_name"),p_payer_email:v("payer_email"),p_start:v("starts_on"),p_terms:v("terms"),p_provider:v("provider")}):await db.rpc("create_enrolment",{p_id:v("id"),p_plan:v("plan_id"),p_student:v("student_id"),p_payer_name:v("payer_name"),p_payer_email:v("payer_email"),p_terms:v("terms")});break;
   case "contract":if(v("terms_confirmed")!=="on")return{error:t.error};result=await db.rpc("create_student_contract",{p_id:v("id"),p_plan:v("plan_id"),p_student:v("student_id"),p_payer_name:v("payer_name"),p_payer_email:v("payer_email"),p_start:v("starts_on"),p_terms:v("terms"),p_provider:v("provider"),p_enrolment_choice:v("enrolment_choice")||null});break;
   case "service-due":result=await db.rpc("create_service_due",{p_id:v("id"),p_contract:v("contract_id"),p_start:v("period_start"),p_end:nextDay(v("period_last")),p_due:v("due_on")});break;
   case "student-pause":result=await db.rpc("change_student_pause",{p_contract:v("contract_id"),p_id:v("id"),p_action:v("pause_action"),p_on:v("pause_on")});break;
   case "cancellation":result=await db.rpc("communicate_cancellation",{p_contract:v("contract_id"),p_id:v("id"),p_kind:v("kind"),p_effective:v("effective_on")||null,p_reason:v("reason")});break;
   case "exception":result=await db.rpc("grant_access_exception",{p_id:v("id"),p_student:v("student_id"),p_start:v("period_start"),p_end:nextDay(v("period_last")),p_kind:v("kind"),p_reason:v("reason")});break;
   case "revoke-exception":result=await db.rpc("revoke_access_exception",{p_id:v("id")});break;
   case "resolve-attendance":result=await db.rpc("resolve_attendance_incident",{p_id:v("id"),p_note:v("note")});break;
   case "incident":result=await db.rpc("acknowledge_billing_incident",{p_id:v("id"),p_note:v("note")});break;
   case "revoke-opening":result=await db.rpc("revoke_opening_coverage",{p_student:v("student_id"),p_reason:v("reason")});break;
   case "opening":result=await db.rpc("record_student_opening",{p_student:v("student_id"),p_source:v("source"),p_from:v("paid_from"),p_through:v("paid_through"),p_legacy_stopped:v("legacy_stopped")==="on"});break;
   case "grace":result=await db.rpc("set_payment_grace",{p_location:v("location_id"),p_days:Number(v("days"))});break;
   case "entity":result=await db.rpc("save_billing_entity",{p_org:v("organization_id"),p_location:v("location_id"),p_id:v("id"),p_name:v("name"),p_country:v("country")});break;
   case "due":result=await db.rpc("create_due",{p_org:v("organization_id"),p_location:v("location_id"),p_id:v("id"),p_student:v("student_id"),p_concept:v("concept"),p_amount:parseAmount(v("amount")),p_due:v("due_on")});break;
   case "payment":result=await db.rpc("record_payment_on_date",{p_due:v("due_id"),p_id:v("id"),p_amount:parseAmount(v("amount")),p_method:v("method"),p_day:v("paid_on"),p_reference:v("reference")});break;
   case "refund":result=await db.rpc("refund_manual_payment",{p_payment:v("payment_id"),p_id:v("id"),p_amount:parseAmount(v("amount")),p_reason:v("reason")});break;
   case "plan":result=await db.rpc("create_membership_plan",{p_org:v("organization_id"),p_location:v("location_id"),p_id:v("id"),p_name:v("name"),p_amount:parseAmount(v("amount")),p_interval:v("interval")||"month",p_enrolment_fee:!v("enrolment_fee")||/^0([.,]0{1,2})?$/.test(v("enrolment_fee").trim())?0:parseAmount(v("enrolment_fee"))});break;
   case "void":result=await db.rpc("void_manual_due",{p_due:v("due_id"),p_reason:v("reason")});break;
   case "archive-plan":result=await db.rpc("archive_plan",{p_id:v("plan_id")});break;
   default:return{error:t.accessDenied};
  }
  if(result.error){const message=result.error.message;if(message.includes('trial_expired'))return{error:t.expired};
   const pauseErrors:Record<string,[string,string,string]>={
    student_pause_changed:['La cuota ha cambiado. Recarga la ficha y revisa la fecha.','The membership has changed. Reload the profile and check the date.','A quota mudou. Atualize a ficha e reveja a data.'],
    student_pause_unavailable:['Esta cuota no admite la pausa. Revisa su estado.','This membership cannot be paused. Check its status.','Esta quota não pode ser pausada. Verifique o estado.'],
    student_pause_period:['Estas fechas coinciden con una pausa.','These dates overlap a pause.','Estas datas coincidem com uma pausa.'],
   };
   if(message in pauseErrors)return{error:pauseErrors[message][locale==='en'?1:locale==='pt'?2:0]};
   if(result.error.code==='42501')return{error:t.accessDenied};
   const errors:Record<string,[string,string,string]>={invalid_opening_source:['Indica dónde se pagó, con entre 2 y 100 caracteres.','Enter where the payment was made, using 2 to 100 characters.','Indique onde foi pago, com 2 a 100 caracteres.'],invalid_opening_period:['Revisa las fechas: el primer día no puede ser futuro y el período no puede superar un año.','Check the dates: the first day cannot be in the future and the period cannot exceed one year.','Reveja as datas: o primeiro dia não pode ser futuro e o período não pode exceder um ano.'],legacy_renewal_required:['Confirma que has detenido el cobro automático anterior.','Confirm that you have stopped the previous automatic payment.','Confirme que cancelou a cobrança automática anterior.'],opening_conflict:['Ya hay otro período anterior registrado. Revisa la ficha antes de cambiarlo.','A previous period is already recorded. Review the student record before changing it.','Já existe um período anterior registado. Reveja a ficha antes de o alterar.'],opening_in_use:['Esta ficha ya tiene cuotas o permisos de acceso. Revísalos antes de incorporar un período anterior.','This record already has memberships or access permissions. Review them before adding a previous period.','Esta ficha já tem quotas ou permissões de acesso. Reveja-as antes de adicionar um período anterior.'],enrolment_choice_required:['Indica si corresponde matrícula o si el alumno está exento por alta anterior.','Choose whether enrolment applies or the student is exempt as an existing member.','Indique se deve cobrar inscrição ou se o aluno está isento por adesão anterior.'],enrolment_already_recorded:['La matrícula ya está registrada. Revisa sus cuotas antes de crear otra.','Enrolment is already recorded. Review existing fees first.','A inscrição já está registada. Reveja as quotas antes de criar outra.'],enrolment_provider_not_supported:['Para esta tarifa con matrícula, elige Square de prueba o efectivo y transferencia.','For this price with enrolment, choose Square test payments or cash and bank transfer.','Para esta tarifa com inscrição, escolha Square de teste ou dinheiro e transferência.'],opening_period_overlap:["El alumno ya tiene ese período pagado en el sistema anterior. La nueva cuota debe empezar después del último día cubierto.","The student has already paid for that period in the previous system. The new membership must start after the last covered day.","O aluno já pagou esse período no sistema anterior. A nova quota deve começar após o último dia coberto."],period_overlap:['Ya existe una cuota para esas fechas. Revisa los períodos antes de crear otra.','A fee already covers those dates. Review existing periods first.','Já existe uma quota para essas datas. Reveja os períodos existentes.'],one_off_period_exists:['El mes suelto ya tiene su cuota. Registra el pago en el período existente.','The single month already has a fee. Record payment against that period.','O mês avulso já tem uma quota. Registe o pagamento nesse período.'],stripe_not_connected:['Conecta primero el titular de cobros en Stripe sandbox o elige efectivo o transferencia.','Connect the payment recipient in Stripe sandbox first, or choose cash or transfer.','Ligue primeiro o titular ao Stripe sandbox ou escolha dinheiro ou transferência.'],square_not_connected:['Conecta Square y vincula esta sede antes de elegirlo.','Connect Square and link this location before choosing it.','Ligue o Square e associe este local antes de o escolher.'],one_off_online_not_available:['Stripe solo admite mensualidades en esta integración. Para este plan, elige Square conectado o efectivo y transferencia.','Stripe only supports monthly plans in this integration. For this plan, choose connected Square or cash and transfer.','O Stripe só admite mensalidades nesta integração. Para este plano, escolha Square ligado ou dinheiro e transferência.'],invalid_payment_date:['La fecha del pago no puede estar en el futuro.','Payment date cannot be in the future.','A data do pagamento não pode ser futura.']};
   const match=Object.entries(errors).find(([key])=>message.includes(key));return{error:match?match[1][locale==='en'?1:locale==='pt'?2:0]:t.error};}
  revalidatePath(`/${locale}/app`,"layout");return{success:t.saved};
 }catch{return{error:t.error};}
}
function nextDay(value:string){if(!/^\d{4}-\d{2}-\d{2}$/.test(value))throw new Error('invalid_date');const day=new Date(`${value}T12:00:00Z`);if(day.toISOString().slice(0,10)!==value)throw new Error('invalid_date');day.setUTCDate(day.getUTCDate()+1);return day.toISOString().slice(0,10);}
