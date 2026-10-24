import {createCipheriv,createDecipheriv,randomBytes} from 'node:crypto';
import type {SquareEnvironment} from './square-environment.ts';

// Keep existing Sandbox ciphertext readable; new real secrets also bind app and environment.
export function squareSecretContext(scope:string,purpose:string,environment:SquareEnvironment,application:string){
 return environment==='sandbox'?scope+':'+purpose:'live:'+application+':'+scope+':'+purpose;
}

function encryptionKey(key:string){
 if(!/^[a-f0-9]{64}$/.test(key))throw new Error('square_encryption_key_missing');
 return Buffer.from(key,'hex');
}
// The association is authenticated too: ciphertext cannot be moved to another seller.
export function sealSquareSecret(value:string,context:string,key:string){
 if(!value||value.length>16384||!context)throw new Error('invalid_square_secret');
 const nonce=randomBytes(12),cipher=createCipheriv('aes-256-gcm',encryptionKey(key),nonce);
 cipher.setAAD(Buffer.from(context));
 const data=Buffer.concat([cipher.update(value,'utf8'),cipher.final()]);
 return ['v1',nonce.toString('base64url'),cipher.getAuthTag().toString('base64url'),data.toString('base64url')].join('.');
}
export function openSquareSecret(value:string,context:string,key:string){
 try{
  const parts=value.split('.');
  if(parts.length!==4||parts[0]!=='v1'||value.length>24000||parts.slice(1).some(p=>!/^[A-Za-z0-9_-]+$/.test(p)))throw new Error();
  const nonce=Buffer.from(parts[1],'base64url'),tag=Buffer.from(parts[2],'base64url');
  if(nonce.length!==12||tag.length!==16)throw new Error();
  const cipher=createDecipheriv('aes-256-gcm',encryptionKey(key),nonce);cipher.setAAD(Buffer.from(context));cipher.setAuthTag(tag);
  return Buffer.concat([cipher.update(Buffer.from(parts[3],'base64url')),cipher.final()]).toString('utf8');
 }catch{throw new Error('square_secret_unavailable');}
}
