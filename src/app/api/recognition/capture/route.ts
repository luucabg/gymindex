import type {NextRequest} from 'next/server';
import {apiUser,apiError,uuid} from '@/lib/auth/api';
import {systemClient} from '@/lib/db/system';
import {storage,storageConfigured} from '@/lib/storage/runtime';
import {facialConfig} from '@/modules/recognition/config';
import {saveSupervisedCapture} from '@/modules/recognition/supervised';

export const maxDuration=30;

export async function POST(request:NextRequest){
 try{
  const {db,user}=await apiUser(request);
  if(!facialConfig()||!storageConfigured())throw Error('recognition_not_configured');
  const permit=request.headers.get('x-capture-permit')||'';
  if(!uuid(permit)||request.headers.get('x-capture-confirmed')!=='true'||request.headers.get('content-type')!=='image/jpeg')throw Error('invalid_capture');
  const size=Number(request.headers.get('x-capture-size'));
  const length=request.headers.get('content-length');
  if(length!==null&&Number(length)!==size)throw Error('invalid_size');
  await saveSupervisedCapture(request.body,size,{
   async reserve(bytes){
    const slot=await db.rpc('reserve_supervised_capture',{p_permit:permit,p_attested:true,p_size:bytes}).single();
    return slot.error?null:slot.data;
   },
   put:(key,bytes)=>storage().put(key,bytes),
   async finish(result){
    const completed=await systemClient().rpc('finish_supervised_capture',{...result,p_actor:user.id});
    if(completed.error)throw Error('capture_unavailable');
   },
  });
  return new Response(null,{status:204,headers:{'Cache-Control':'private, no-store'}});
 }catch(error){return apiError(error);}
}
