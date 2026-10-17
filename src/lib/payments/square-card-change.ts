import 'server-only';
import type {SupabaseClient} from '@supabase/supabase-js';
import type {Database} from '../db/database.types';
import {squareConfig} from './square-config';
import {squareConnection} from './square-connection';
import {openSquareSecret,sealSquareSecret} from './square-secrets';
export async function prepareSquareCard(db:SupabaseClient<Database>,hash:string,challenge:string){
 const config=squareConfig(),result=await db.rpc('prepare_square_card',{p_hash:hash,p_challenge:challenge});
 if(result.error)throw new Error('verification_required');
 return{...(result.data as {operation:string;location:string}),applicationId:config.applicationId};
}
export async function updateSquareCard(db:SupabaseClient<Database>,hash:string,challenge:string,source:string){
 const config=squareConfig();if(!/^cnon:[A-Za-z0-9._:-]{1,2040}$/.test(source))throw new Error('invalid_square_token');
 const claim=await db.rpc('claim_square_card',{p_hash:hash,p_challenge:challenge,p_source:sealSquareSecret(source,challenge+':card',config.key)});
 if(claim.error||!claim.data)throw new Error('confirmation_pending');
 const r=claim.data as {completed?:boolean;operation:string;lease:string;source:string;card?:string;entity:string;location:string;customer:string;subscription:string};
 if(r.completed)return{updated:true};
 const square=await squareConnection(db,r.entity,r.location);
 const card=r.card||await square.createCard(r.operation,r.customer,openSquareSecret(r.source,challenge+':card',config.key));
 const saved=await db.rpc('finish_square_card',{p_id:r.operation,p_lease:r.lease,p_card:card,p_complete:false});if(saved.error)throw new Error('confirmation_pending');
 const result=await square.replaceCard(r.subscription,card);
 if(result.subscription?.id!==r.subscription||result.subscription?.card_id!==card||result.subscription?.customer_id!==r.customer)throw new Error('confirmation_pending');
 if((await db.rpc('finish_square_card',{p_id:r.operation,p_lease:r.lease,p_card:card,p_complete:true})).error)throw new Error('confirmation_pending');
 return{updated:true};
}
