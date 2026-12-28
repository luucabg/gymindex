// Read-only. Never uploads a photo, detects, indexes, searches, grants consent or changes a budget.
import {readFile} from 'node:fs/promises';
import {parseEnv} from 'node:util';
import {pathToFileURL} from 'node:url';
import {createClient} from '@supabase/supabase-js';
import {STSClient,GetCallerIdentityCommand} from '@aws-sdk/client-sts';
import {facialConfig,facialProductionRelease,productionFacialCandidateReady} from '../src/modules/recognition/config.ts';
import {storageConfig} from '../src/lib/storage/store.ts';
import {paymentStaging} from '../src/lib/payments/staging-policy.mjs';

const targets={staging:{origin:paymentStaging.origin,database:paymentStaging.database,namespace:'gymindex-staging'},production:facialProductionRelease};
export function checkRecognitionInstallation(env,mode){
 const target=targets[mode];if(!target)throw Error('invalid_mode');
 if(env.APP_URL!==target.origin||env.NEXT_PUBLIC_SUPABASE_URL!==target.database||env.APP_ENV!==mode)throw Error('recognition_installation_mismatch');
 if(!env.SUPABASE_SECRET_KEY)throw Error('recognition_audit_configuration_missing');
 return target;
}
async function callerIdentity(env){
 const client=new STSClient({region:env.REKOGNITION_REGION,credentials:{accessKeyId:env.REKOGNITION_ACCESS_KEY_ID,secretAccessKey:env.REKOGNITION_SECRET_ACCESS_KEY},maxAttempts:1});
 try{return await client.send(new GetCallerIdentityCommand({}),{abortSignal:AbortSignal.timeout(15000)});}finally{client.destroy();}
}
export async function recognitionReadiness(db,env,mode,location,identity=callerIdentity){
 checkRecognitionInstallation(env,mode);
 if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(location||''))throw Error('recognition_location_required');
 const checks=[],check=(id,ok)=>checks.push({id,status:ok?'passed':'blocked'});
 check('dedicated_installation',true);
 const candidate={...env,FACIAL_RECOGNITION_ENABLED:'true'};
 check('provider_configuration',mode==='production'?productionFacialCandidateReady(candidate):Boolean(facialConfig(candidate)));
 check('feature_switch_enabled',env.FACIAL_RECOGNITION_ENABLED==='true');
 check('release_authorization',mode==='staging'||facialProductionRelease.enabled);
 check('private_european_storage',storageConfig(env)?.provider==='r2');
 check('scheduler_secret',Boolean(env.CRON_SECRET&&env.CRON_SECRET.length>=32));
 check('data_use_exclusion',env.REKOGNITION_DATA_USE_OPT_OUT_CONFIRMED==='true');
 if(/^\d{12}$/.test(env.REKOGNITION_ACCOUNT_ID||'')&&env.REKOGNITION_ACCESS_KEY_ID&&env.REKOGNITION_SECRET_ACCESS_KEY){
  try{
   const caller=await identity(env);
   check('aws_identity',caller.Account===env.REKOGNITION_ACCOUNT_ID);
   check('dedicated_aws_principal',typeof caller.Arn==='string'&&caller.Arn===`arn:aws:iam::${env.REKOGNITION_ACCOUNT_ID}:user/gymindex-rekognition-${mode}`);
  }catch{check('aws_identity',false);check('dedicated_aws_principal',false);}
 }else{check('aws_identity',false);check('dedicated_aws_principal',false);}
 // A single database snapshot applies the same checks as enrolment.
 // No names, identifiers of participants, signatures or profile photos are returned.
 const result=await db.rpc('facial_location_readiness',{p_location:location});
 const state=result.error?null:result.data;
 for(const id of ['location_active','organization_review','location_review','bounded_analysis_allowance',
  'database_switch_enabled','location_approval','analysis_available','reviewed_local_document',
  'participants_with_current_permission','reference_photo_with_permission'])check(id,state?.[id]===true);
 const authorization=['feature_switch_enabled','release_authorization','organization_review','location_review',
  'bounded_analysis_allowance','database_switch_enabled','location_approval','analysis_available'];
 const participants=['reviewed_local_document','participants_with_current_permission','reference_photo_with_permission'];
 const blocked=checks.filter(c=>c.status==='blocked').map(c=>c.id);
 const pending={preparation:blocked.filter(id=>!authorization.includes(id)&&!participants.includes(id)),authorization:blocked.filter(id=>authorization.includes(id)),participants:blocked.filter(id=>participants.includes(id))};
 return{scope:'recognition_configuration_only',mode,checkedAt:new Date().toISOString(),preparationPassed:pending.preparation.length===0,configurationPassed:checks.every(c=>c.status==='passed'),activationAllowed:false,pending,checks,
  notVerified:['hosted_deployment_configuration','effective_iam_permissions_and_opt_out_policy','photo_quality_and_reference_readiness','permission_identity_and_group_coverage','hosted_scheduler_and_revocation','physical_iphone','authorized_processing_and_physical_deletion']};
}
async function main(){
 const args=process.argv.slice(2);if(args.length!==3||!['--staging','--production'].includes(args[0])||args[1]!=='--location')throw Error('usage_check_recognition_mode_location');
 const mode=args[0].slice(2),files=mode==='production'?['.env.rekognition-live.local']:['.env.payment-staging.local','.env.r2-staging.local','.env.rekognition.local'];
 let env={};for(const file of files)env={...env,...parseEnv(await readFile(file,'utf8'))};
 checkRecognitionInstallation(env,mode);
 const db=createClient(env.NEXT_PUBLIC_SUPABASE_URL,env.SUPABASE_SECRET_KEY,{auth:{persistSession:false,autoRefreshToken:false}});
 const report=await recognitionReadiness(db,env,mode,args[2]);console.log(JSON.stringify(report,null,2));if(!report.configurationPassed)process.exitCode=1;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)main().catch(error=>{
 const safe=['invalid_mode','recognition_installation_mismatch','recognition_audit_configuration_missing','recognition_location_required','usage_check_recognition_mode_location'];
 console.error(JSON.stringify({scope:'recognition_configuration_only',activationAllowed:false,error:error?.code==='ENOENT'?'configuration_file_missing':safe.includes(error?.message)?error.message:'recognition_audit_unavailable'}));process.exitCode=1;
});
