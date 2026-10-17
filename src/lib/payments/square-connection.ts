import type {SupabaseClient} from '@supabase/supabase-js';
import type {Database} from '../db/database.types.ts';
import {squareConfig} from './square-config.ts';
import {openSquareSecret,sealSquareSecret} from './square-secrets.ts';
import {squareIdentity,squareOAuthToken,SquareSandbox,squareDeadlineTransport} from './square-sandbox.ts';

type Connection={entity:string;merchant:string;country:string;status:string;expires_at:string;refreshed_at:string;encrypted_tokens:string;revision:number};
type Tokens={access_token:string;refresh_token:string};
export async function squareConnection(db:SupabaseClient<Database>,entity:string,location:string,deadline?:number){
 const transport=deadline===undefined?fetch:squareDeadlineTransport(deadline);
 const config=squareConfig(),response=await db.rpc('square_connection_context',{p_entity:entity});
 if(response.error||!response.data)throw new Error('square_not_connected');
 const context=response.data as Connection;
 if(context.status!=='connected')throw new Error('square_not_connected');
 let tokens=JSON.parse(openSquareSecret(context.encrypted_tokens,entity+':oauth',config.key)) as Tokens;
 if(Date.now()-Date.parse(context.refreshed_at)>6*86400000||Date.parse(context.expires_at)<Date.now()+86400000){
  const claim=await db.rpc('claim_square_refresh',{p_entity:entity,p_revision:context.revision});
  if(claim.error||!claim.data)throw new Error('square_refresh_pending');
  const lease=claim.data;
  try{
   const refreshed=await squareOAuthToken(config.applicationId,config.secret,{refreshToken:tokens.refresh_token},transport);
   if(refreshed.merchant_id!==context.merchant)throw new Error('square_connection_revoked');
   await squareIdentity(config.applicationId,context.merchant,refreshed.access_token,transport);
   tokens={access_token:refreshed.access_token,refresh_token:refreshed.refresh_token};
   const saved=await db.rpc('finish_square_refresh',{p_entity:entity,p_lease:lease,p_tokens:sealSquareSecret(JSON.stringify(tokens),entity+':oauth',config.key),p_expires:refreshed.expires_at});
   if(saved.error)throw new Error('square_refresh_pending');
  }catch(error){
   const message=error instanceof Error&&['square_connection_revoked','square_scope_mismatch','square_oauth_failed'].includes(error.message)?error.message:'square_unavailable';
   await db.rpc('finish_square_refresh',{p_entity:entity,p_lease:lease,p_tokens:null,p_expires:null,p_error:message});throw new Error(message);
  }
 }
 return new SquareSandbox({environment:'sandbox',appEnv:'development',applicationId:config.applicationId,merchantId:context.merchant,locationId:location,token:tokens.access_token},transport);
}
