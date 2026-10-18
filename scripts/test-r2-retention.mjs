// Explicit external test: isolated PostgreSQL fixtures and tiny synthetic R2 objects.
// No hosted database, real photos, bucket listings or broad prefix deletions.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {parseEnv} from 'node:util';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import sharp from 'sharp';
import {database,identity,asUser,createOrg,location} from '../tests/db/harness.ts';
import {storageConfig,objectStore} from '../src/lib/storage/store.ts';
import {cleanupExpiredFiles} from '../src/lib/storage/cleanup.ts';

const args=process.argv.slice(2),envFiles=args.filter(a=>a.startsWith('--env=')).map(a=>a.slice(6));
const bucket=args.find(a=>a.startsWith('--bucket='))?.slice(9);
assert.ok(envFiles.length&&bucket,'Explicit --env=<ignored file> and --bucket=<authorized bucket> required');
const env={OBJECT_STORAGE_PROVIDER:'r2'};
for(const file of envFiles)for(const [key,value] of Object.entries(parseEnv(readFileSync(file,'utf8'))))if(value&&key.startsWith('R2_'))env[key]=value;
const config=storageConfig(env);assert.equal(config?.provider,'r2');assert.equal(config.bucket,bucket);
const store=objectStore(config),db=await database(),keys=new Set();
const report={startedAt:new Date().toISOString(),bucket,externalR2:true,database:'isolated PGlite',simulated:['dates','final notice delivery','one storage failure','interrupted finalization'],checks:[]};
const record=name=>{report.checks.push(name);console.log('PASS: '+name);};
// Real worker and SQL functions; this adapter replaces only the PostgREST transport.
const client={rpc:async(name,args)=>{try{const result=await db.query(`select * from public.${name}(${Object.keys(args).map((key,i)=>`${key}=>$${i+1}`).join(',')})`,Object.values(args));return{error:null,data:name==='claim_expired_files'?result.rows:result.rows[0][name]};}catch(error){return{error,data:null};}}};
const missing=async key=>{try{await store.get(key);return false;}catch(error){if(error.$metadata?.httpStatusCode===404)return true;throw error;}};
const bytes=await sharp({create:{width:32,height:24,channels:3,background:'#2946cf'}}).webp().toBuffer();
const fresh=async name=>{await db.exec('reset role');const owner=await identity(db,`${randomUUID()}@example.test`);await asUser(db,owner);const org=await createOrg(db,name),loc=await location(db,org,'Synthetic location');return{owner,org,loc};};
const reserve=async(actor,purpose='product',session=null)=>{
 await asUser(db,actor.owner);
 const file=(await db.query('select * from public.reserve_file($1,$2,$3,$4,$5)',[actor.org,purpose==='team_logo'?null:actor.loc,session,purpose,bytes.length])).rows[0];
 keys.add(file.staging_key);return file;
};
const write=async(actor,file,complete=true)=>{
 await asUser(db,actor.owner);await db.query('select public.claim_file($1)',[file.id]);await db.exec('reset role');
 const current=(await db.query('select * from public.stored_objects where id=$1',[file.id])).rows[0];
 assert.equal(current.final_key,`private/${actor.org}/${file.id}`);keys.add(current.final_key);
 await store.put(current.staging_key,bytes);await store.put(current.final_key,bytes);
 if(complete)await db.query("select public.complete_file($1,$2,$3,$4,32,24,'image/webp')",[file.id,actor.owner.id,current.final_key,bytes.length]);
 return current;
};
try{
 await db.exec('select public.configure_trial_policy(true)');
 const retained=await fresh('Synthetic retained trial'),closing=await fresh('Synthetic closed trial');
 const retainedFile=await write(retained,await reserve(retained));
 await db.query("update public.trial_retention set trial_ends_at=now()-interval '1 day',delete_after=now()+interval '13 days' where organization_id=$1",[retained.org]);
 const session=randomUUID();await asUser(db,closing.owner);
 await db.query("select public.save_session($1,$2,$3,'Synthetic class','BJJ','2026-10-20T18:00',60,'scheduled')",[closing.org,closing.loc,session]);
 const photo=await write(closing,await reserve(closing,'class_photo',session));
 const duration=(await db.query('select extract(epoch from(expires_at-now())) as seconds from public.stored_objects where id=$1',[photo.id])).rows[0].seconds;
 assert.ok(duration>71*3600&&duration<=72*3600);record('class photograph receives 72-hour retention');
 const interrupted=await write(closing,await reserve(closing),false);
 await db.query("update public.stored_objects set created_at=now()-interval '2 days' where organization_id=$1",[closing.org]);
 await db.query("update public.saas_accounts set trial_ends_at=now()-interval '15 days' where organization_id=$1",[closing.org]);
 await db.query("update public.trial_retention set trial_ends_at=now()-interval '15 days',delete_after=now()-interval '1 day' where organization_id=$1",[closing.org]);
 await db.exec('select public.advance_trial_retention()');
 assert.equal((await db.query('select state from public.trial_retention where organization_id=$1',[closing.org])).rows[0].state,'held');
 assert.deepEqual(await store.get(photo.final_key),bytes);record('missing final notice preserves both rows and R2 bytes');
 const notice=(await db.query("select dedupe_key from public.email_outbox where organization_id=$1 and template='trial_notice'",[closing.org])).rows[0];
 const mail=(await db.query("select * from public.claim_email(p_org=>$1,p_provider=>'local',p_message=>$2)",[closing.org,notice.dedupe_key])).rows[0];
 await db.query("select public.finish_email($1,$2,true,'synthetic-r2-final-notice')",[mail.id,mail.attempts]);
 assert.deepEqual((await db.query('select payload from public.email_outbox where id=$1',[mail.id])).rows[0].payload,{});
 await db.query("update public.email_outbox set sent_at=now()-interval '4 days' where id=$1",[mail.id]);
 await db.exec('select public.advance_trial_retention()');
 assert.equal((await cleanupExpiredFiles(client,store)).processed,0);
 await db.query("update public.stored_objects set expires_at=now()-interval '2 minutes' where organization_id=$1",[closing.org]);
 const fault={remove:async(key,signal)=>{if(key===photo.final_key)throw new Error('injected_storage_failure');return store.remove(key,signal);}};
 const first=await cleanupExpiredFiles(client,fault);assert.equal(first.failed,1);assert.equal(first.removed,1);
 assert.equal(await missing(interrupted.final_key),true);assert.equal(await missing(interrupted.staging_key),true);record('interrupted final upload is tracked and physically deleted');
 assert.equal(await missing(photo.staging_key),true);assert.equal(await missing(photo.final_key),false);
 assert.equal((await db.query('select public.purge_closed_trials() n')).rows[0].n,0);record('partial storage failure blocks academy deletion');
 await db.query("update public.stored_objects set cleanup_retry_at=now()-interval '1 second' where id=$1",[photo.id]);
 const retry=await cleanupExpiredFiles(client,store);assert.equal(retry.removed,1);assert.equal(retry.failed,0);
 assert.equal(await missing(photo.final_key),true);assert.equal((await cleanupExpiredFiles(client,store)).processed,0);
 assert.equal((await db.query('select public.purge_closed_trials() n')).rows[0].n,1);
 assert.equal((await db.query('select public.purge_closed_trials() n')).rows[0].n,0);
 assert.deepEqual(await store.get(retainedFile.final_key),bytes);
 assert.equal((await db.query('select id from public.organizations where id=$1',[retained.org])).rows.length,1);
 record('retry removes expired R2 bytes, purges only the eligible academy and remains idempotent');
 const signed=await store.getUrl(retainedFile.final_key),response=await fetch(signed);
 assert.equal(response.status,200);assert.equal(response.headers.get('cache-control'),'private, no-store');
 assert.ok((await fetch(signed.split('?')[0])).status>=400);record('retained bytes stay private and readable only through authorized access');
 const replay=await reserve(retained),url=await store.putUrl(replay.staging_key,bytes.length,new Date(replay.created_at));
 const upload=()=>fetch(url,{method:'PUT',headers:{'Content-Type':'application/octet-stream'},body:bytes});
 assert.equal((await upload()).status,200);await db.exec('reset role');
 await db.query("update public.stored_objects set expires_at=now()-interval '2 minutes' where id=$1",[replay.id]);
 assert.equal((await cleanupExpiredFiles(client,store)).processed,0);
 assert.equal((await upload()).status,200);record('unexpired upload URL cannot outlive an early cleanup confirmation');
 console.log('Waiting for the real 120-second R2 upload signature to expire.');
 const delay=Math.max(0,new Date(replay.created_at).getTime()+125000-Date.now());
 await new Promise(resolve=>setTimeout(resolve,delay));
 assert.equal((await upload()).status,403);record('R2 rejects the same signed upload after actual expiry');
 // The ten-minute cleanup window is advanced in this isolated database only.
 await db.query("update public.stored_objects set created_at=now()-interval '11 minutes' where id=$1",[replay.id]);
 assert.equal((await cleanupExpiredFiles(client,store)).removed,1);assert.equal(await missing(replay.staging_key),true);
 assert.equal((await upload()).status,403);assert.equal(await missing(replay.staging_key),true);record('deleted object cannot be recreated with the expired URL');
 assert.deepEqual(await store.get(retainedFile.final_key),bytes);record('another academy remains intact through the complete cleanup');
 report.passed=true;
}catch(error){
 process.exitCode=1;report.error={name:error.name,code:error.code,message:error.message};
 console.error('R2 retention check failed:',error.code||error.name);
}finally{
 // Exact generated keys only, including those already deleted during the test.
 for(const key of keys){await store.remove(key);assert.equal(await missing(key),true);}
 await db.close();report.fixtureObjectsRemoved=keys.size;report.finishedAt=new Date().toISOString();
 mkdirSync('.local/r2-release',{recursive:true});writeFileSync('.local/r2-release/external-retention.json',JSON.stringify(report,null,2));
 console.log(JSON.stringify({passed:report.passed===true,checks:report.checks.length,fixtureObjectsRemoved:keys.size}));
}
