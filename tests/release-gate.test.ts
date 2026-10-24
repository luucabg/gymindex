import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {posix} from 'node:path';
import {releaseChecks,verifyRelease} from '../scripts/verify-release.mjs';
import {canSkipBuild} from '../scripts/ignore-build.mjs';
test('release gate stops at every failed check, so a failed suite cannot reach the build',()=>{
 for(const [failure] of releaseChecks){
  const calls:string[]=[];
  assert.throws(()=>verifyRelease((name:string)=>{calls.push(name);return name===failure?1:0;}),new RegExp('release_check_failed:'+failure));
  assert.deepEqual(calls,releaseChecks.slice(0,releaseChecks.findIndex(([name])=>name===failure)+1).map(([name])=>name));
 }
});
test('Vercel and CI execute the same checkout gate',()=>{
 const config=JSON.parse(readFileSync('vercel.json','utf8'));
 assert.equal(config.buildCommand,'node scripts/verify-release.mjs');
 assert.equal(config.ignoreCommand,'node scripts/ignore-build.mjs');
 const rules=config.git?.deploymentEnabled;
 assert.ok(rules&&typeof rules==='object');
 for(const branch of ['main','codex/square-v4','feature/payments','fix/forms/mobile','preview']){
  const matches=Object.entries(rules).filter(([pattern])=>posix.matchesGlob(branch,pattern));
  const enabled=matches.length===0||matches.some(([,value])=>value===true);
  assert.equal(enabled,branch==='main',`Unexpected automatic deployment for ${branch}`);
 }
 assert.match(readFileSync('.github/workflows/verify.yml','utf8'),/run: node scripts\/verify-release.mjs/);
});

test('documentation skip compares the last successful deployment and never skips tests, missing history or git errors',()=>{
 const sha='a'.repeat(40);
 assert.equal(canSkipBuild(sha,args=>{assert.deepEqual(args,['diff','--name-only','--no-renames','-z',sha,'HEAD','--']);return{status:0,stdout:'README.md\0docs/RELEASE_READINESS.md\0'};}),true);
 for(const file of ['tests/saas-live.test.ts','src/app/page.tsx','vercel.json','docs/fixture.sql','package-lock.json','.github/workflows/verify.yml'])assert.equal(canSkipBuild(sha,()=>({status:0,stdout:'docs/README.md\0'+file+'\0'})),false);
 assert.equal(canSkipBuild('',()=>{throw Error('must not run');}),false);
 assert.equal(canSkipBuild(sha,()=>({status:128,stdout:''})),false);
 assert.equal(canSkipBuild(sha,()=>({status:0,stdout:''})),false);
});
