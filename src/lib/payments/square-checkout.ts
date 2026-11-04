import type {SupabaseClient} from '@supabase/supabase-js';
import type {Database} from '../db/database.types.ts';
import {squareConfig} from './square-config.ts';
import {squareConnection} from './square-connection.ts';
import {openSquareSecret,sealSquareSecret,squareSecretContext} from './square-secrets.ts';
import {completeSquareJourney,recoverCancelledSquareJourney,validateSquareJourney,type SquareCheckoutRequest} from './square-journey.ts';
import {squareSandboxMailRecipients} from './staging-policy.mjs';

export async function prepareSquareCheckout(db:SupabaseClient<Database>,hash:string,terms:string,recurring:boolean){
 const config=squareConfig();const result=await db.rpc('prepare_square_checkout',{p_hash:hash,p_terms:terms,p_recurring:recurring,p_allowed_payers:squareSandboxMailRecipients(process.env)});
 if(result.error)throw new Error(['contract_start_expired','contract_not_started'].includes(result.error.message)?result.error.message:'confirmation_pending');
 const context=result.data as {operation:string;entity:string;location:string;merchant:string;intent:'STORE'|'CHARGE';amount:number};
 return{...context,environment:config.environment,applicationId:config.applicationId};
}
export async function chargeSquareCheckout(db:SupabaseClient<Database>,hash:string,operation:string,source:string){
 const config=squareConfig();
 if(!/^cnon:[A-Za-z0-9._:-]{1,2040}$/.test(source))throw new Error('invalid_square_token');
 const claim=await db.rpc('claim_square_checkout',{p_hash:hash,p_operation:operation,p_source:sealSquareSecret(source,squareSecretContext(operation,'source',config.environment,config.applicationId),config.key)});
 if(claim.error||!claim.data)throw new Error('confirmation_pending');
 return executeSquareCheckout(db,claim.data as SquareCheckoutRequest&{encrypted_source:string});
}
export async function executeSquareCheckout(db:SupabaseClient<Database>,request:SquareCheckoutRequest&{encrypted_source:string},deadline=Date.now()+45000){
 const config=squareConfig(),operation=request.operation;
 try{
  if((request.environment||'sandbox')!==config.environment)throw new Error('square_environment_mismatch');
  if(!request.cancelled)validateSquareJourney(request);
  const square=await squareConnection(db,request.entity,request.location,deadline-1000);
  const bind:Parameters<typeof completeSquareJourney>[3]=async(kind,id)=>{
   const saved=await db.rpc('bind_square_checkout_step',{p_operation:operation,p_lease:request.lease,p_kind:kind,p_external:id});if(saved.error)throw new Error('square_binding_failed');
  };
  if(request.cancelled)await recoverCancelledSquareJourney(square,request,bind);
  else await completeSquareJourney(square,request,openSquareSecret(request.encrypted_source,squareSecretContext(operation,'source',config.environment,config.applicationId),config.key),bind,async()=>{if(Date.now()>deadline-5000)throw new Error('square_slice_exhausted');if((await db.rpc('guard_square_checkout',{p_operation:operation,p_lease:request.lease})).error)throw new Error('square_checkout_cancelled');});
  const saved=await db.rpc('finish_square_checkout',{p_operation:operation,p_lease:request.lease,p_complete:true});if(saved.error)throw new Error('confirmation_pending');
 }catch(error){
  console.warn('Square checkout pending:',error instanceof Error&&/^square_[a-z_]+$/.test(error.message)?error.message:'operation_unconfirmed');
  // Keep the exact original source and operation. A network failure is not a declined charge.
  const code=error instanceof Error&&/^[a-z_]{1,80}$/.test(error.message)?error.message:'square_unavailable';
  const saved=await db.rpc('finish_square_checkout',{p_operation:operation,p_lease:request.lease,p_complete:false,p_error:code});
  const declined=!saved.error&&!request.bindings.card_id&&(!request.bindings.order_id||(request.flow==='direct'&&request.kind!=='month'))&&!request.bindings.payment_id&&!request.bindings.subscription_id&&['square_card_declined','square_invalid_card','square_card_expired','square_card_token_used','square_card_token_expired','square_verify_cvv_failure','square_verify_avs_failure'].includes(code);
  throw new Error(declined?'card_declined':'confirmation_pending');
 }
 return{pending:true};
}
