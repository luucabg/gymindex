import {test} from 'node:test';
import assert from 'node:assert/strict';
import {database,identity,asUser,createOrg,location} from './harness.ts';

test('file finalization recovers an expired lease and fences old completion and rejection',async()=>{
 const db=await database();try{
  const owner=await identity(db,'file-lease@example.test'),other=await identity(db,'other-file@example.test');
  await asUser(db,owner);const org=await createOrg(db,'Archivo sintético'),loc=await location(db,org,'Sede');
  const id=(await db.query<{id:string}>("select (public.reserve_file($1,$2,null,'product',1000)).id",[org,loc])).rows[0].id;
  const claim=async()=>(await db.query<{lease:string|null}>('select (public.claim_file_finalization($1)).finalize_lease as lease',[id])).rows[0].lease;
  const first=await claim();assert.ok(first);assert.equal(await claim(),null);
  await asUser(db,other);await assert.rejects(claim(),/access_denied/);
  await asUser(db,owner);await assert.rejects(db.query('select public.release_file_finalization($1,$2,true)',[id,first]),/permission denied/);
  await db.exec('reset role');await db.query("update public.stored_objects set finalize_started_at=now()-interval '3 minutes' where id=$1",[id]);
  await asUser(db,owner);const second=await claim();assert.ok(second);assert.notEqual(second,first);
  await db.exec('reset role;set role service_role');
  const complete=(lease:string|null)=>db.query("select public.complete_file_finalization($1,$2,$3,$4,8,2,2,'image/webp')",[id,lease,owner.id,`private/${org}/${id}`]);
  await assert.rejects(complete(first),/stale_file_finalization/);await assert.rejects(complete(null),/stale_file_finalization/);
  assert.equal((await db.query<{released:boolean}>('select public.release_file_finalization($1,$2,true) as released',[id,first])).rows[0].released,false);
  await complete(second);
  assert.equal((await db.query<{released:boolean}>('select public.release_file_finalization($1,$2,false) as released',[id,second])).rows[0].released,false);
  await asUser(db,owner);
  assert.equal((await db.query<{status:string}>('select (public.claim_file_finalization($1)).status',[id])).rows[0].status,'ready');
  assert.equal((await db.query<{count:number}>("select count(*)::int as count from public.audit_events where action='file.validated' and resource_id=$1",[id])).rows[0].count,1);
 }finally{await db.close();}
});

test('file retry retains the object, rechecks expiration and access, and leaves legacy requests alone',async()=>{
 const db=await database();try{
  const owner=await identity(db,'file-retry@example.test');await asUser(db,owner);
  const org=await createOrg(db,'Reintento sintético'),loc=await location(db,org,'Sede');
  const reserve=async()=>(await db.query<{id:string}>("select (public.reserve_file($1,$2,null,'product',1000)).id",[org,loc])).rows[0].id;
  const id=await reserve(),legacy=await reserve();await db.query('select public.claim_file($1)',[legacy]);
  assert.equal((await db.query<{lease:string|null}>('select (public.claim_file_finalization($1)).finalize_lease as lease',[legacy])).rows[0].lease,null);
  const claim=async()=>(await db.query<{lease:string}>('select (public.claim_file_finalization($1)).finalize_lease as lease',[id])).rows[0].lease;
  const first=await claim();await db.exec('reset role;set role service_role');
  assert.equal((await db.query<{released:boolean}>('select public.release_file_finalization($1,$2,true) as released',[id,first])).rows[0].released,true);
  await asUser(db,owner);const second=await claim();assert.ok(second);assert.notEqual(first,second);
  await db.exec('reset role');await db.query("update auth.users set banned_until=now()+interval '1 hour' where id=$1",[owner.id]);
  await db.exec('set role service_role');
  await assert.rejects(db.query("select public.complete_file_finalization($1,$2,$3,$4,8,2,2,'image/webp')",[id,second,owner.id,`private/${org}/${id}`]),/invalid_file/);
  await db.exec('reset role');await db.query('update auth.users set banned_until=null where id=$1',[owner.id]);
  await db.query("update public.stored_objects set expires_at=now()-interval '1 second' where id=$1",[id]);
  await asUser(db,owner);await assert.rejects(claim(),/access_denied/);
 }finally{await db.close();}
});
