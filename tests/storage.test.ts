import {test} from "node:test";
import assert from "node:assert/strict";
import {mkdtemp,rm} from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import sharp from "sharp";
import {objectStore,safeObjectPath,storageConfig} from "../src/lib/storage/store.ts";
import {validateImage,boundedBody,MAX_FILE_BYTES} from "../src/lib/storage/validation.ts";

test('hosted storage cannot silently fall back to a temporary filesystem',()=>{
 const local={OBJECT_STORAGE_PROVIDER:'local',APP_ENV:'development',NODE_ENV:'production'} as const;
 assert.equal(storageConfig(local)?.provider,'local');
 assert.equal(storageConfig({...local,VERCEL:'1'}),null);
 assert.equal(storageConfig({...local,APP_ENV:'staging'}),null);
 const r2={OBJECT_STORAGE_PROVIDER:'r2',R2_ENDPOINT:`https://${'a'.repeat(32)}.eu.r2.cloudflarestorage.com`,R2_BUCKET_NAME:'synthetic',R2_ACCESS_KEY_ID:'synthetic',R2_SECRET_ACCESS_KEY:'synthetic',VERCEL:'1'};
 assert.equal(storageConfig(r2)?.provider,'r2');
 assert.equal(storageConfig({...r2,R2_ENDPOINT:r2.R2_ENDPOINT.replace('.eu.','.')}),null);
 assert.equal(storageConfig({...r2,R2_SECRET_ACCESS_KEY:''}),null);
});

test("private image validation decodes, strips metadata, rejects fake and oversized inputs",async()=>{
 const image=await sharp({create:{width:48,height:32,channels:3,background:"#2946cf"}}).png().toBuffer();
 const validated=await validateImage(image);assert.equal(validated.width,48);assert.equal(validated.mime,"image/webp");
 const rotated=await validateImage(await sharp(image).jpeg().withMetadata({orientation:6}).toBuffer());
 assert.equal(rotated.width,32);assert.equal(rotated.height,48);
 assert.equal((await sharp(rotated.bytes).metadata()).exif,undefined);
 await assert.rejects(validateImage(Buffer.from('<svg onload="alert(1)"></svg>')));
 await assert.rejects(validateImage(Buffer.alloc(MAX_FILE_BYTES+1)),/invalid_size/);
 await assert.rejects(validateImage(image.subarray(0,32)));
 const stream=new ReadableStream<Uint8Array>({start(controller){controller.enqueue(Buffer.alloc(9));controller.close();}});
 await assert.rejects(boundedBody(stream,8),/invalid_size/);
});
test('R2 upload signatures bind the reserved size and content type',async()=>{
 const store=objectStore({provider:'r2',endpoint:`https://${'a'.repeat(32)}.eu.r2.cloudflarestorage.com`,bucket:'synthetic',accessKeyId:'synthetic',secretAccessKey:'synthetic'});
 const key=`staging/${crypto.randomUUID()}/${crypto.randomUUID()}`;
 const url=await store.putUrl(key,128);assert.ok(url);
 const signed=new URL(url);
 assert.equal(signed.searchParams.get('X-Amz-SignedHeaders'),'content-length;content-type;host');
 assert.equal(signed.searchParams.get('X-Amz-Expires'),'120');
 const createdAt=new Date(Date.now()-60000), anchored=new URL((await store.putUrl(key,128,createdAt))!);
 assert.equal(anchored.searchParams.get('X-Amz-Date'),createdAt.toISOString().replace(/[:-]|\.\d{3}/g,''));
 await assert.rejects(store.putUrl(key,128,new Date(Date.now()-121000)),/upload_window_expired/);
 await assert.rejects(store.putUrl(key,MAX_FILE_BYTES+1),/invalid_size/);
 await assert.rejects(store.putUrl(key,0),/invalid_size/);
});
test('profile images are small, square, metadata-free, and privately cacheable',async()=>{
 const input=await sharp({create:{width:1600,height:800,channels:3,background:'#295174'}}).jpeg().withMetadata({orientation:6}).toBuffer();
 const result=await validateImage(input,true),meta=await sharp(result.bytes).metadata();
 assert.equal(result.width,256);assert.equal(result.height,256);assert.ok(result.bytes.length<=65536);
 assert.equal(meta.exif,undefined);assert.equal(meta.format,'webp');
 const store=objectStore({provider:'r2',endpoint:`https://${'a'.repeat(32)}.eu.r2.cloudflarestorage.com`,bucket:'synthetic',accessKeyId:'synthetic',secretAccessKey:'synthetic'});
 const url=new URL((await store.getUrl(`private/${crypto.randomUUID()}/${crypto.randomUUID()}`,true))!);
 assert.equal(url.searchParams.get('response-cache-control'),'private, max-age=300');
 assert.equal(url.searchParams.get('X-Amz-Expires'),'600');
});

test('student portraits fill the square while logos retain transparent margins',async()=>{
 const input=await sharp({create:{width:1200,height:600,channels:3,background:'#426b72'}}).jpeg().toBuffer();
 const portrait=await validateImage(input,true,'cover'),logo=await validateImage(input,true);
 const pixels=async(bytes:Uint8Array)=>(await sharp(bytes).ensureAlpha().raw().toBuffer())[3];
 assert.equal(await pixels(portrait.bytes),255);
 assert.equal(await pixels(logo.bytes),0);
 assert.equal(portrait.width,256);assert.equal(portrait.height,256);assert.ok(portrait.bytes.length<=65536);
});
test("local private objects cannot overwrite validated bytes or escape the storage root",async()=>{
 const root=await mkdtemp(path.join(os.tmpdir(),"gymindex-storage-"));try{
 const store=objectStore({provider:"local",root});const key=`private/${crypto.randomUUID()}/${crypto.randomUUID()}`;
 await store.put(key,Buffer.from("synthetic"));assert.equal((await store.get(key)).toString(),"synthetic");
 await assert.rejects(store.put(key,Buffer.from("replacement")),/EEXIST/);
 assert.throws(()=>safeObjectPath(root,"../../secret"),/invalid_object_key/);
 await store.remove(key);await assert.rejects(store.get(key),/ENOENT/);
 }finally{const target=path.resolve(root);assert.equal(path.dirname(target),path.resolve(os.tmpdir()));assert.ok(path.basename(target).startsWith("gymindex-storage-"));await rm(target,{recursive:true});}
});
