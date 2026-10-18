import {mkdir,readFile,writeFile,unlink} from "node:fs/promises";
import path from "node:path";
import {S3Client,PutObjectCommand,GetObjectCommand,DeleteObjectCommand} from "@aws-sdk/client-s3";
import {getSignedUrl} from "@aws-sdk/s3-request-presigner";
import {MAX_FILE_BYTES} from "./validation.ts";

export function safeObjectPath(root:string,key:string){
 if(!/^(staging|private)\/[a-f0-9-]{36}\/[a-f0-9-]{36}$/.test(key))throw new Error("invalid_object_key");
 const resolved=path.resolve(root,key);if(!resolved.startsWith(path.resolve(root)+path.sep))throw new Error("invalid_object_key");return resolved;
}
type StoreConfig={provider:"local";root:string}|{provider:"r2";endpoint:string;bucket:string;accessKeyId:string;secretAccessKey:string};
const r2Endpoint=/^https:\/\/[a-f0-9]{32}\.eu\.r2\.cloudflarestorage\.com\/?$/;
export function storageConfig(env:Partial<NodeJS.ProcessEnv>=process.env):StoreConfig|null{
 if(env.OBJECT_STORAGE_PROVIDER==="local")return !env.VERCEL&&(env.NODE_ENV!=="production"||env.APP_ENV==="development")?{provider:"local",root:env.LOCAL_UPLOAD_DIR||".local-data/uploads"}:null;
 if(env.OBJECT_STORAGE_PROVIDER!=="r2"||!r2Endpoint.test(env.R2_ENDPOINT||"")||!env.R2_BUCKET_NAME||!env.R2_ACCESS_KEY_ID||!env.R2_SECRET_ACCESS_KEY)return null;
 return{provider:"r2",endpoint:env.R2_ENDPOINT!,bucket:env.R2_BUCKET_NAME,accessKeyId:env.R2_ACCESS_KEY_ID,secretAccessKey:env.R2_SECRET_ACCESS_KEY};
}
export function objectStore(config:StoreConfig){
 if(config.provider==="local")return{
  async put(key:string,bytes:Uint8Array){if(bytes.length>MAX_FILE_BYTES)throw new Error("invalid_size");const file=safeObjectPath(config.root,key);await mkdir(path.dirname(file),{recursive:true});await writeFile(file,bytes,{flag:"wx",mode:0o600});},
  async get(key:string){const bytes=await readFile(safeObjectPath(config.root,key));if(bytes.length>MAX_FILE_BYTES)throw new Error("invalid_size");return bytes;},
  async remove(key:string,signal?:AbortSignal){signal?.throwIfAborted();await unlink(safeObjectPath(config.root,key)).catch((error:NodeJS.ErrnoException)=>{if(error.code!=="ENOENT")throw error;});},
  async putUrl(){return null;},async getUrl(){return null;},
 };
 if(!r2Endpoint.test(config.endpoint)||!config.bucket||!config.accessKeyId||!config.secretAccessKey)throw new Error("r2_eu_configuration_required");
 const client=new S3Client({region:"auto",endpoint:config.endpoint,credentials:{accessKeyId:config.accessKeyId,secretAccessKey:config.secretAccessKey}});
 const input=(key:string)=>{safeObjectPath("objects",key);return{Bucket:config.bucket,Key:key};};
 return{
  async put(key:string,bytes:Uint8Array){if(bytes.length>MAX_FILE_BYTES)throw new Error("invalid_size");await client.send(new PutObjectCommand({...input(key),Body:bytes,ContentType:"image/webp",CacheControl:"private, no-store",IfNoneMatch:"*"}),{abortSignal:AbortSignal.timeout(10000)});},
  async get(key:string){const result=await client.send(new GetObjectCommand({...input(key),Range:`bytes=0-${MAX_FILE_BYTES}`}),{abortSignal:AbortSignal.timeout(10000)});const bytes=await result.Body?.transformToByteArray();if(!bytes?.length||bytes.length>MAX_FILE_BYTES)throw new Error("invalid_size");return Buffer.from(bytes);},
  async remove(key:string,signal?:AbortSignal){await client.send(new DeleteObjectCommand(input(key)),{abortSignal:signal});},
  async putUrl(key:string,size:number,createdAt=new Date()){if(!Number.isInteger(size)||size<1||size>MAX_FILE_BYTES)throw new Error("invalid_size");if(!Number.isFinite(createdAt.getTime())||createdAt.getTime()<Date.now()-120000||createdAt.getTime()>Date.now()+30000)throw new Error("upload_window_expired");return getSignedUrl(client,new PutObjectCommand({...input(key),ContentType:"application/octet-stream",ContentLength:size}),{expiresIn:120,signingDate:createdAt,signableHeaders:new Set(["content-type","content-length"])});},
  async getUrl(key:string,profile=false,ttl=60){return getSignedUrl(client,new GetObjectCommand({...input(key),ResponseContentType:"image/webp",ResponseContentDisposition:"inline",ResponseCacheControl:profile?"private, max-age=300":"private, no-store"}),{expiresIn:profile?600:Math.max(1,Math.min(60,ttl))});},
 };
}
