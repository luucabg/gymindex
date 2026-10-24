import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes,randomUUID,createHash} from 'node:crypto';
import {assertRecoveryTarget,sealRecoverySnapshot,openRecoverySnapshot} from '../scripts/restore-rehearsal-full.mjs';
import {assertHostedRecoveryTarget,validateHostedRecoveryRows,hostedRecoverySource,recoveryTotp,hostedRecoverySql,hostedRecoveryFiles} from '../scripts/prepare-hosted-recovery.mjs';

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

test('hosted recovery never restores files that expired after the backup and authenticates active bytes',()=>{
 const now=Date.parse('2026-10-25T12:00:00Z'),bytes=Buffer.from('synthetic-image'),id=randomUUID(),org=randomUUID();
 const accounts=[0,1].map((_,i)=>({user:randomUUID(),org:i?randomUUID():org,location:randomUUID(),student:randomUUID(),email:'recovery-'+randomUUID()+'@example.test'}));
 const file={id,org,key:`private/${org}/${id}`,expired:false,bytes:bytes.toString('base64'),hash:createHash('sha256').update(bytes).digest('hex')};
 const object={id,organization_id:org,final_key:file.key,status:'ready',bytes:bytes.length,expires_at:'2026-10-25T12:00:01Z'};
 const snapshot={kind:'hosted-synthetic-recovery',sourceRef:hostedRecoverySource,syntheticOnly:true,accounts,files:[file],tables:[{name:'public.stored_objects',rows:[object]}]};
 assert.deepEqual(hostedRecoveryFiles(snapshot,now),[file]);
 for(const expires_at of ['2026-10-24T12:00:00Z','2026-10-25T12:00:00Z'])assert.deepEqual(hostedRecoveryFiles({...snapshot,tables:[{name:'public.stored_objects',rows:[{...object,expires_at}]}]},now),[]);
 for(const expires_at of [null,'infinity'])assert.deepEqual(hostedRecoveryFiles({...snapshot,tables:[{name:'public.stored_objects',rows:[{...object,expires_at}]}]},now),[file]);
 for(const patch of [{expires_at:'invalid'},{final_key:'private/foreign/key'},{organization_id:randomUUID()},{bytes:bytes.length+1}])assert.throws(()=>hostedRecoveryFiles({...snapshot,tables:[{name:'public.stored_objects',rows:[{...object,...patch}]}]},now));
 assert.throws(()=>hostedRecoveryFiles({...snapshot,files:[{...file,bytes:Buffer.from('corrupt').toString('base64')}]},now));
 assert.deepEqual(hostedRecoveryFiles({...snapshot,tables:[{name:'public.stored_objects',rows:[{...object,status:'deleted'}]}]},now),[]);
 assert.throws(()=>hostedRecoveryFiles({...snapshot,tables:[]},now));
 assert.throws(()=>hostedRecoveryFiles(snapshot,NaN));
});

test('hosted recovery rejects existing projects, foreign rows and expired bytes before restoration',()=>{
 const project={id:'abcdefghijklmnopqrst',name:'gymindex-recovery-aabbccdd',status:'ACTIVE_HEALTHY',region:'eu-central-1'},target={ref:project.id,name:project.name,origin:'https://gymindex-recovery-aabbccdd.vercel.app',syntheticOnly:true,quarantine:true};
 assertHostedRecoveryTarget(target,project);
 for(const patch of [{ref:hostedRecoverySource},{ref:'wittvlzhyhxenabconnd'},{syntheticOnly:false},{quarantine:false},{origin:'https://staging.gymindex.app'},{origin:target.origin+'/?key=test'},{origin:'http://'+new URL(target.origin).host},{name:'gymindex-staging'}])assert.throws(()=>assertHostedRecoveryTarget({...target,...patch},project));
 assert.throws(()=>assertHostedRecoveryTarget(target,{...project,status:'PAUSED'}));
 assert.throws(()=>assertHostedRecoveryTarget(target,{...project,id:'zbcdefghijklmnopqrst'}));
 const accounts=[0,1].map(()=>({user:randomUUID(),org:randomUUID(),location:randomUUID(),student:randomUUID(),email:'recovery-'+randomUUID()+'@example.test'})),id=randomUUID(),a=accounts[0];
 const s={kind:'hosted-synthetic-recovery',sourceRef:hostedRecoverySource,syntheticOnly:true,accounts,tables:[{name:'auth.users',rows:[{id:a.user,email:a.email}]},{name:'public.students',rows:[{organization_id:a.org}]}],files:[{id,org:a.org,key:`private/${a.org}/${id}`,expired:true,bytes:null}]};
 validateHostedRecoveryRows(s);
 for(const changed of [{...s,sourceRef:'wittvlzhyhxenabconnd'},{...s,tables:[{name:'public.students',rows:[{organization_id:randomUUID()}]}]},{...s,files:[{...s.files[0],bytes:'expired-content'}]},{...s,tables:[{name:'auth.users',rows:[{id:a.user,email:'unrelated@example.test'}]}]}])assert.throws(()=>validateHostedRecoveryRows(changed));
 assert.throws(()=>hostedRecoverySql({...s,schema:'select 1;',schemaHash:'0'.repeat(64)}));
 assert.equal(recoveryTotp('GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ',59000),'287082');
});
