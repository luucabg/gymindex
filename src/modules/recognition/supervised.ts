import {createHash} from 'node:crypto';
import {boundedBody,validateImage} from '../../lib/storage/validation.ts';

export const CAPTURE_LIMIT=4_000_000;
type Completion={p_object:string;p_hash:string;p_bytes:number;p_width:number;p_height:number};
type CaptureServices={
 reserve:(size:number)=>Promise<{object_id:string;object_key:string}|null>;
 put:(key:string,bytes:Uint8Array)=>Promise<void>;
 finish:(result:Completion)=>Promise<void>;
};

// Reserve the private destination under the operator's session before reading
// the body. An interrupted or rejected transfer remains on the expiry queue.
export async function saveSupervisedCapture(stream:ReadableStream<Uint8Array>|null,size:number,services:CaptureServices){
 if(!Number.isSafeInteger(size)||size<=0||size>CAPTURE_LIMIT)throw Error('invalid_size');
 const slot=await services.reserve(size);
 if(!slot||!/^private\/[a-f0-9-]{36}\/[a-f0-9-]{36}$/.test(slot.object_key)||!slot.object_key.endsWith('/'+slot.object_id))throw Error('capture_unavailable');
 const raw=await boundedBody(stream,size);
 if(raw.length!==size||raw[0]!==0xff||raw[1]!==0xd8)throw Error('invalid_photo');
 const {bytes,width,height}=await validateImage(raw);
 const hash=createHash('sha256').update(bytes).digest('hex');
 await services.put(slot.object_key,bytes);
 await services.finish({p_object:slot.object_id,p_hash:hash,p_width:width,p_height:height,p_bytes:bytes.length});
}
