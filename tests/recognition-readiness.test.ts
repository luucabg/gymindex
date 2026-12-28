import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {checkRecognitionInstallation,recognitionReadiness} from '../scripts/check-recognition-readiness.mjs';
import {recognitionStatus,facialConfig,facialProductionRelease,productionFacialCandidateReady} from '../src/modules/recognition/config.ts';

const location='12345678-1234-1234-1234-123456789abc',org='12345678-1234-1234-1234-123456789def';
const env={APP_ENV:'staging',APP_URL:'https://staging.gymindex.app',NEXT_PUBLIC_SUPABASE_URL:'https://qvwxeownfajlfqtkrdtr.supabase.co',SUPABASE_SECRET_KEY:'synthetic-secret',CRON_SECRET:'s'.repeat(40),FACIAL_RECOGNITION_ENABLED:'true',FACIAL_PROVIDER:'rekognition',REKOGNITION_ACCOUNT_ID:'123456789012',REKOGNITION_REGION:'eu-central-1',REKOGNITION_ACCESS_KEY_ID:'synthetic-key',REKOGNITION_SECRET_ACCESS_KEY:'synthetic-aws-secret',REKOGNITION_DATA_USE_OPT_OUT_CONFIRMED:'true',OBJECT_STORAGE_PROVIDER:'r2',R2_ENDPOINT:'https://'+'a'.repeat(32)+'.eu.r2.cloudflarestorage.com',R2_BUCKET_NAME:'synthetic-private',R2_ACCESS_KEY_ID:'synthetic-r2-key',R2_SECRET_ACCESS_KEY:'synthetic-r2-secret'};
const rows=()=>({locations:{id:location,organization_id:org,active:true},recognition_settings:{enabled:true,provider:'rekognition',reviewed_at:new Date().toISOString()},recognition_locations:{enabled:true,reviewed_at:new Date().toISOString(),match_threshold:99,analysis_remaining:20,analysis_expires_at:new Date(Date.now()+3600000).toISOString()},biometric_policies:[{id:'policy',country_code:'ES',controller_name:'Academia ficticia',controller_address:'Dirección ficticia',contact_email:'privacy@example.test'}],students:[{id:'student',photo_id:'photo'}],biometric_consents:[{student_id:'student',policy_id:'policy',revoked_at:null,valid_until:null,expires_at:null}],stored_objects:[{id:'photo',student_id:'student',purpose:'student_photo',status:'ready',expires_at:new Date(Date.now()+3600000).toISOString()}]});
function database(data:Record<string,unknown>){
 const reads:string[]=[];
 return{reads,from(table:string){reads.push(table);const result={data:data[table],error:null};const builder={select(){return builder;},eq(){return builder;},is(){return builder;},in(){return builder;},maybeSingle:async()=>result,then(resolve:(v:unknown)=>unknown){return Promise.resolve(result).then(resolve);}};return builder;}};
}
const identity=async()=>({Account:env.REKOGNITION_ACCOUNT_ID,Arn:`arn:aws:iam::${env.REKOGNITION_ACCOUNT_ID}:user/gymindex-rekognition-staging`,$metadata:{}});

test('recognition audit rejects another installation or malformed location before any external read',async()=>{
 for(const patch of [{APP_URL:'https://aimos.pro'},{NEXT_PUBLIC_SUPABASE_URL:'https://other.supabase.co'},{APP_ENV:'production'}])assert.throws(()=>checkRecognitionInstallation({...env,...patch},'staging'),/recognition_installation_mismatch/);
 let calls=0;await assert.rejects(recognitionReadiness({from(){calls++;}},env,'staging','-'.repeat(36),async()=>{calls++;return identity();}),/recognition_location_required/);assert.equal(calls,0);
});

test('photo attendance status follows the selected locations and never implies permission to process a photo',()=>{
 const active={location_id:'a',enabled:true,analysis_expires_at:'2099-01-01T00:00:00Z',analysis_remaining:1};
 const stale={...active,location_id:'b',analysis_expires_at:'2000-01-01T00:00:00Z'};
 assert.equal(recognitionStatus(false,['a'],[active]),'off');
 assert.equal(recognitionStatus(true,['a'],[]),'off');
 assert.equal(recognitionStatus(true,['b'],[active]),'off');
 assert.equal(recognitionStatus(true,['a'],[{...active,enabled:false}]),'off');
 assert.equal(recognitionStatus(true,['a'],[{...active,analysis_remaining:0}]),'paused');
 assert.equal(recognitionStatus(true,['b'],[active,stale]),'paused');
 assert.equal(recognitionStatus(true,['a','b'],[active,stale]),'partial');
 assert.equal(recognitionStatus(true,['a'],[active,stale]),'available');
});
test('read-only staging audit reports configuration without authorizing activation or disclosing secrets',async()=>{
 const db=database(rows()),report=await recognitionReadiness(db,env,'staging',location,identity);
 assert.equal(report.configurationPassed,true);assert.equal(report.activationAllowed,false);assert.equal(db.reads.length,7);
 for(const secret of [env.SUPABASE_SECRET_KEY,env.REKOGNITION_ACCESS_KEY_ID,env.REKOGNITION_SECRET_ACCESS_KEY,env.R2_SECRET_ACCESS_KEY])assert.ok(!JSON.stringify(report).includes(secret));
 assert.ok(report.notVerified.includes('permission_identity_and_group_coverage'));
 const disabled=await recognitionReadiness(database(rows()),{...env,FACIAL_RECOGNITION_ENABLED:'false'},'staging',location,identity);
 assert.equal(disabled.checks.find((c:{id:string})=>c.id==='provider_configuration')?.status,'passed');
 assert.equal(disabled.checks.find((c:{id:string})=>c.id==='feature_switch_enabled')?.status,'blocked');assert.equal(disabled.configurationPassed,false);
 assert.equal(disabled.preparationPassed,true);
 assert.deepEqual(disabled.pending.authorization,['feature_switch_enabled']);
 assert.deepEqual(disabled.pending.participants,[]);
 assert.deepEqual(disabled.pending.preparation,[]);
});
test('revoked, expired or different-policy permissions and an exhausted budget block preparation',async()=>{
 for(const patch of [{revoked_at:new Date().toISOString()},{valid_until:'2020-01-01'},{expires_at:'2020-01-01'},{policy_id:'other-policy'},{student_id:'other-student'}]){
  const data=rows();data.biometric_consents[0]={...data.biometric_consents[0],...patch} as typeof data.biometric_consents[0];data.recognition_locations.analysis_remaining=0;
  const report=await recognitionReadiness(database(data),env,'staging',location,identity);
  assert.equal(report.configurationPassed,false);
  for(const id of ['bounded_analysis_allowance','participants_with_current_permission','reference_photo_with_permission'])assert.equal(report.checks.find((c:{id:string})=>c.id===id)?.status,'blocked');
  assert.equal(report.preparationPassed,true);
  assert.ok(report.pending.authorization.includes('bounded_analysis_allowance'));
  assert.ok(report.pending.participants.includes('participants_with_current_permission'));
 }
});
test('missing location, provider failure and a different AWS principal stay blocked',async()=>{
 const missing=rows();Object.assign(missing,{locations:null});const db=database(missing),report=await recognitionReadiness(db,env,'staging',location,async()=>{throw Error('secret diagnostic');});
 assert.deepEqual(db.reads,['locations']);assert.equal(report.configurationPassed,false);assert.ok(!JSON.stringify(report).includes('secret diagnostic'));
 const wrong=await recognitionReadiness(database(rows()),env,'staging',location,async()=>({Account:env.REKOGNITION_ACCOUNT_ID,Arn:'arn:aws:iam::123456789012:user/other',$metadata:{}}));
 assert.equal(wrong.checks.find((c:{id:string})=>c.id==='dedicated_aws_principal')?.status,'blocked');
});
test('production preparation pins the deployment and keeps real processing locked',async()=>{
 const production={...env,APP_ENV:'production',APP_URL:facialProductionRelease.origin,NEXT_PUBLIC_SUPABASE_URL:facialProductionRelease.database,VERCEL:'1',VERCEL_ENV:'production',VERCEL_PROJECT_ID:facialProductionRelease.project,REKOGNITION_ENVIRONMENT:'production'};
 assert.equal(productionFacialCandidateReady(production),true);assert.equal(facialProductionRelease.enabled,false);assert.equal(facialConfig(production),null);
 for(const patch of [{VERCEL_ENV:'preview'},{VERCEL_PROJECT_ID:'other'},{REKOGNITION_ENVIRONMENT:'staging'},{REKOGNITION_REGION:'us-east-1'},{APP_URL:'https://staging.gymindex.app'},{CRON_SECRET:''}])assert.equal(productionFacialCandidateReady({...production,...patch}),false);
 const report=await recognitionReadiness(database(rows()),production,'production',location,async()=>({Account:env.REKOGNITION_ACCOUNT_ID,Arn:`arn:aws:iam::${env.REKOGNITION_ACCOUNT_ID}:user/gymindex-rekognition-production`,$metadata:{}}));
 assert.equal(report.configurationPassed,false);assert.equal(report.activationAllowed,false);assert.equal(report.checks.find((c:{id:string})=>c.id==='release_authorization')?.status,'blocked');
 assert.equal(report.preparationPassed,true);
 assert.ok(report.pending.authorization.includes('release_authorization'));
});
test('a photo from another student, deleted or expired cannot pass the reference prerequisite',async()=>{
 for(const patch of [{student_id:'other'},{status:'deleted'},{expires_at:'2020-01-01'},{purpose:'class_photo'}]){
  const data=rows();Object.assign(data.stored_objects[0],patch);const report=await recognitionReadiness(database(data),env,'staging',location,identity);
  assert.equal(report.checks.find((c:{id:string})=>c.id==='reference_photo_with_permission')?.status,'blocked');assert.equal(report.configurationPassed,false);
 }
});
test('production IAM preparation grants collection access only to the selected location',()=>{
 const policy=JSON.parse(readFileSync(new URL('../docs/REKOGNITION_PRODUCTION_POLICY.json',import.meta.url),'utf8'));
 for(const statement of policy.Statement){
  const actions=Array.isArray(statement.Action)?statement.Action:[statement.Action];
  assert.ok(!actions.includes('rekognition:CreateCollection')&&!actions.includes('rekognition:TagResource'));
  if(actions.some((a:string)=>['rekognition:IndexFaces','rekognition:SearchFacesByImage','rekognition:DeleteFaces','rekognition:ListFaces','rekognition:DescribeCollection'].includes(a)))assert.equal(statement.Resource,'arn:aws:rekognition:eu-central-1:__AWS_ACCOUNT_ID__:collection/gymindex-production-__LOCATION_ID__');
 }
});
