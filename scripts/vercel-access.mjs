// Local operator utility. Refreshes the existing CLI session, never creates a login.
import {readFileSync} from 'node:fs';
import {dirname,resolve} from 'node:path';
import {spawnSync} from 'node:child_process';

/**
 * @param {string} authFile
 * @param {string|undefined} cliFile
 * @param {(command:string,args:string[],options:{env:NodeJS.ProcessEnv,stdio:'ignore',timeout:number})=>{status:number|null}} [run]
 */
export function vercelAccessToken(authFile,cliFile,run=spawnSync){
 const file=resolve(authFile);
 const read=()=>{
  try{
   const auth=JSON.parse(readFileSync(file,'utf8'));
   if(typeof auth.token!=='string'||!auth.token.trim())throw Error();
   if(auth.expiresAt!==undefined&&(typeof auth.expiresAt!=='number'||!Number.isFinite(auth.expiresAt)))throw Error();
   return auth;
  }catch{throw Error('vercel_session_unavailable');}
 };
 let auth=read();
 if(auth.expiresAt!==undefined&&auth.expiresAt<=Date.now()/1000+30){
  if(!auth.refreshToken||!cliFile)throw Error('vercel_session_refresh_required');
  const env={...process.env};delete env.VERCEL_TOKEN;delete env.VERCEL_API_TOKEN;
  const result=run(process.execPath,[resolve(cliFile),'whoami','--global-config',dirname(file),'--no-color'],{env,stdio:'ignore',timeout:45000});
  if(result.status!==0)throw Error('vercel_session_refresh_failed');
  auth=read();
  if(auth.expiresAt===undefined||auth.expiresAt<=Date.now()/1000+30)throw Error('vercel_session_refresh_failed');
 }
 return auth.token;
}
