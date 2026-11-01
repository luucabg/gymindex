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
 // Read exactly one location and its owning organization. Do not enumerate other academies.
 const l=await db.from('locations').select('id,organization_id,active').eq('id',location).maybeSingle();
 const validLocation=!l.error&&l.data?.id===location&&Boolean(l.data.organization_id);
 check('location_active',validLocation&&l.data.active===true);
 if(validLocation){
  const org=l.data.organization_id;
  const results=await Promise.all([
   db.from('recognition_settings').select('enabled,provider,reviewed_at').eq('organization_id',org).maybeSingle(),
   db.from('recognition_locations').select('enabled,reviewed_at,match_threshold,analysis_remaining,analysis_expires_at').eq('organization_id',org).eq('location_id',location).maybeSingle(),
   db.from('biometric_policies').select('id,country_code,controller_name,controller_address,contact_email').eq('organization_id',org).eq('location_id',location).eq('active',true),
   db.from('students').select('id,photo_id').eq('organization_id',org).eq('location_id',location).eq('active',true),
   db.from('biometric_consents').select('student_id,policy_id,revoked_at,valid_until,expires_at').eq('organization_id',org).eq('location_id',location).is('revoked_at',null),
  ]);
  const [settings,allowance,policies,students,consents]=results;
  check('organization_review',!settings.error&&settings.data?.enabled===true&&settings.data.provider==='rekognition'&&Boolean(settings.data.reviewed_at));
  const a=allowance.data;
  check('location_review',!allowance.error&&a?.enabled===true&&Boolean(a.reviewed_at)&&Number.isFinite(a.match_threshold)&&a.match_threshold>=0&&a.match_threshold<=100);
  check('bounded_analysis_allowance',!allowance.error&&Number.isInteger(a?.analysis_remaining)&&a.analysis_remaining>0&&Date.parse(a.analysis_expires_at)>Date.now()&&Number.isFinite(Date.parse(a.analysis_expires_at)));
  const policy=!policies.error&&policies.data?.length===1?policies.data[0]:null;
  check('reviewed_local_document',Boolean(policy?.country_code&&policy.controller_name&&policy.controller_address&&policy.contact_email));
  const current=(consents.data||[]).filter(c=>c.policy_id===policy?.id&&!c.revoked_at&&(!c.valid_until||Date.parse(c.valid_until)>Date.now())&&(!c.expires_at||Date.parse(c.expires_at)>Date.now()));
  check('participants_with_current_permission',!students.error&&!consents.error&&Boolean(students.data?.some(s=>current.some(c=>c.student_id===s.id))));
  const candidates=!students.error&&!consents.error?(students.data||[]).filter(s=>s.photo_id&&current.some(c=>c.student_id===s.id)):[];
  const photos=candidates.length?await db.from('stored_objects').select('id,student_id,status,purpose,expires_at').eq('organization_id',org).eq('location_id',location).in('id',candidates.map(s=>s.photo_id)):{data:[],error:null};
  check('reference_photo_with_permission',!photos.error&&Boolean(candidates.some(s=>photos.data?.some(o=>o.id===s.photo_id&&o.student_id===s.id&&o.purpose==='student_photo'&&o.status==='ready'&&Date.parse(o.expires_at)>Date.now()))));
 }
 const authorization=['feature_switch_enabled','release_authorization','organization_review','location_review','bounded_analysis_allowance'];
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
