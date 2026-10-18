import {after,NextRequest} from 'next/server';
import {apiUser,apiError,uuid} from '@/lib/auth/api';
import {facialConfig} from '@/modules/recognition/config';
import {workRecognition} from '@/modules/recognition/worker';
import {systemClient} from '@/lib/db/system';
import {storage,storageConfigured} from '@/lib/storage/runtime';
import {recordOperation} from '@/lib/operations';
export const maxDuration=60;
export async function GET(request:NextRequest){try{
 const {db}=await apiUser(request,false),location=request.nextUrl.searchParams.get('location')||'';if(!uuid(location))throw Error('invalid_location');
 const result=await db.rpc('recognition_roster',{p_location:location,p_search:(request.nextUrl.searchParams.get('q')||'').slice(0,80)});if(result.error)throw Error('roster_unavailable');
 return Response.json(result.data,{headers:{'Cache-Control':'private, no-store'}});
}catch(error){return apiError(error);}}
export async function POST(request:NextRequest){try{
 const {db}=await apiUser(request),config=facialConfig();if(!config||!storageConfigured())throw Error('recognition_not_configured');
 const raw=await request.text();if(raw.length>1000)throw Error('invalid_request');const input=JSON.parse(raw) as {kind:string;id:string;confirmed?:boolean};if(!uuid(input.id||''))throw Error('invalid_request');
 const result=input.kind==='enroll'?await db.rpc('request_face_enrollment',{p_student:input.id}):input.kind==='class'?await db.rpc('queue_class_recognition',{p_object:input.id,p_confirmed:input.confirmed===true}):null;
 if(!result||result.error)throw Error('recognition_rejected');
 after(async()=>{const worker=systemClient();try{const run=await workRecognition(worker,storage(),config);await recordOperation(worker,'recognition',{processed:run.processed,failed:Number(run.failed)});}catch{await recordOperation(worker,'recognition',{processed:0,failed:1,error:'recognition_worker_failed'}).catch(()=>{});}});
 return Response.json({id:result.data},{status:202,headers:{'Cache-Control':'private, no-store'}});
}catch(error){return apiError(error);}}
