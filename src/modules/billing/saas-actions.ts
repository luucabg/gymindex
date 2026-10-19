"use server";
import {revalidatePath} from 'next/cache';
import {requireUser} from '@/lib/auth/server';
import {systemClient} from '@/lib/db/system';
import {saasStripe} from '@/lib/payments/stripe';
import {previewSaasChange,submitSaasChange} from '@/lib/payments/saas-change';
import {reconcileEvent} from '@/lib/payments/reconcile';
import {checked,completed} from '@/modules/core/data';
import {isLocale} from '@/content/public-site';
import {tr} from '@/content/private-app';
import {estimatePlan} from '@/lib/pricing';

export type SaasChangeState={error?:string;success?:string;invoiceUrl?:string;selectedSeats?:number;requestedSeats?:number;confirmed?:boolean;quote?:{id:string;seats:number;amount:number;recurring:number;annual:boolean}};
export async function changeSaasSeats(_:SaasChangeState,form:FormData):Promise<SaasChangeState>{
 const raw=String(form.get('locale')),locale=isLocale(raw)?raw:'es',org=String(form.get('organization_id'));
 const {db}=await requireUser(locale);
 if(form.get('operation')==='edit')return{selectedSeats:_.quote?.seats||_.selectedSeats};
 try{
  const {stripe,platform,live}=await saasStripe(),system=systemClient();
  const binding=checked(await db.from('saas_accounts').select('stripe_environment,stripe_account_id').eq('organization_id',org).single());
  if(binding.stripe_environment!==(live?'live':'sandbox')||binding.stripe_account_id&&binding.stripe_account_id!==platform||live&&!binding.stripe_account_id)throw new Error('provider_identity_mismatch');
  if(form.get('operation')==='confirm'){
   let change=checked(await db.from('saas_changes').select('*').eq('id',String(form.get('quote_id'))).eq('organization_id',org).single());
   // Recheck the owner, current entitlement and the durable operation before any provider mutation.
   if(change.status!=='applied'){
    const current=checked(await db.rpc('prepare_saas_change',{p_org:org,p_seats:change.target_seats}));if(current.id!==change.id)throw new Error('quote_changed');
    change=checked(await system.rpc('submit_saas_change',{p_id:change.id}));
    const result=await submitSaasChange(stripe,change);
    if(result.expired){
     completed(await system.rpc('expire_saas_change',{p_id:change.id,p_invoice:result.invoice}));
     return{error:tr(locale,'El plazo de pago de la ampliación ha caducado. Puedes solicitar un nuevo importe. Tu suscripción actual no cambia.','The expansion payment window expired. You can request a new quote. Your current subscription stays unchanged.','O prazo de pagamento da ampliação expirou. Pode pedir um novo orçamento. A subscrição atual mantém-se.')};
    }
    completed(await system.rpc('bind_saas_change_invoice',{p_id:change.id,p_invoice:result.invoice}));
    const event=checked(live?await system.rpc('ingest_saas_stripe_event',{p_account:platform,p_environment:'live',p_event:`evt_gymindex_change_${change.id}_${result.paid?'paid':'pending'}`,p_type:'customer.subscription.updated',p_object:change.subscription_id}):await system.rpc('ingest_stripe_event',{p_account:platform,p_platform:platform,p_event:`evt_gymindex_change_${change.id}_${result.paid?'paid':'pending'}`,p_type:'customer.subscription.updated',p_object:change.subscription_id}));
    const job=checked(await system.rpc('claim_provider_event_by_id',{p_id:event}))[0];
    if(job){
     let failure:string|null=null;
     try{await reconcileEvent(system,stripe,platform,job);}catch{failure='reconciliation_required';}
     completed(await system.rpc('finish_provider_event',{p_id:job.id,p_attempt:job.attempts,p_error:failure}));
    }
    if(result.url)return{requestedSeats:change.target_seats,invoiceUrl:result.url,success:tr(locale,'Completa el pago seguro para activar las sedes adicionales. Tu suscripción actual se conserva.','Complete secure payment to activate the additional locations. Your current subscription stays in place.','Conclua o pagamento seguro para ativar os locais adicionais. A subscrição atual mantém-se.')};
   }
   revalidatePath(`/${locale}/app`,'layout');
   const account=checked(await db.from('saas_accounts').select('status,seat_limit').eq('organization_id',org).single());
   if(account.status==='active'&&account.seat_limit>=change.target_seats)return{confirmed:true,requestedSeats:change.target_seats};
   return{requestedSeats:change.target_seats,success:tr(locale,'Estamos comprobando el pago. No necesitas pagar de nuevo. La nueva sede estará disponible cuando se confirme.','We are checking the payment. You do not need to pay again. The new location will be available when confirmed.','Estamos a verificar o pagamento. Não precisa de pagar novamente. O novo local ficará disponível após a confirmação.')};
  }
  const seats=Number(form.get('seats'));if(!Number.isInteger(seats))throw new Error('invalid_seats');
  const change=checked(await db.rpc('prepare_saas_change',{p_org:org,p_seats:seats}));
  const amount=change.status==='submitted'?change.quote_amount:await previewSaasChange(stripe,change);
  if(amount===null)throw new Error('quote_unavailable');
  if(change.status==='quoted')completed(await system.rpc('quote_saas_change',{p_id:change.id,p_amount:amount}));
  return{selectedSeats:change.target_seats,quote:{id:change.id,seats:change.target_seats,amount,annual:change.interval==='year',recurring:estimatePlan(change.target_seats,change.interval==='year').total}};
 }catch(error){
  const expired=error instanceof Error&&['quote_changed','change_expired','reconciliation_required'].includes(error.message);
  return{selectedSeats:Number(form.get('seats'))||_.quote?.seats||_.selectedSeats,error:expired?tr(locale,'El cambio necesita comprobarse antes de continuar. No repitas el pago; revisa el estado de tu suscripción.','The change needs checking before continuing. Do not repeat payment; check your subscription status.','A alteração precisa de verificação antes de continuar. Não repita o pagamento; consulte o estado da subscrição.'):tr(locale,'No se ha completado la ampliación. Comprueba si hay un cambio pendiente y vuelve a intentarlo.','The expansion could not be completed. Check for a pending change and try again.','Não foi possível concluir a ampliação. Verifique se existe uma alteração pendente e tente novamente.')};
 }
}
