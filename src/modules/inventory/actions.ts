"use server";
import {revalidatePath} from 'next/cache';
import {requireUser} from '@/lib/auth/server';
import {isLocale} from '@/content/public-site';
import {privateCopy,tr} from '@/content/private-app';
import {parseAmount} from '@/lib/payments/money';
import type {FormState} from '@/components/private/action-form';
export async function inventoryAction(_:FormState,form:FormData):Promise<FormState>{
 const v=(key:string)=>String(form.get(key)||''),raw=v('locale'),locale=isLocale(raw)?raw:'es',t=privateCopy[locale];const {db}=await requireUser(locale);
 try{
  let result;const id=v('id'),org=v('organization_id'),loc=v('location_id');
  switch(v('operation')){
   case 'variant':result=await db.rpc('create_variant',{p_org:org,p_id:id,p_name:v('name'),p_variant:v('variant'),p_sku:v('sku'),p_price:parseAmount(v('price'))});break;
   case 'adjust':result=await db.rpc('adjust_stock',{p_id:id,p_org:org,p_location:loc,p_variant:v('variant_id'),p_delta:Number(v('quantity')),p_reason:v('reason')});break;
   case 'reserve':result=await db.rpc('reserve_stock',{p_id:id,p_org:org,p_location:loc,p_variant:v('variant_id'),p_student:v('student_id')||null,p_quantity:Number(v('quantity'))});break;
   case 'money':result=await db.rpc('stock_payment',{p_id:id,p_order:v('order_id'),p_kind:v('kind'),p_amount:parseAmount(v('amount')),p_method:v('method'),p_reason:v('reason')});break;
   case 'fulfill':result=await db.rpc('fulfill_stock',{p_order:v('order_id'),p_action:v('state')});break;
   case 'return':result=await db.rpc('return_stock',{p_id:id,p_order:v('order_id'),p_quantity:Number(v('quantity')),p_reason:v('reason')});break;
   case 'transfer':result=await db.rpc('transfer_stock',{p_id:id,p_org:org,p_from:loc,p_to:v('destination_id'),p_variant:v('variant_id'),p_quantity:Number(v('quantity'))});break;
   default:return{error:t.accessDenied};
  }
  if(result.error){const code=result.error.message;return{error:code.includes('insufficient_stock')?tr(locale,'No quedan unidades disponibles. Actualiza la página.','No units available. Refresh the page.','Não há unidades disponíveis. Atualize a página.'):code.includes('payment_required')?tr(locale,'Registra el pago completo antes de entregar.','Record full payment before delivery.','Registe o pagamento completo antes da entrega.'):t.error};}
  revalidatePath(`/${locale}/app`,'layout');return{success:t.saved};
 }catch{return{error:t.error};}
}
