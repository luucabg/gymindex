import 'server-only';
import type {SupabaseClient} from '@supabase/supabase-js';
import type {Database} from '../db/database.types';
import {squareConfig} from './square-config';
import {squareConnection} from './square-connection';
import {openSquareSecret,sealSquareSecret,squareSecretContext} from './square-secrets';
export async function prepareSquareCard(db:SupabaseClient<Database>,hash:string,challenge:string){
 const config=squareConfig(),result=await db.rpc('prepare_square_card',{p_hash:hash,p_challenge:challenge});
 if(result.error)throw new Error('verification_required');
 const operation=result.data as {operation:string;location:string;completed?:boolean};
 if(operation.completed)throw new Error('card_change_complete');
 return{...operation,environment:config.environment,applicationId:config.applicationId};
}
export async function updateSquareCard(db:SupabaseClient<Database>,hash:string,challenge:string,source:string){
 const config=squareConfig();if(!/^cnon:[A-Za-z0-9._:-]{1,2040}$/.test(source))throw new Error('invalid_square_token');
 const secretContext=squareSecretContext(challenge,'card',config.environment,config.applicationId);
 const claim=await db.rpc('claim_square_card',{p_hash:hash,p_challenge:challenge,p_source:sealSquareSecret(source,secretContext,config.key)});
 if(claim.error?.message==='payer_verification_required')throw new Error('verification_required');
 if(claim.error||!claim.data)throw new Error('confirmation_pending');
 const r=claim.data as {completed?:boolean;operation:string;card_operation?:string;lease:string;source:string;card?:string;entity:string;location:string;customer:string;subscription:string};
 if(r.completed)return{updated:true};
 const square=await squareConnection(db,r.entity,r.location);
 let card=r.card;
 if(!card){
  try{card=await square.createCard(r.card_operation||r.operation,r.customer,openSquareSecret(r.source,secretContext,config.key));}
  catch(error){
   if(!(error instanceof Error)||error.message!=='square_card_declined')throw error;
   const rejected=await db.rpc('reject_square_card',{p_id:r.operation,p_lease:r.lease});
   if(rejected.error)throw new Error('confirmation_pending');
   throw new Error('card_declined');
  }
 }
 const saved=await db.rpc('finish_square_card',{p_id:r.operation,p_lease:r.lease,p_card:card,p_complete:false});if(saved.error)throw new Error('confirmation_pending');
 const result=await square.replaceCard(r.subscription,card);
 if(result.subscription?.id!==r.subscription||result.subscription?.card_id!==card||result.subscription?.customer_id!==r.customer)throw new Error('confirmation_pending');
 if((await db.rpc('finish_square_card',{p_id:r.operation,p_lease:r.lease,p_card:card,p_complete:true})).error)throw new Error('confirmation_pending');
 return{updated:true};
}
