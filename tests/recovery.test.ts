import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {assertRecoveryTarget,sealRecoverySnapshot,openRecoverySnapshot} from '../scripts/restore-rehearsal-full.mjs';

test('recovery rejects hosted and existing local projects and authenticates encrypted snapshots',()=>{
 const project='gymindex-recovery-target-aabbcc112233';
 assertRecoveryTarget(project,'http://127.0.0.1:56321');
 for(const [name,url] of [['gymindex-local','http://127.0.0.1:56321'],[project,'https://gymindex.app'],[project,'https://staging.gymindex.app'],[project,'http://127.0.0.1:54321'],[project,'http://127.0.0.1:56321/remote']])assert.throws(()=>assertRecoveryTarget(name,url));
 const key=randomBytes(32),value={syntheticOnly:true,secret:'synthetic-recovery-secret',files:[{bytes:'AQID'}]},sealed=sealRecoverySnapshot(value,key);
 assert.equal(sealed.includes(Buffer.from(value.secret)),false);assert.deepEqual(openRecoverySnapshot(sealed,key),value);
 assert.throws(()=>openRecoverySnapshot(sealed,randomBytes(32)));
 const tampered=Buffer.from(sealed);tampered[tampered.length-1]^=1;assert.throws(()=>openRecoverySnapshot(tampered,key));
 assert.throws(()=>openRecoverySnapshot(Buffer.alloc(3),key));
});
