import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import sharp from 'sharp';
import type {RekognitionClient} from '@aws-sdk/client-rekognition';
import type {STSClient} from '@aws-sdk/client-sts';
import {facialConfig,type FacialConfig} from '../src/modules/recognition/config.ts';
import {rekognition as guardedRekognition,normalizedBox} from '../src/modules/recognition/rekognition.ts';
const config:FacialConfig={accountId:'123456789012',region:'eu-west-1',namespace:'gymindex-local',accessKeyId:'synthetic',secretAccessKey:'synthetic'};
const collection='gymindex-local-'+randomUUID(),face=randomUUID(),student=randomUUID();
const photo=()=>sharp({create:{width:256,height:256,channels:3,background:'#ddd'}}).webp().toBuffer();
// These tests stub the SDK transport. They do not establish provider accuracy or external connectivity.
const sdk=(send:(c:{constructor:{name:string};input:Record<string,unknown>})=>Promise<unknown>)=>({send}) as unknown as RekognitionClient;
const identity=(account=config.accountId)=>({send:async()=>({Account:account})}) as unknown as STSClient;
// Unit tests explicitly authorize the intercepted transport, never external AWS.
const rekognition=(config:FacialConfig,client:RekognitionClient,sts:STSClient)=>guardedRekognition(config,client,sts,async()=>{});
const refs=[{face,student,collection,region:config.region}];

test('hosted workers verify the exact dedicated principal, even within the same account',async()=>{
 for(const env of ['staging','production']){
  const provider=(principal?:string)=>rekognition({...config,namespace:'gymindex-'+env},sdk(async()=>{throw Error('unexpected');}),
   {send:async()=>({Account:config.accountId,Arn:principal})} as unknown as STSClient);
  const arn='arn:aws:iam::'+config.accountId+':user/gymindex-rekognition-';
  await assert.rejects(provider().verify(),/invalid_provider_context/);
  await assert.rejects(provider(arn+(env==='staging'?'production':'staging')).verify(),/invalid_provider_context/);
  await provider(arn+env).verify();
 }
});
test('An unexpected face count stops searches and an empty cohort never sends an image',async()=>{
 const commands:string[]=[];
 const provider=rekognition(config,sdk(async c=>{
  commands.push(c.constructor.name);
  return{FaceDetails:[{BoundingBox:{Left:.1,Top:.1,Width:.2,Height:.3}}]};
 }),identity());
 await assert.rejects(provider.analyse(await photo(),99,async()=>[],1),/no_references/);
 assert.deepEqual(commands,[]);
 await assert.rejects(provider.analyse(await photo(),99,async()=>refs,2),/invalid_photo/);
 assert.deepEqual(commands,['DetectFacesCommand']);
});
test('Ambiguous or out-of-cohort results require a human choice',async()=>{
 const outside={Face:{FaceId:randomUUID()},Similarity:99.8},inside={Face:{FaceId:face},Similarity:99.5};
 let matches=[outside,inside];
 const provider=rekognition(config,sdk(async c=>c.constructor.name==='DetectFacesCommand'
  ?{FaceDetails:[{BoundingBox:{Left:0,Top:0,Width:1,Height:1}}]}
  :{FaceMatches:matches}),identity());
 const analyse=async()=>(await provider.analyse(await photo(),99,async()=>refs,1)).candidates[0];
 assert.equal((await analyse()).student_id,null);
 matches=[outside];assert.equal((await analyse()).student_id,null);
 matches=[inside];assert.equal((await analyse()).student_id,student);
});
test('every paid attempt requires authorization, exhaustion stops searches and deletion still works',async()=>{
 let paid=0,remaining=2,deleted=false;
 const client=sdk(async c=>{
  if(c.constructor.name==='DescribeCollectionCommand')return{CollectionARN:`arn:aws:rekognition:${config.region}:${config.accountId}:collection/${collection}`};
  if(c.constructor.name==='DeleteFacesCommand'){deleted=true;return{DeletedFaces:[face]};}
  paid++;
  if(c.constructor.name==='DetectFacesCommand')return{FaceDetails:[0,.5].map(Left=>({BoundingBox:{Left,Top:.1,Width:.2,Height:.3}}))};
  return{FaceMatches:[]};
 });
 await assert.rejects(guardedRekognition(config,client,identity()).analyse(await photo(),99,async()=>refs),/analysis_paused/);
 assert.equal(paid,0);
 const provider=guardedRekognition(config,client,identity(),async()=>{if(remaining--<=0)throw Error('analysis_paused');});
 await assert.rejects(provider.analyse(await photo(),99,async()=>refs),/analysis_paused/);
 assert.equal(paid,2);
 await provider.remove(collection,randomUUID(),face);assert.equal(deleted,true);assert.equal(paid,2);
});
test('index retries each reserve budget and stop before another billable request when exhausted',async()=>{
 let described=0,indexed=0,remaining=2,reservations=0;
 const provider=guardedRekognition(config,sdk(async c=>{
  if(c.constructor.name==='DescribeCollectionCommand'){
   if(!described++)throw Object.assign(Error('missing'),{name:'ResourceNotFoundException'});
   return{CollectionARN:`arn:aws:rekognition:${config.region}:${config.accountId}:collection/${collection}`};
  }
  if(c.constructor.name==='CreateCollectionCommand')return{};
  if(c.constructor.name==='DetectFacesCommand')return{FaceDetails:[{}]};
  indexed++;throw Object.assign(Error('not propagated'),{name:'AccessDeniedException'});
 }),identity(),async()=>{reservations++;if(remaining--<=0)throw Error('analysis_paused');});
 await assert.rejects(provider.enroll(await photo(),collection,randomUUID(),async()=>{}),/analysis_paused/);
 assert.equal(indexed,1);assert.equal(reservations,3);
});
test('provider configuration fails closed outside the isolated approved environment',()=>{
 const env={FACIAL_RECOGNITION_ENABLED:'true',FACIAL_PROVIDER:'rekognition',APP_ENV:'development',NEXT_PUBLIC_SUPABASE_URL:'http://127.0.0.1:54321',REKOGNITION_ACCOUNT_ID:config.accountId,REKOGNITION_REGION:config.region,REKOGNITION_ACCESS_KEY_ID:'synthetic',REKOGNITION_SECRET_ACCESS_KEY:'synthetic',REKOGNITION_DATA_USE_OPT_OUT_CONFIRMED:'true'};
 assert.deepEqual(facialConfig(env),config);assert.equal(facialConfig({...env,APP_ENV:'production'}),null);assert.equal(facialConfig({...env,NEXT_PUBLIC_SUPABASE_URL:'https://wittvlzhyhxenabconnd.supabase.co'}),null);assert.equal(facialConfig({...env,REKOGNITION_DATA_USE_OPT_OUT_CONFIRMED:''}),null);assert.equal(facialConfig({...env,FACIAL_RECOGNITION_ENABLED:'false'}),null);
});
test('enrollment verifies context, converts WebP to JPEG and rejects a group portrait',async()=>{
 let count=1;const commands:string[]=[];
 const provider=rekognition(config,sdk(async c=>{commands.push(c.constructor.name);if(c.constructor.name==='DescribeCollectionCommand')return{CollectionARN:`arn:aws:rekognition:${config.region}:${config.accountId}:collection/${collection}`};if(c.constructor.name==='DetectFacesCommand'){const image=c.input.Image as {Bytes:Uint8Array};assert.equal((await sharp(image.Bytes).metadata()).format,'jpeg');return{FaceDetails:Array.from({length:count},()=>({}))};}return{FaceRecords:[{Face:{FaceId:face}}],FaceModelVersion:'test'};}),identity());
 await provider.verify();assert.equal((await provider.enroll(await photo(),collection,randomUUID(),async()=>{})).face,face);count=2;
 await assert.rejects(provider.enroll(await photo(),collection,randomUUID(),async()=>{}),/single_face_required/);assert.equal(commands.filter(n=>n==='IndexFacesCommand').length,1);
 await assert.rejects(rekognition(config,sdk(async()=>({})),identity('000000000000')).verify(),/invalid_provider_context/);
});
test('new collections carry the required environment tags and concurrent creation is verified',async()=>{
 for(const namespace of ['gymindex-local','gymindex-staging','gymindex-production'])for(const concurrent of [false,true]){
  const cfg={...config,namespace},id=namespace+'-'+randomUUID();let described=0,created=0,indexed=0;
  const provider=rekognition(cfg,sdk(async c=>{
   if(c.constructor.name==='DescribeCollectionCommand'){
    if(++described===1)throw Object.assign(Error('missing'),{name:'ResourceNotFoundException'});
    return{CollectionARN:`arn:aws:rekognition:${cfg.region}:${cfg.accountId}:collection/${id}`};
   }
   if(c.constructor.name==='CreateCollectionCommand'){
    created++;assert.deepEqual(c.input,{CollectionId:id,Tags:{Project:'gymindex',Environment:namespace.slice('gymindex-'.length)}});
    if(concurrent)throw Object.assign(Error('created concurrently'),{name:'ResourceAlreadyExistsException'});
    return{};
   }
   if(c.constructor.name==='DetectFacesCommand')return{FaceDetails:[{}]};
   indexed++;return{FaceRecords:[{Face:{FaceId:face}}]};
  }),identity());
  await provider.enroll(await photo(),id,randomUUID(),async()=>{});
  assert.equal(created,1);assert.equal(described,2);assert.equal(indexed,1);
 }
});

test('collection creation failures and a mismatched ARN never send an image',async()=>{
 for(const failure of ['AccessDeniedException','wrong-account']){
  let described=0;const commands:string[]=[];
  const provider=rekognition(config,sdk(async c=>{
   commands.push(c.constructor.name);
   if(c.constructor.name==='DescribeCollectionCommand'){
    if(++described===1)throw Object.assign(Error('missing'),{name:'ResourceNotFoundException'});
    return{CollectionARN:`arn:aws:rekognition:${config.region}:000000000000:collection/${collection}`};
   }
   if(failure==='AccessDeniedException')throw Object.assign(Error('access denied'),{name:failure});
   throw Object.assign(Error('created concurrently'),{name:'ResourceAlreadyExistsException'});
  }),identity());
  await assert.rejects(provider.enroll(await photo(),collection,randomUUID(),async()=>{}),failure==='wrong-account'?/invalid_provider_context/:/access denied/);
  assert.ok(commands.every(c=>c==='DescribeCollectionCommand'||c==='CreateCollectionCommand'));
 }
});

test('each detected face is searched, unknowns remain unknown and duplicate suggestions are all cleared',async()=>{
 let search=0,authorizations=0;
 const provider=rekognition(config,sdk(async c=>{if(c.constructor.name==='DetectFacesCommand')return{FaceDetails:[0,.3,.6].map(Left=>({BoundingBox:{Left,Top:.1,Width:.2,Height:.3}}))};search++;return{FaceMatches:search===3?[]:[{Face:{FaceId:face},Similarity:99.5}],FaceModelVersion:'test'};}),identity());
 const result=await provider.analyse(await photo(),99,async()=>{authorizations++;return refs;});assert.equal(search,3);assert.equal(authorizations,4);assert.deepEqual(result.candidates.map(c=>c.student_id),[null,null,null]);assert.equal(result.candidates[2].box.length,4);
 assert.throws(()=>normalizedBox({Left:0,Top:0,Width:-1,Height:1}),/invalid_photo/);
});
test('revocation between face searches stops processing and deletion checks partial failures',async()=>{
 let checks=0,calls=0;const provider=rekognition(config,sdk(async()=>{calls++;return{FaceDetails:[{BoundingBox:{Left:0,Top:0,Width:1,Height:1}}]};}),identity());
 await assert.rejects(provider.analyse(await photo(),99,async()=>{if(++checks===2)throw Error('withdrawn');return refs;}),/withdrawn/);assert.equal(calls,1);
 let deleted:unknown;const remover=rekognition(config,sdk(async c=>{if(c.constructor.name==='DescribeCollectionCommand')return{CollectionARN:`arn:aws:rekognition:${config.region}:${config.accountId}:collection/${collection}`};if(c.constructor.name==='ListFacesCommand')return{Faces:[{FaceId:face,ExternalImageId:'reference'}]};deleted=c.input.FaceIds;return{UnsuccessfulFaceDeletions:[{FaceId:face}]};}),identity());
 await assert.rejects(remover.remove(collection,'reference',null),/deletion_incomplete/);assert.deepEqual(deleted,[face]);
});

test('a lost deletion acknowledgement is resolved only by verifying absence in the same collection',async()=>{
 let present=false,verified=0;
 const provider=rekognition(config,sdk(async c=>{
  if(c.constructor.name==='DescribeCollectionCommand')return{CollectionARN:`arn:aws:rekognition:${config.region}:${config.accountId}:collection/${collection}`};
  if(c.constructor.name==='DeleteFacesCommand')return{DeletedFaces:[],UnsuccessfulFaceDeletions:[{FaceId:face,Reasons:['FACE_NOT_FOUND']}]};
  assert.equal(c.constructor.name,'ListFacesCommand');assert.deepEqual(c.input.FaceIds,[face]);verified++;return{Faces:present?[{FaceId:face}]:[]};
 }),identity());
 await provider.remove(collection,'reference',face);assert.equal(verified,1);present=true;
 await assert.rejects(provider.remove(collection,'reference',face),/deletion_incomplete/);
});

test('new collection propagation retries only confirmed denials and rechecks consent',async()=>{
 for(const revoked of [false,true]){
  let described=0,indexed=0,checks=0;
  const provider=rekognition(config,sdk(async c=>{
   if(c.constructor.name==='DescribeCollectionCommand'){
    if(++described===1)throw Object.assign(Error('missing'),{name:'ResourceNotFoundException'});
    return{CollectionARN:`arn:aws:rekognition:${config.region}:${config.accountId}:collection/${collection}`};
   }
   if(c.constructor.name==='CreateCollectionCommand')return{};
   if(c.constructor.name==='DetectFacesCommand')return{FaceDetails:[{}]};
   if(++indexed===1)throw Object.assign(Error('tags not yet visible'),{name:'AccessDeniedException'});
   return{FaceRecords:[{Face:{FaceId:face}}]};
  }),identity());
  const run=()=>provider.enroll(photoBytes,collection,randomUUID(),async()=>{checks++;if(revoked&&indexed)throw Error('withdrawn');});
  const photoBytes=await photo();
  if(revoked){await assert.rejects(run(),/withdrawn/);assert.equal(indexed,1);}
  else{assert.equal((await run()).face,face);assert.equal(indexed,2);}
  assert.ok(checks>=4);
 }
});

test('an existing collection denial or uncertain indexing result is never retried',async()=>{
 for(const failure of ['AccessDeniedException','TimeoutError']){
  let indexed=0;const provider=rekognition(config,sdk(async c=>{
   if(c.constructor.name==='DescribeCollectionCommand')return{CollectionARN:`arn:aws:rekognition:${config.region}:${config.accountId}:collection/${collection}`};
   if(c.constructor.name==='DetectFacesCommand')return{FaceDetails:[{}]};
   indexed++;throw Object.assign(Error('index failed'),{name:failure});
  }),identity());
  await assert.rejects(provider.enroll(await photo(),collection,randomUUID(),async()=>{}),/index failed/);assert.equal(indexed,1);
 }
});

test('a missing collection description alone cannot acknowledge deletion',async()=>{
 for(const actuallyMissing of [false,true]){
  let listed=0;const provider=rekognition(config,sdk(async c=>{
   if(c.constructor.name==='DescribeCollectionCommand')throw Object.assign(Error('not visible'),{name:'ResourceNotFoundException'});
   assert.equal(c.constructor.name,'ListFacesCommand');listed++;
   if(actuallyMissing)throw Object.assign(Error('missing'),{name:'ResourceNotFoundException'});
   return{Faces:[{FaceId:face,ExternalImageId:'reference'}]};
  }),identity());
  if(actuallyMissing)await provider.remove(collection,'reference',face);
  else await assert.rejects(provider.remove(collection,'reference',face),/deletion_incomplete/);
  assert.equal(listed,1);
 }
});

test('new collection denials have a fixed retry ceiling and metadata is verified after propagation',async()=>{
 let described=0,indexed=0;
 const provider=rekognition(config,sdk(async c=>{
  if(c.constructor.name==='DescribeCollectionCommand'){
   if(++described<=2)throw Object.assign(Error('not visible yet'),{name:'ResourceNotFoundException'});
   return{CollectionARN:`arn:aws:rekognition:${config.region}:${config.accountId}:collection/${collection}`};
  }
  if(c.constructor.name==='CreateCollectionCommand')return{};
  if(c.constructor.name==='DetectFacesCommand')return{FaceDetails:[{}]};
  indexed++;throw Object.assign(Error('persistent denial'),{name:'AccessDeniedException'});
 }),identity());
 await assert.rejects(provider.enroll(await photo(),collection,randomUUID(),async()=>{}),/persistent denial/);
 assert.equal(described,3);assert.equal(indexed,4);
});
