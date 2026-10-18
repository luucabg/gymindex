import {test} from 'node:test';
import assert from 'node:assert/strict';
import {database,identity,asUser,createOrg,location} from './harness.ts';

test('Cleanup tracks interrupted final uploads and waits beyond signed uploads and in-flight finalization',async()=>{
 const db=await database();try{
  const owner=await identity(db,'file-retention@example.test');await asUser(db,owner);
  const org=await createOrg(db,'Interrupted upload'),loc=await location(db,org,'Synthetic location');
  const file=(await db.query<{id:string}>("select * from public.reserve_file($1,$2,null,'product',8)",[org,loc])).rows[0];
  await db.query('select public.claim_file($1)',[file.id]);await db.exec('reset role');
  assert.equal((await db.query<{final_key:string}>('select final_key from public.stored_objects where id=$1',[file.id])).rows[0].final_key,`private/${org}/${file.id}`);
  await db.query("update public.stored_objects set expires_at=now()-interval '2 minutes' where id=$1",[file.id]);
  assert.equal((await db.query('select * from public.claim_expired_files()')).rows.length,0);
  await db.query("update public.stored_objects set created_at=now()-interval '1 hour',expires_at=now()-interval '30 seconds' where id=$1",[file.id]);
  assert.equal((await db.query('select * from public.claim_expired_files()')).rows.length,0);
  await db.query("update public.stored_objects set expires_at=now()-interval '2 minutes' where id=$1",[file.id]);
  const claimed=(await db.query<{id:string;final_key:string}>('select * from public.claim_expired_files()')).rows;
  assert.equal(claimed.length,1);assert.equal(claimed[0].final_key,`private/${org}/${file.id}`);
  await assert.rejects(db.query("select public.complete_file($1,$2,$3,8,1,1,'image/webp')",[file.id,owner.id,claimed[0].final_key]),/invalid_file/);
 }finally{await db.close();}
});

test('A lost completion response does not reject an already committed file',async()=>{
 const db=await database();try{
  const owner=await identity(db,'file-response@example.test');await asUser(db,owner);
  const org=await createOrg(db,'Committed upload'),loc=await location(db,org,'Synthetic location');
  const file=(await db.query<{id:string}>("select * from public.reserve_file($1,$2,null,'product',8)",[org,loc])).rows[0];
  await db.query('select public.claim_file($1)',[file.id]);await db.exec('reset role');
  await db.query("select public.complete_file($1,$2,$3,8,1,1,'image/webp')",[file.id,owner.id,`private/${org}/${file.id}`]);
  await db.query('select public.reject_file($1)',[file.id]);
  assert.equal((await db.query<{status:string}>('select status from public.stored_objects where id=$1',[file.id])).rows[0].status,'ready');
  assert.equal((await db.query('select * from public.claim_expired_files()')).rows.length,0);
 }finally{await db.close();}
});
