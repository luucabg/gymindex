import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {mkdtemp,rm,access} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import type {SupabaseClient} from '@supabase/supabase-js';
import type {Database} from '../../src/lib/db/database.types.ts';
import {database,identity,asUser,createOrg,location} from './harness.ts';
import {cleanupExpiredFiles} from '../../src/lib/storage/cleanup.ts';
import {objectStore,safeObjectPath} from '../../src/lib/storage/store.ts';

test('V5 A01/A02/A04: 45 incidents, all pages, fresh-first, filters, tenant scopes and contact audit',async()=>{
 const db=await database();try{
 const owner=await identity(db,'owner-v5@example.test'),manager=await identity(db,'manager-v5@example.test'),teacher=await identity(db,'teacher-v5@example.test'),outsider=await identity(db,'other-v5@example.test');
 await asUser(db,owner);const org=await createOrg(db,'V5 incident test'),a=await location(db,org,'Location A'),b=await location(db,org,'Location B');
 const ids:string[]=[];
 for(let i=0;i<45;i++){const id=randomUUID();ids.push(id);await db.query("select public.save_student($1,$2,$3,$4,'BJJ','',true)",[org,i<30?a:b,id,`Synthetic ${String(i).padStart(2,'0')}`]);}
 await db.exec('reset role');
 await db.query("update public.billing_incidents set opened_at=now()-interval '10 days' where organization_id=$1",[org]);
 await db.query("update public.billing_incidents set opened_at=now() where student_id=$1",[ids[44]]);
 for(const [user,role] of [[manager,'manager'],[teacher,'instructor']] as const){await db.query('insert into public.organization_memberships values($1,$2,$3,\'active\')',[org,user.id,role]);await db.query('insert into public.staff_location_scopes values($1,$2,$3)',[org,user.id,a]);}
 const page=async(n=1,loc:string|null=null,status='open',search='',age='all',order='newest')=>(await db.query<{v:{total:number;page:number;items:Array<{id:string;student_id:string}>}}>("select public.billing_incident_page($1,$2,'no_plan',$3,$4,$5,$6,$7) v",[org,loc,status,search,age,order,n])).rows[0].v;
 await asUser(db,owner);const first=await page(),second=await page(2);
 assert.equal(first.total,45);assert.equal(first.items.length,30);assert.equal(second.items.length,15);assert.equal(new Set([...first.items,...second.items].map(i=>i.id)).size,45);assert.equal(first.items[0].student_id,ids[44]);
 assert.equal((await page(999)).page,2);assert.equal((await page(1,b)).total,15);assert.equal((await page(1,null,'open','Synthetic 44')).total,1);assert.equal((await page(1,null,'open','','recent')).total,1);assert.equal((await page(1,null,'open','','week')).total,44);
 const incident=first.items[0].id;await db.query("select public.acknowledge_billing_incident($1,'Called the payer')",[incident]);assert.equal((await page(1,null,'reviewed')).total,1);assert.equal((await page(1,null,'unreviewed')).total,44);assert.equal((await page()).total,45);
 await asUser(db,manager);assert.equal((await page()).total,30);assert.equal((await page(1,b)).total,0);await assert.rejects(db.query("select public.acknowledge_billing_incident($1,'Tampered location')",[incident]),/access_denied/);
 await asUser(db,teacher);assert.equal((await page()).total,0);await assert.rejects(db.query('select public.platform_operations()'),/access_denied/);
 await asUser(db,outsider);assert.equal((await page()).total,0);await assert.rejects(db.query("select public.acknowledge_billing_incident($1,'Foreign tenant')",[incident]),/access_denied/);
 await db.exec('reset role');assert.equal((await db.query("select * from public.audit_events where action='billing_incident.acknowledged' and organization_id=$1",[org])).rows.length,1);
 }finally{await db.close();}
});

test('V5 A05/A06/A10: real local bytes, 205 expired files, isolated failure, leases, retry and retained files',async()=>{
 const db=await database(),root=await mkdtemp(join(tmpdir(),'gymindex-v5-'));try{
 const owner=await identity(db,'files-v5@example.test');await asUser(db,owner);const org=await createOrg(db,'V5 cleanup test'),loc=await location(db,org,'Local');await db.exec('reset role');
 const store=objectStore({provider:'local',root}),files:Array<{id:string;key:string;final:string}>=[];
 for(let i=0;i<206;i++){
  const id=randomUUID(),key=`staging/${org}/${id}`,final=`private/${org}/${id}`;files.push({id,key,final});
  await store.put(key,new Uint8Array([1]));await store.put(final,new Uint8Array([2]));
  await db.query("insert into public.stored_objects(id,organization_id,location_id,uploaded_by,purpose,staging_key,final_key,expected_bytes,status,expires_at) values($1,$2,$3,$4,'logo',$5,$6,1,'ready',now()+$7::interval)",[id,org,loc,owner.id,key,final,i<205?'-1 day':'1 day']);
 }
 // Existing expired uploads are beyond the upload safety window.
 await db.query("update public.stored_objects set created_at=now()-interval '2 days' where organization_id=$1",[org]);
 // The adapter transports the real worker's RPCs to PostgreSQL. Only the single
 // storage error is injected; deletion, rows, lease guards and retries are real.
 const client={rpc:async(name:string,args:Record<string,unknown>={})=>{
  const keys=Object.keys(args),sql=`select * from public.${name}(${keys.map((k,i)=>`${k}=>$${i+1}`).join(',')})`;
  try{const r=await db.query<Record<string,unknown>>(sql,Object.values(args));return{error:null,data:name==='claim_expired_files'?r.rows:r.rows[0][name]};}catch(error){return{error,data:null};}
 }} as unknown as SupabaseClient<Database>;
 await asUser(db,owner);await assert.rejects(db.query('select public.claim_expired_files(10)'),/permission denied/);await db.exec('reset role');
 let fail=true;const faulty={remove:async(key:string,signal?:AbortSignal)=>{if(fail&&key===files[0].final)throw new Error('injected_storage_failure');await store.remove(key,signal);}};
 const first=await cleanupExpiredFiles(client,faulty);assert.equal(first.processed,200);assert.equal(first.failed,1);assert.equal(first.pending,6);assert.equal(first.batchFull,true);
 const second=await cleanupExpiredFiles(client,faulty);assert.equal(second.removed,5);assert.equal(second.pending,1);assert.equal(second.failed,0);
 assert.equal((await db.query("select id from public.stored_objects where cleanup_error is not null")).rows.length,1);
 await assert.rejects(access(safeObjectPath(root,files[1].final)));await access(safeObjectPath(root,files[0].final));await access(safeObjectPath(root,files[205].final));
 fail=false;await db.query("update public.stored_objects set cleanup_retry_at=now()-interval '1 second' where id=$1",[files[0].id]);
 const claimed=await db.query<{lease:string}>('select * from public.claim_expired_files(1)');assert.equal(claimed.rows.length,1);assert.equal((await db.query('select * from public.claim_expired_files(1)')).rows.length,0);
 assert.equal((await db.query<{v:boolean}>('select public.finish_expired_file($1,$2,true) v',[files[0].id,randomUUID()])).rows[0].v,false);
 await db.query("update public.stored_objects set cleanup_locked_until=now()-interval '1 second' where id=$1",[files[0].id]);
 const last=await cleanupExpiredFiles(client,faulty);assert.equal(last.removed,1);assert.equal(last.pending,0);await assert.rejects(access(safeObjectPath(root,files[0].final)));await access(safeObjectPath(root,files[205].final));
 assert.equal((await db.query("select id from public.stored_objects where status='deleted'")).rows.length,205);
 const capture=randomUUID(),approval=randomUUID(),stage=`staging/${org}/${capture}`,final=`private/${org}/${capture}`;
 await store.put(stage,new Uint8Array([3]));await store.put(final,new Uint8Array([4]));
 await db.query("insert into private.facial_pilot_approvals(id,location_id,privacy_review_ref,technical_review_ref,capture_protocol_ref,expires_at) values($1,$2,'test-only-privacy','test-only-tech','test-only-capture',now()+interval '1 day')",[approval,loc]);
 await db.query("insert into public.stored_objects(id,organization_id,location_id,uploaded_by,purpose,staging_key,final_key,expected_bytes,status,created_at,expires_at) values($1,$2,$3,$4,'face_reference',$5,$6,1,'ready',now()-interval '2 days',now()+interval '1 day')",[capture,org,loc,owner.id,stage,final]);
 await db.query("insert into private.facial_capture_checks(object_id,approval_id,kind,content_sha256,consent_ids) values($1,$2,'reference',$3,$4)",[capture,approval,'a'.repeat(64),[randomUUID()]]);
 const expiring=await cleanupExpiredFiles(client,store);
 assert.equal(expiring.pending,1);assert.equal(expiring.removed,0);
 await db.query("update public.stored_objects set expires_at=now()-interval '2 minutes' where id=$1",[capture]);
 assert.equal((await cleanupExpiredFiles(client,store)).removed,1);
 await assert.rejects(access(safeObjectPath(root,stage)));await assert.rejects(access(safeObjectPath(root,final)));
 await access(safeObjectPath(root,files[205].final));
 }finally{await db.close();await rm(root,{recursive:true,force:true});}
});

test('V5: operation metrics are service-only, platform visibility requires MFA',async()=>{
 const db=await database();try{
 const admin=await identity(db,'platform-v5@example.test');await db.query('insert into public.platform_roles(user_id) values($1)',[admin.id]);
 await asUser(db,admin);await assert.rejects(db.query('select public.platform_operations()'),/access_denied/);await assert.rejects(db.query("select public.record_operation('files',1,0)"),/permission denied/);
 await db.exec('reset role');await db.query("select public.record_operation('files',200,1,'tasks_failed')");await assert.rejects(db.query("select public.record_operation('files',1,0,'private email@example.test')"),/invalid_error_code/);
 await asUser(db,admin,'aal2');const rows=(await db.query<{v:Array<{task:string;processed:number}>}>('select public.platform_operations() v')).rows[0].v;assert.equal(rows.length,4);assert.ok(rows.some(r=>r.task==='recognition'));assert.equal(rows.find(r=>r.task==='files')?.processed,200);
 }finally{await db.close();}
});
