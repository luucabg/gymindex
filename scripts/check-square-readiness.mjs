// Read-only. No OAuth grant, refresh, subscription, payment, refund or webhook is created.
import {readFile} from 'node:fs/promises';
import {parseEnv} from 'node:util';
import {pathToFileURL} from 'node:url';
import {createClient} from '@supabase/supabase-js';
import {paymentStaging} from '../src/lib/payments/staging-policy.mjs';
import {squareLiveRelease} from '../src/lib/payments/square-environment.ts';
import {squareIdentity} from '../src/lib/payments/square-sandbox.ts';
import {openSquareSecret,squareSecretContext} from '../src/lib/payments/square-secrets.ts';

const targets={sandbox:{...paymentStaging,application:paymentStaging.squareApplication,file:'.env.payment-staging.local'},live:{...squareLiveRelease,file:'.env.square-live.local'}};
export function checkSquareIdentityConfiguration(env,mode){
 const target=targets[mode];if(!target)throw Error('invalid_mode');
 if(env.APP_URL!==target.origin||env.NEXT_PUBLIC_SUPABASE_URL!==target.database||env.SQUARE_APPLICATION_ID!==target.application)throw Error('square_installation_mismatch');
 if(!env.SUPABASE_SECRET_KEY||!/^[a-f0-9]{64}$/.test(env.SQUARE_ENCRYPTION_KEY||''))throw Error('square_audit_configuration_missing');
 return target;
}
export async function squareReadiness(db,env,mode,entity,transport=fetch){
 const target=checkSquareIdentityConfiguration(env,mode);
 /** @type {{id:string,status:'passed'|'blocked'}[]} */
 const checks=[];
 if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(entity||''))throw Error('billing_entity_required');
 const check=(id,ok)=>checks.push({id,status:ok?'passed':'blocked'});
 check('dedicated_installation',true);
 check('application_secret_present',Boolean(env.SQUARE_APPLICATION_SECRET));
 check('webhook_configuration',Boolean(env.SQUARE_WEBHOOK_SIGNATURE_KEY)&&env.SQUARE_WEBHOOK_URL===target.origin+'/api/square/webhook');
 const policy=await db.rpc('square_runtime_context');
 check('database_policy',!policy.error&&policy.data?.environment===mode&&(mode==='sandbox'||policy.data?.application_id===target.application));
 check('database_authorization',!policy.error&&(mode==='sandbox'||policy.data?.live_authorized===true));
 check('release_authorization',mode==='sandbox'||squareLiveRelease.enabled);
 // Inspect exactly the requested recipient; do not enumerate other academies.
 const result=await db.rpc('square_connection_context',{p_entity:entity});
 const c=result.data;
 const matching=!result.error&&c?.environment===mode&&c.entity===entity&&(mode==='sandbox'||c.application_id===target.application);
 check('connection_environment',Boolean(matching));
 if(matching){
  check('connection_active',c.status==='connected');
  check('credentials_current',Date.parse(c.expires_at)>Date.now()+86400000&&Date.parse(c.refreshed_at)>Date.now()-8*86400000);
  const tokens=JSON.parse(openSquareSecret(c.encrypted_tokens,squareSecretContext(entity,'oauth',mode,target.application),env.SQUARE_ENCRYPTION_KEY));
  // This only introspects the original token and retrieves the seller and locations.
  const identity=await squareIdentity(target.application,c.merchant,tokens.access_token,transport,mode);
  check('oauth_seller_and_scopes',true);
  const assigned=await db.from('square_location_assignments').select('square_location_id').eq('billing_entity_id',entity);
  check('assigned_processing_locations',!assigned.error&&assigned.data?.length>0&&assigned.data.every(a=>identity.locations.some(l=>l.id===a.square_location_id)));
 }
 const authorization=['database_policy','database_authorization','release_authorization'];
 const seller=['connection_environment','connection_active','credentials_current','oauth_seller_and_scopes','assigned_processing_locations'];
 const blocked=checks.filter(c=>c.status==='blocked').map(c=>c.id);
 const pending={preparation:blocked.filter(id=>!authorization.includes(id)&&!seller.includes(id)),authorization:blocked.filter(id=>authorization.includes(id)),seller:blocked.filter(id=>seller.includes(id))};
 return {scope:'square_configuration_only',mode,checkedAt:new Date().toISOString(),preparationPassed:pending.preparation.length===0,configurationPassed:checks.every(c=>c.status==='passed'),activationAllowed:false,pending,checks,
  notVerified:['hosted_deployment_configuration','webhook_signature_delivery','store_challenge_without_provider_error','billing_boundary_and_future_renewal','physical_iphone','real_charge_and_refund']};
}
async function main(){
 const args=process.argv.slice(2);
 if(args.length!==3||!['--sandbox','--live'].includes(args[0])||args[1]!=='--entity')throw Error('usage_check_square_mode_entity');
 const mode=args[0].slice(2),env=parseEnv(await readFile(targets[mode].file,'utf8'));
 checkSquareIdentityConfiguration(env,mode);
 const db=createClient(env.NEXT_PUBLIC_SUPABASE_URL,env.SUPABASE_SECRET_KEY,{auth:{persistSession:false,autoRefreshToken:false}});
 const report=await squareReadiness(db,env,mode,args[2]);console.log(JSON.stringify(report,null,2));
 if(!report.configurationPassed)process.exitCode=1;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 main().catch(error=>{
  const safe=['invalid_mode','square_installation_mismatch','square_audit_configuration_missing','billing_entity_required','usage_check_square_mode_entity'];
  console.error(JSON.stringify({scope:'square_configuration_only',activationAllowed:false,error:error?.code==='ENOENT'?'configuration_file_missing':safe.includes(error?.message)?error.message:'square_audit_unavailable'}));process.exitCode=1;
 });
}
