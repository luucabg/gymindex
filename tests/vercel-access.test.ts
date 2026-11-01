import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {basename,dirname,join,resolve} from 'node:path';
import {vercelAccessToken} from '../scripts/vercel-access.mjs';

function fixture(t:{after:(fn:()=>void)=>void},auth:Record<string,unknown>){
 const dir=mkdtempSync(join(tmpdir(),'gymindex-vercel-')),file=join(dir,'auth.json');
 assert.equal(dirname(dir),resolve(tmpdir()));assert.ok(basename(dir).startsWith('gymindex-vercel-'));
 const save=(value:Record<string,unknown>)=>writeFileSync(file,JSON.stringify(value),{mode:0o600});
 save(auth);t.after(()=>rmSync(dir,{recursive:true,force:true}));return{dir,file,save};
}

test('Vercel operator reuses a current or legacy token without launching the CLI',t=>{
 for(const auth of [{token:'synthetic-current',expiresAt:Date.now()/1000+3600},{token:'synthetic-legacy'}]){
  const f=fixture(t,auth);assert.equal(vercelAccessToken(f.file,'unused',()=>{throw Error('unexpected refresh');}),auth.token);
 }
});

test('expired Vercel session is refreshed by the official CLI and reread before use',t=>{
 const f=fixture(t,{token:'synthetic-expired',refreshToken:'synthetic-refresh',expiresAt:1});let calls=0;
 const token=vercelAccessToken(f.file,'cli.mjs',(command:string,args:string[],options:{stdio:string;env:NodeJS.ProcessEnv;timeout:number})=>{
  calls++;assert.equal(command,process.execPath);assert.deepEqual(args,[resolve('cli.mjs'),'whoami','--global-config',f.dir,'--no-color']);
  assert.equal(options.stdio,'ignore');assert.equal(options.timeout,45000);assert.equal(options.env.VERCEL_TOKEN,undefined);assert.equal(options.env.VERCEL_API_TOKEN,undefined);
  assert.ok(!JSON.stringify(args).includes('synthetic-'));f.save({token:'synthetic-renewed',refreshToken:'synthetic-next-refresh',expiresAt:Date.now()/1000+3600});return{status:0};
 });
 assert.equal(token,'synthetic-renewed');assert.equal(calls,1);
});

test('missing, failed or ineffective Vercel refresh never returns an expired token',t=>{
 const f=fixture(t,{token:'synthetic-expired',refreshToken:'synthetic-refresh',expiresAt:1});
 assert.throws(()=>vercelAccessToken(f.file,undefined),/vercel_session_refresh_required/);
 assert.throws(()=>vercelAccessToken(f.file,'cli.mjs',()=>({status:1})),/vercel_session_refresh_failed/);
 assert.throws(()=>vercelAccessToken(f.file,'cli.mjs',()=>({status:0})),/vercel_session_refresh_failed/);
 f.save({token:'synthetic-expired',expiresAt:1});assert.throws(()=>vercelAccessToken(f.file,'cli.mjs'),/vercel_session_refresh_required/);
});

test('unreadable or malformed Vercel sessions fail without exposing their contents',t=>{
 const f=fixture(t,{token:'synthetic-token',expiresAt:'synthetic-secret'});
 for(const file of [f.file,join(f.dir,'absent.json')])assert.throws(()=>vercelAccessToken(file,'cli.mjs'),{message:'vercel_session_unavailable'});
 writeFileSync(f.file,'{"token":"synthetic-private" invalid');assert.throws(()=>vercelAccessToken(f.file,'cli.mjs'),{message:'vercel_session_unavailable'});
 f.save({token:''});assert.throws(()=>vercelAccessToken(f.file,'cli.mjs'),{message:'vercel_session_unavailable'});
});
