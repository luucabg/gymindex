import {test} from "node:test";
import assert from "node:assert/strict";
import {mkdtemp,rm} from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import sharp from "sharp";
import {objectStore,safeObjectPath} from "../src/lib/storage/store.ts";
import {validateImage,boundedBody,MAX_FILE_BYTES} from "../src/lib/storage/validation.ts";

test("private image validation decodes, strips metadata, rejects fake and oversized inputs",async()=>{
 const image=await sharp({create:{width:48,height:32,channels:3,background:"#2946cf"}}).png().toBuffer();
 const validated=await validateImage(image);assert.equal(validated.width,48);assert.equal(validated.mime,"image/webp");
 await assert.rejects(validateImage(Buffer.from('<svg onload="alert(1)"></svg>')));
 await assert.rejects(validateImage(Buffer.alloc(MAX_FILE_BYTES+1)),/invalid_size/);
 await assert.rejects(validateImage(image.subarray(0,32)));
 const stream=new ReadableStream<Uint8Array>({start(controller){controller.enqueue(Buffer.alloc(9));controller.close();}});
 await assert.rejects(boundedBody(stream,8),/invalid_size/);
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
