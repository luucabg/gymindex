"use server";
import {revalidatePath} from "next/cache";
import {requireUser} from "@/lib/auth/server";
import {isLocale} from "@/content/public-site";
import {privateCopy} from "@/content/private-app";
import {parseAmount} from "@/lib/payments/money";
import type {FormState} from "@/components/private/action-form";
export async function billingAction(_:FormState,form:FormData):Promise<FormState>{
 const selected=String(form.get("locale"));const locale=isLocale(selected)?selected:"es";const t=privateCopy[locale];const {db}=await requireUser(locale);const v=(key:string)=>String(form.get(key)||"");
 try{
  let result;
  switch(v("operation")){
   case "enrolment":if(v("terms_confirmed")!=="on")return{error:t.error};result=v("provider")==="square"?await db.rpc("create_student_contract",{p_id:v("id"),p_plan:v("plan_id"),p_student:v("student_id"),p_payer_name:v("payer_name"),p_payer_email:v("payer_email"),p_start:v("starts_on"),p_terms:v("terms"),p_provider:"square"}):await db.rpc("create_enrolment",{p_id:v("id"),p_plan:v("plan_id"),p_student:v("student_id"),p_payer_name:v("payer_name"),p_payer_email:v("payer_email"),p_terms:v("terms")});break;
   case "contract":if(v("terms_confirmed")!=="on")return{error:t.error};result=await db.rpc("create_student_contract",{p_id:v("id"),p_plan:v("plan_id"),p_student:v("student_id"),p_payer_name:v("payer_name"),p_payer_email:v("payer_email"),p_start:v("starts_on"),p_terms:v("terms"),p_provider:v("provider")});break;
   case "service-due":result=await db.rpc("create_service_due",{p_id:v("id"),p_contract:v("contract_id"),p_start:v("period_start"),p_end:nextDay(v("period_last")),p_due:v("due_on")});break;
   case "cancellation":result=await db.rpc("communicate_cancellation",{p_contract:v("contract_id"),p_id:v("id"),p_kind:v("kind"),p_effective:v("effective_on")||null,p_reason:v("reason")});break;
   case "exception":result=await db.rpc("grant_access_exception",{p_id:v("id"),p_student:v("student_id"),p_start:v("period_start"),p_end:nextDay(v("period_last")),p_kind:v("kind"),p_reason:v("reason")});break;
   case "revoke-exception":result=await db.rpc("revoke_access_exception",{p_id:v("id")});break;
   case "resolve-attendance":result=await db.rpc("resolve_attendance_incident",{p_id:v("id"),p_note:v("note")});break;
   case "incident":result=await db.rpc("acknowledge_billing_incident",{p_id:v("id"),p_note:v("note")});break;
   case "grace":result=await db.rpc("set_payment_grace",{p_location:v("location_id"),p_days:Number(v("days"))});break;
   case "entity":result=await db.rpc("save_billing_entity",{p_org:v("organization_id"),p_location:v("location_id"),p_id:v("id"),p_name:v("name"),p_country:v("country")});break;
   case "due":result=await db.rpc("create_due",{p_org:v("organization_id"),p_location:v("location_id"),p_id:v("id"),p_student:v("student_id"),p_concept:v("concept"),p_amount:parseAmount(v("amount")),p_due:v("due_on")});break;
   case "payment":result=await db.rpc("record_payment_on_date",{p_due:v("due_id"),p_id:v("id"),p_amount:parseAmount(v("amount")),p_method:v("method"),p_day:v("paid_on"),p_reference:v("reference")});break;
   case "refund":result=await db.rpc("refund_manual_payment",{p_payment:v("payment_id"),p_id:v("id"),p_amount:parseAmount(v("amount")),p_reason:v("reason")});break;
   case "plan":result=await db.rpc("create_membership_plan",{p_org:v("organization_id"),p_location:v("location_id"),p_id:v("id"),p_name:v("name"),p_amount:parseAmount(v("amount")),p_interval:v("interval")||"month"});break;
   case "void":result=await db.rpc("void_manual_due",{p_due:v("due_id"),p_reason:v("reason")});break;
   case "archive-plan":result=await db.rpc("archive_plan",{p_id:v("plan_id")});break;
   default:return{error:t.accessDenied};
  }
  if(result.error){const message=result.error.message;if(message.includes('trial_expired'))return{error:t.expired};
   const errors:Record<string,[string,string,string]>={period_overlap:['Ya existe una cuota para esas fechas. Revisa los períodos antes de crear otra.','A fee already covers those dates. Review existing periods first.','Já existe uma quota para essas datas. Reveja os períodos existentes.'],one_off_period_exists:['El mes suelto ya tiene su cuota. Registra el pago en el período existente.','The single month already has a fee. Record payment against that period.','O mês avulso já tem uma quota. Registe o pagamento nesse período.'],stripe_not_connected:['Conecta primero el titular de cobros en Stripe sandbox o elige efectivo o transferencia.','Connect the payment recipient in Stripe sandbox first, or choose cash or transfer.','Ligue primeiro o titular ao Stripe sandbox ou escolha dinheiro ou transferência.'],one_off_online_not_available:['El mes suelto y la matrícula se registran por efectivo o transferencia por ahora.','Single months and enrolment currently use cash or bank transfer.','O mês avulso e a inscrição usam dinheiro ou transferência de momento.'],invalid_payment_date:['La fecha del pago no puede estar en el futuro.','Payment date cannot be in the future.','A data do pagamento não pode ser futura.']};
   const match=Object.entries(errors).find(([key])=>message.includes(key));return{error:match?match[1][locale==='en'?1:locale==='pt'?2:0]:t.error};}
  revalidatePath(`/${locale}/app`,"layout");return{success:t.saved};
 }catch{return{error:t.error};}
}
function nextDay(value:string){if(!/^\d{4}-\d{2}-\d{2}$/.test(value))throw new Error('invalid_date');const day=new Date(`${value}T12:00:00Z`);if(day.toISOString().slice(0,10)!==value)throw new Error('invalid_date');day.setUTCDate(day.getUTCDate()+1);return day.toISOString().slice(0,10);}
