import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID,createHash} from 'node:crypto';
import sharp from 'sharp';
import {saveSupervisedCapture} from '../src/modules/recognition/supervised.ts';

const object=randomUUID(),key='private/'+randomUUID()+'/'+object;
const photo=()=>sharp({create:{width:720,height:480,channels:3,background:'#345'}}).jpeg().withMetadata({orientation:6}).toBuffer();
const body=(bytes:Uint8Array)=>new Response(new Uint8Array(bytes)).body;
test('capture upload is single purpose, strips metadata and binds the exact stored bytes to the server completion',async()=>{
 const raw=await photo();let stored:Uint8Array|undefined;
 const steps:string[]=[];
 await saveSupervisedCapture(body(raw),raw.length,{
  reserve:async size=>{steps.push('reserve');assert.equal(size,raw.length);return {object_id:object,object_key:key};},
  put:async(k,bytes)=>{steps.push('put');assert.equal(k,key);stored=bytes;},
  finish:async data=>{
   steps.push('finish');assert.ok(stored);assert.equal(data.p_object,object);assert.equal(data.p_bytes,stored.length);
   assert.equal(data.p_hash,createHash('sha256').update(stored).digest('hex'));
   assert.equal(data.p_width,480);assert.equal(data.p_height,720);
   const meta=await sharp(stored).metadata();assert.equal(meta.format,'webp');assert.equal(meta.exif,undefined);
  }
 });
 assert.deepEqual(steps,['reserve','put','finish']);
});
test('rejected reservation, size mismatch, invalid image, object mismatch and failed write cannot finalize',async()=>{
 const raw=await photo();
 for(const reason of ['size','denied','oversize','invalid','wrong-key','store','revoked']){
  let write=false,finish=false;
  await assert.rejects(saveSupervisedCapture(body(reason==='invalid'?Buffer.alloc(raw.length):raw),reason==='size'?raw.length-1:reason==='oversize'?4000001:raw.length,{
   reserve:async()=>reason==='denied'?null:{object_id:object,object_key:reason==='wrong-key'?key+'1':key},
   put:async()=>{write=true;if(reason==='store')throw Error('storage');},
   finish:async()=>{finish=true;if(reason==='revoked')throw Error('consent');},
  }));
  assert.equal(write,['store','revoked'].includes(reason));assert.equal(finish,reason==='revoked');
 }
});
