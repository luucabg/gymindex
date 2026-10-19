import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {releaseChecks,verifyRelease} from '../scripts/verify-release.mjs';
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
 assert.match(readFileSync('.github/workflows/verify.yml','utf8'),/run: node scripts\/verify-release.mjs/);
});
