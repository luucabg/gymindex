import sharp from 'sharp';
import {setTimeout as delay} from 'node:timers/promises';
import {RekognitionClient,CreateCollectionCommand,DescribeCollectionCommand,DetectFacesCommand,IndexFacesCommand,SearchFacesByImageCommand,DeleteFacesCommand,ListFacesCommand} from '@aws-sdk/client-rekognition';
import {STSClient,GetCallerIdentityCommand} from '@aws-sdk/client-sts';
import type {FacialConfig} from './config.ts';
export type FaceBox=[number,number,number,number];
export type FaceReference={face:string;student:string;collection:string;region:string};
export type FaceCandidate={face_index:number;student_id:string|null;confidence:number|null;box:FaceBox};
export function normalizedBox(b:{Left?:number;Top?:number;Width?:number;Height?:number}):FaceBox{
 if(![b.Left,b.Top,b.Width,b.Height].every(v=>typeof v==='number'&&Number.isFinite(v)))throw Error('invalid_photo');
 const left=Math.max(0,b.Left!),top=Math.max(0,b.Top!),right=Math.min(1,b.Left!+b.Width!),bottom=Math.min(1,b.Top!+b.Height!);
 if(right<=left||bottom<=top)throw Error('invalid_photo');return[left,top,right-left,bottom-top];
}
export function discardDuplicateMatches(candidates:FaceCandidate[]){
 const counts=new Map<string,number>();for(const c of candidates)if(c.student_id)counts.set(c.student_id,(counts.get(c.student_id)||0)+1);
 return candidates.map(c=>c.student_id&&(counts.get(c.student_id)||0)>1?{...c,student_id:null,confidence:null}:c);
}
export function rekognition(config:FacialConfig,client=new RekognitionClient({region:config.region,credentials:{accessKeyId:config.accessKeyId,secretAccessKey:config.secretAccessKey},maxAttempts:1}),identity=new STSClient({region:config.region,credentials:{accessKeyId:config.accessKeyId,secretAccessKey:config.secretAccessKey},maxAttempts:1}),beforeAnalysis:()=>Promise<void>=async()=>{throw Error('analysis_paused');}){
 const signal=AbortSignal.timeout(40000);
 const send=<T>(command:T)=>client.send(command as Parameters<RekognitionClient['send']>[0],{abortSignal:signal});
 function collection(id:string){if(!new RegExp('^'+config.namespace+'-[a-f0-9-]{36}$').test(id))throw Error('invalid_provider_context');}
 async function verify(){
  const account=await identity.send(new GetCallerIdentityCommand({}),{abortSignal:signal});
  if(account.Account!==config.accountId)throw Error('invalid_provider_context');
  if(config.namespace==='gymindex-local')return;
  const stage=config.namespace==='gymindex-production'?'production':config.namespace==='gymindex-staging'?'staging':null;
  if(!stage||account.Arn!==`arn:aws:iam::${config.accountId}:user/gymindex-rekognition-${stage}`)throw Error('invalid_provider_context');
 }
 async function describe(id:string){collection(id);const d=await client.send(new DescribeCollectionCommand({CollectionId:id}),{abortSignal:signal});if(d.CollectionARN!==`arn:aws:rekognition:${config.region}:${config.accountId}:collection/${id}`)throw Error('invalid_provider_context');return d;}
 async function image(bytes:Uint8Array){return sharp(bytes,{limitInputPixels:24_000_000}).rotate().flatten({background:'#fff'}).jpeg({quality:92}).toBuffer();}
 async function afterCreation<T>(operation:()=>Promise<T>,retryable:string[]):Promise<T>{
  for(let attempt=0;;attempt++){
   try{return await operation();}
   catch(error){
    if(!(error instanceof Error)||!retryable.includes(error.name)||attempt>=3)throw error;
    // Resource metadata and ABAC tags may propagate after CreateCollection succeeds.
    await delay([250,750,1500][attempt],undefined,{signal});
   }
  }
 }
 return{
  verify,
  async enroll(bytes:Uint8Array,id:string,referenceId:string,authorize:()=>Promise<void>){
   collection(id);if(!/^[a-f0-9-]{36}$/.test(referenceId))throw Error('invalid_reference');await authorize();
   let newlyCreated=false;
   try{await describe(id);}catch(error){
    if(!(error instanceof Error)||error.name!=='ResourceNotFoundException')throw error;
    try{await send(new CreateCollectionCommand({CollectionId:id,Tags:{Project:'gymindex',Environment:config.namespace.slice('gymindex-'.length)}}));}
    catch(createError){if(!(createError instanceof Error)||createError.name!=='ResourceAlreadyExistsException')throw createError;}
    // Another enrollment may create the collection first; always verify its ARN.
    await afterCreation(()=>describe(id),['ResourceNotFoundException']);newlyCreated=true;
   }
   const jpeg=await image(bytes);await authorize();await beforeAnalysis();const faces=await client.send(new DetectFacesCommand({Image:{Bytes:jpeg},Attributes:['DEFAULT']}),{abortSignal:signal});
   if(faces.FaceDetails?.length!==1)throw Error('single_face_required');
   const index=async()=>{await authorize();await beforeAnalysis();return client.send(new IndexFacesCommand({CollectionId:id,Image:{Bytes:jpeg},ExternalImageId:referenceId,MaxFaces:1,QualityFilter:'AUTO',DetectionAttributes:['DEFAULT']}),{abortSignal:signal});};
   const result=await (newlyCreated?afterCreation(index,['AccessDeniedException','ResourceNotFoundException']):index());
   const face=result.FaceRecords?.[0]?.Face?.FaceId;if(result.FaceRecords?.length!==1||!face)throw Error('face_quality');
   return{face,model:result.FaceModelVersion||''};
  },
  async remove(id:string,referenceId:string,faceId:string|null){
   collection(id);try{await describe(id);}catch(error){
    if(!(error instanceof Error)||error.name!=='ResourceNotFoundException')throw error;
    // A newly created collection can briefly be missing from Describe but present in ListFaces.
    try{await client.send(new ListFacesCommand({CollectionId:id,MaxResults:1}),{abortSignal:signal});}
    catch(listError){if(listError instanceof Error&&listError.name==='ResourceNotFoundException')return;throw listError;}
    throw Error('deletion_incomplete');
   }
   const ids:string[]=[];
   if(faceId)ids.push(faceId);
   else{let token:string|undefined;for(let page=0;page<20;page++){
    const result=await client.send(new ListFacesCommand({CollectionId:id,MaxResults:1000,NextToken:token}),{abortSignal:signal});
    ids.push(...(result.Faces||[]).filter(f=>f.ExternalImageId===referenceId&&f.FaceId).map(f=>f.FaceId!));token=result.NextToken;if(!token)break;if(page===19)throw Error('deletion_scan_incomplete');
   }}
   if(ids.length){
    const result=await client.send(new DeleteFacesCommand({CollectionId:id,FaceIds:ids}),{abortSignal:signal});
    if(result.UnsuccessfulFaceDeletions?.some(f=>!f.Reasons?.length||f.Reasons.some(reason=>reason!=='FACE_NOT_FOUND')))throw Error('deletion_incomplete');
    const unconfirmed=ids.filter(id=>!result.DeletedFaces?.includes(id));
    if(unconfirmed.length){
     // A previous deletion may have succeeded before its response was lost.
     const remaining=await client.send(new ListFacesCommand({CollectionId:id,FaceIds:unconfirmed,MaxResults:4096}),{abortSignal:signal});
     if(remaining.Faces?.length||remaining.NextToken)throw Error('deletion_incomplete');
    }
   }
  },
  async analyse(bytes:Uint8Array,threshold:number,authorize:()=>Promise<FaceReference[]>,expectedFaces?:number){
   if(!Number.isFinite(threshold)||threshold<0||threshold>100)throw Error('threshold_required');
   const jpeg=await image(bytes),meta=await sharp(jpeg).metadata();
   if(!(await authorize()).length)throw Error('no_references');
   await beforeAnalysis();
   const result=await client.send(new DetectFacesCommand({Image:{Bytes:jpeg},Attributes:['DEFAULT']}),{abortSignal:signal});
   const faces=result.FaceDetails||[];if(!faces.length)throw Error('no_faces');if(faces.length>50)throw Error('too_many_faces');
   if(expectedFaces!==undefined&&faces.length!==expectedFaces)throw Error('invalid_photo');
   const candidates:FaceCandidate[]=[];let model='';
   for(let i=0;i<faces.length;i++){
    const box=normalizedBox(faces[i].BoundingBox||{}),refs=await authorize();if(!refs.length)throw Error('no_references');
    const id=refs[0].collection;collection(id);if(refs.some(r=>r.collection!==id||r.region!==config.region))throw Error('invalid_provider_context');
    const left=Math.floor(box[0]*meta.width!),top=Math.floor(box[1]*meta.height!),right=Math.min(meta.width!,Math.ceil((box[0]+box[2])*meta.width!)),bottom=Math.min(meta.height!,Math.ceil((box[1]+box[3])*meta.height!));
    const crop=await sharp(jpeg).extract({left,top,width:right-left,height:bottom-top}).jpeg().toBuffer();
    await beforeAnalysis();
    let matches;try{matches=await client.send(new SearchFacesByImageCommand({CollectionId:id,Image:{Bytes:crop},FaceMatchThreshold:threshold,MaxFaces:2,QualityFilter:'AUTO'}),{abortSignal:signal});}
    catch(error){if(!(error instanceof Error)||error.name!=='InvalidParameterException')throw error;}
    model=matches?.FaceModelVersion||model;
    const options=matches?.FaceMatches||[],best=options[0];
    // Multiple candidates above threshold and out-of-cohort hits require human review.
    const student=options.length===1?refs.find(r=>r.face===best.Face?.FaceId)?.student:null;
    candidates.push({face_index:i,student_id:student||null,confidence:student?best!.Similarity??null:null,box});
   }
   return{candidates:discardDuplicateMatches(candidates),model};
  }
 };
}
