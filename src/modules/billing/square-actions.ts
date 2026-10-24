'use server';
import {revalidatePath} from 'next/cache';
import {requireUser} from '@/lib/auth/server';
import {systemClient} from '@/lib/db/system';
import {isLocale} from '@/content/public-site';
import {privateCopy,tr} from '@/content/private-app';
import {squareConfig} from '@/lib/payments/square-config';
import {revokeSquareToken} from '@/lib/payments/square-sandbox';
import type {FormState} from '@/components/private/action-form';

export async function squareAction(_:FormState,form:FormData):Promise<FormState>{
 const value=String(form.get('locale')),locale=isLocale(value)?value:'es',t=privateCopy[locale];
 const {db}=await requireUser(locale);
 try{
  const config=squareConfig();
  if(form.get('operation')==='assign'){
   const result=await db.rpc('assign_square_location',{p_location:String(form.get('location_id')),p_square_location:String(form.get('square_location'))});
   if(result.error)throw new Error('assignment_failed');
  }else if(form.get('operation')==='disconnect'){
   const entity=String(form.get('entity_id'));
   // The user RPC verifies the owner's permission before the service operation.
   const result=await db.rpc('request_square_disconnect',{p_entity:entity});
   if(result.error||!result.data)throw new Error('disconnect_failed');
   await revokeSquareToken(config.applicationId,config.secret,result.data,fetch,config.environment);
   const finished=await systemClient().rpc('finish_square_disconnect',{p_entity:entity});
   if(finished.error)throw new Error('disconnect_failed');
  }else return{error:t.accessDenied};
  revalidatePath(`/${locale}/app`,'layout');return{success:t.saved};
 }catch{return{error:tr(locale,'No se ha completado la operación. Comprueba la conexión y vuelve a intentarlo.','The operation could not be completed. Check the connection and try again.','Não foi possível concluir a operação. Verifique a ligação e tente novamente.')};}
}
