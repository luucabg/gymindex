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
export function objectStore(config:StoreConfig){
 if(config.provider==="local")return{
  async put(key:string,bytes:Uint8Array){if(bytes.length>MAX_FILE_BYTES)throw new Error("invalid_size");const file=safeObjectPath(config.root,key);await mkdir(path.dirname(file),{recursive:true});await writeFile(file,bytes,{flag:"wx",mode:0o600});},
  async get(key:string){const bytes=await readFile(safeObjectPath(config.root,key));if(bytes.length>MAX_FILE_BYTES)throw new Error("invalid_size");return bytes;},
  async remove(key:string){await unlink(safeObjectPath(config.root,key)).catch((error:NodeJS.ErrnoException)=>{if(error.code!=="ENOENT")throw error;});},
  async putUrl(){return null;},async getUrl(){return null;},
 };
 if(!/^https:\/\/[a-f0-9]{32}\.eu\.r2\.cloudflarestorage\.com\/?$/.test(config.endpoint)||!config.bucket||!config.accessKeyId||!config.secretAccessKey)throw new Error("r2_eu_configuration_required");
 const client=new S3Client({region:"auto",endpoint:config.endpoint,credentials:{accessKeyId:config.accessKeyId,secretAccessKey:config.secretAccessKey}});
 const input=(key:string)=>{safeObjectPath("objects",key);return{Bucket:config.bucket,Key:key};};
 return{
  async put(key:string,bytes:Uint8Array){if(bytes.length>MAX_FILE_BYTES)throw new Error("invalid_size");await client.send(new PutObjectCommand({...input(key),Body:bytes,ContentType:"image/webp",IfNoneMatch:"*"}));},
  async get(key:string){const result=await client.send(new GetObjectCommand({...input(key),Range:`bytes=0-${MAX_FILE_BYTES}`}));const bytes=await result.Body?.transformToByteArray();if(!bytes?.length||bytes.length>MAX_FILE_BYTES)throw new Error("invalid_size");return Buffer.from(bytes);},
  async remove(key:string){await client.send(new DeleteObjectCommand(input(key)));},
  async putUrl(key:string){return getSignedUrl(client,new PutObjectCommand({...input(key),ContentType:"application/octet-stream"}),{expiresIn:120,signableHeaders:new Set(["content-type"])});},
  async getUrl(key:string){return getSignedUrl(client,new GetObjectCommand({...input(key),ResponseContentType:"image/webp",ResponseContentDisposition:"inline"}),{expiresIn:60});},
 };
}
