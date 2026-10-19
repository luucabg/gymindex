"use server";
import {revalidatePath} from 'next/cache';
import {redirect} from 'next/navigation';
import {requireUser} from '@/lib/auth/server';
import {isLocale} from '@/content/public-site';
import {privateCopy,tr} from '@/content/private-app';
import {parseAmount} from '@/lib/payments/money';
import type {FormState} from '@/components/private/action-form';
export async function inventoryAction(_:FormState,form:FormData):Promise<FormState>{
 const v=(key:string)=>String(form.get(key)||''),raw=v('locale'),locale=isLocale(raw)?raw:'es',t=privateCopy[locale];const {db}=await requireUser(locale);
 let destination:string|undefined;
 try{
  let result;const id=v('id'),org=v('organization_id'),loc=v('location_id');
  switch(v('operation')){
   case 'variant':result=await db.rpc('create_stock_product',{p_org:org,p_id:id,p_name:v('name').trim(),p_variant:v('variant').trim()||'Standard',p_sku:v('sku').trim(),p_price:parseAmount(v('price')),p_location:loc||null,p_quantity:Number(v('initial_quantity')||0)});break;
   case 'adjust':result=await db.rpc('adjust_stock',{p_id:id,p_org:org,p_location:loc,p_variant:v('variant_id'),p_delta:Number(v('quantity')),p_reason:v('reason')});break;
   case 'reserve':
    if(!['student','walk_in'].includes(v('buyer_mode'))||v('buyer_mode')==='student'&&!v('student_id'))return {error:tr(locale,'Elige el comprador y, si corresponde, el alumno de esta sede.','Choose the buyer and, where applicable, a student at this location.','Escolha o comprador e, se aplicável, o aluno deste local.')};
    result=await db.rpc('reserve_stock',{p_id:id,p_org:org,p_location:loc,p_variant:v('variant_id'),p_student:v('buyer_mode')==='student'?v('student_id'):null,p_quantity:Number(v('quantity'))});break;
   case 'money':result=await db.rpc('stock_payment',{p_id:id,p_order:v('order_id'),p_kind:v('kind'),p_amount:parseAmount(v('amount')),p_method:v('method'),p_reason:v('reason'),p_reference:v('reference')||null});break;
   case 'fulfill':result=await db.rpc('fulfill_stock',{p_order:v('order_id'),p_action:v('state')});break;
   case 'return':result=await db.rpc('return_stock',{p_id:id,p_order:v('order_id'),p_quantity:Number(v('quantity')),p_reason:v('reason')});break;
   case 'transfer':result=await db.rpc('transfer_stock',{p_id:id,p_org:org,p_from:loc,p_to:v('destination_id'),p_variant:v('variant_id'),p_quantity:Number(v('quantity'))});break;
   default:return{error:t.accessDenied};
  }
  if(result.error){const code=result.error.message;return{error:result.error.code==='42501'?t.accessDenied:code.includes('trial_expired')?t.expired:result.error.code==='23503'?tr(locale,'Comprueba que el alumno, el producto y la sede siguen disponibles y pertenecen a esta reserva.','Check that the student, product and location are still available and belong to this reservation.','Verifique se o aluno, o produto e o local continuam disponíveis e pertencem a esta reserva.'):code.includes('idempotency_conflict')?tr(locale,'Esta operación ya se guardó con otros datos. Revisa la venta antes de iniciar otra.','This operation was already saved with different details. Review the sale before starting another.','Esta operação já foi guardada com outros dados. Reveja a venda antes de iniciar outra.'):code.includes('over_refund')?tr(locale,'El reembolso supera el dinero recibido pendiente de devolver.','The refund exceeds the received amount still available for refund.','O reembolso excede o valor recebido ainda disponível para devolver.'):code.includes('invalid_payment')?tr(locale,'Revisa el importe pendiente y el estado de la venta antes de registrar el pago.','Check the outstanding amount and sale status before recording payment.','Verifique o valor pendente e o estado da venda antes de registar o pagamento.'):code.includes('external_reference_required')?tr(locale,'Introduce la referencia del justificante del pago o reembolso realizado fuera de gymindex.','Enter the receipt reference for the payment or refund completed outside gymindex.','Introduza a referência do comprovativo do pagamento ou reembolso realizado fora do gymindex.'):code.includes('external_receipt_already_recorded')?tr(locale,'Ese justificante ya está registrado en esta venta. Revisa sus movimientos antes de añadir otro.','That receipt is already recorded on this sale. Review its transactions before adding another.','Esse comprovativo já está registado nesta venda. Reveja os movimentos antes de adicionar outro.'):code.includes('insufficient_stock')?tr(locale,'No quedan unidades disponibles. Actualiza la página.','No units available. Refresh the page.','Não há unidades disponíveis. Atualize a página.'):code.includes('payment_required')?tr(locale,'Registra el pago completo antes de entregar.','Record full payment before delivery.','Registe o pagamento completo antes da entrega.'):code.includes('sku')?tr(locale,'Ese código ya está en uso. Elige otro o deja el campo vacío.','That code is already in use. Choose another or leave it blank.','Esse código já está em uso. Escolha outro ou deixe o campo vazio.'):t.error};}
  if(v('operation')==='reserve'){
   const organization=await db.from('organizations').select('slug').eq('id',org).single();
   if(organization.data)destination=`/${locale}/app/o/${organization.data.slug}/inventory?view=sales&location=${loc}&order=${id}#order`;
  }
  revalidatePath(`/${locale}/app`,'layout');
 }catch{return{error:t.error};}
 if(destination)redirect(destination);
 return{success:t.saved};
}
