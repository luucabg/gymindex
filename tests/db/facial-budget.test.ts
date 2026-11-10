import {test} from 'node:test';
import assert from 'node:assert/strict';
import {database,identity,asUser,createOrg,location} from './harness.ts';

test('facial pilot allocation defaults closed, expires, is atomic and cannot be increased by users or service',async()=>{
 const db=await database();try{
  const owner=await identity(db,'budget@example.test');await asUser(db,owner);
  const org=await createOrg(db,'Budget fixture'),loc=await location(db,org,'Synthetic');
  await db.exec('reset role');
  await db.query("insert into public.recognition_settings values($1,true,'rekognition',now())",[org]);
  await db.query('insert into public.recognition_locations(location_id,organization_id,enabled,match_threshold,reviewed_at) values($1,$2,true,99,now())',[loc,org]);
  await asUser(db,owner);
  await assert.rejects(db.query('select public.consume_recognition_operation($1)',[loc]),/permission denied/);
  await assert.rejects(db.query('update public.recognition_locations set analysis_remaining=100'),/permission denied/);
  await db.exec('reset role;set role service_role');
  const consume=async()=>(await db.query<{ok:boolean}>('select public.consume_recognition_operation($1) ok',[loc])).rows[0].ok;
  assert.equal(await consume(),false);
  await assert.rejects(db.query('update public.recognition_locations set analysis_remaining=100'),/permission denied/);
  await db.exec('reset role');await db.query("update public.recognition_locations set analysis_remaining=1,analysis_expires_at=now()+interval '1 hour' where location_id=$1",[loc]);await db.exec('set role service_role');
  assert.equal(await consume(),false);
  await db.exec('reset role');await db.query("insert into private.facial_pilot_approvals(location_id,privacy_review_ref,technical_review_ref,capture_protocol_ref,expires_at) values($1,'test-only-privacy','test-only-tech','test-only-capture',now()+interval '1 hour')",[loc]);
  await db.exec('update private.facial_pilot_control set enabled=true;set role service_role');
  assert.equal((await Promise.all([consume(),consume(),consume()])).filter(Boolean).length,1);
  await db.exec('reset role');assert.equal((await db.query<{n:number}>('select analysis_remaining n from public.recognition_locations')).rows[0].n,0);
  await db.query("update public.recognition_locations set analysis_remaining=2,analysis_expires_at=now()-interval '1 second' where location_id=$1",[loc]);await db.exec('set role service_role');
  assert.equal(await consume(),false);
  await db.exec('reset role');await db.query("update public.recognition_locations set enabled=false,analysis_expires_at=now()+interval '1 hour' where location_id=$1",[loc]);await db.exec('set role service_role');
  assert.equal(await consume(),false);
 }finally{await db.close();}
});
