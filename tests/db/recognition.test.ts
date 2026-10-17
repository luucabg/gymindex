import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {database,identity,asUser,createOrg,location} from './harness.ts';
test('PostgreSQL: synthetic queue, lease, mandatory review, consent revocation and no duplicate attendance',async()=>{
 const db=await database();try{
 const user=await identity(db,'recognition@example.test');await asUser(db,user);
 const org=await createOrg(db,'Fixture de reconocimiento'),loc=await location(db,org,'Sede'),student=randomUUID(),session=randomUUID(),object=randomUUID();
 await db.query("select public.save_student($1,$2,$3,'Persona ficticia','Judo','Blanco',true)",[org,loc,student]);
 await db.query("select public.save_session($1,$2,$3,'Clase sintética','Judo','2026-10-16T18:00',60,'scheduled')",[org,loc,session]);
 await assert.rejects(db.query("select public.set_recognition_permission($1,'granted','Fixture consent')",[student]),/recognition_disabled/);
 await db.exec('reset role');
 await db.query("insert into public.recognition_settings values($1,true,'fixture',now())",[org]);
 await db.query("insert into public.stored_objects(id,organization_id,location_id,session_id,uploaded_by,purpose,staging_key,final_key,status,expected_bytes,expires_at) values($1,$2,$3,$4,$5,'class_photo',$6,$7,'ready',100,now()+interval '1 day')",[object,org,loc,session,user.id,`staging/${org}/${randomUUID()}`,`private/${org}/${randomUUID()}`]);
 await asUser(db,user);await db.query("select public.set_recognition_permission($1,'granted','Fixture consent')",[student]);
 const job=(await db.query<{id:string}>('select public.queue_recognition($1) id',[object])).rows[0].id;
 assert.equal((await db.query<{id:string}>('select public.queue_recognition($1) id',[object])).rows[0].id,job);
 await assert.rejects(db.query('select public.review_recognition($1,$2)',[job,[student]]),/review_unavailable/);
 await db.exec('reset role;set role service_role');
 const claimed=await db.query("select * from public.claim_recognition('fixture')");assert.equal(claimed.rows.length,1);
 assert.equal((await db.query("select * from public.claim_recognition('fixture')")).rows.length,0);
 await db.query('select public.finish_recognition($1,1,$2)',[job,JSON.stringify([{face_index:0,student_id:student,confidence:99}])]);
 await asUser(db,user);assert.equal((await db.query('select * from public.attendance_records')).rows.length,0);
 assert.equal((await db.query<{confidence:null}>('select confidence from public.recognition_candidates')).rows[0].confidence,null);
 await db.query('select public.review_recognition($1,$2)',[job,[student]]);await db.query('select public.review_recognition($1,$2)',[job,[student]]);
 assert.equal((await db.query('select * from public.attendance_records')).rows.length,1);
 await db.query("select public.set_recognition_permission($1,'revoked','Retirada sintética')",[student]);
 assert.equal((await db.query('select * from public.recognition_candidates')).rows.length,0);
 assert.equal((await db.query('select * from public.attendance_records')).rows.length,1);
 }finally{await db.close();}
});

// Metadata only: no photograph, face model or external recognition service.
async function recognitionFixture(db:Awaited<ReturnType<typeof database>>){
 await db.exec('reset role');
 const user=await identity(db,`${randomUUID()}@example.test`);await asUser(db,user);
 const org=await createOrg(db,'Equipo sintético'),loc=await location(db,org,'Sede sintética');
 const student=randomUUID(),session=randomUUID(),object=randomUUID();
 await db.query("select public.save_student($1,$2,$3,'Alumno sintético','Judo','Blanco',true)",[org,loc,student]);
 await db.query("select public.save_session($1,$2,$3,'Clase sintética','Judo','2026-10-17T18:00',60,'scheduled')",[org,loc,session]);
 await db.exec('reset role');
 await db.query("insert into public.recognition_settings values($1,true,'fixture',now())",[org]);
 await db.query("insert into public.stored_objects(id,organization_id,location_id,session_id,uploaded_by,purpose,staging_key,final_key,status,expected_bytes,expires_at) values($1,$2,$3,$4,$5,'class_photo',$6,$7,'ready',100,now()+interval '1 day')",[object,org,loc,session,user.id,`staging/${org}/${randomUUID()}`,`private/${org}/${randomUUID()}`]);
 await asUser(db,user);await db.query("select public.set_recognition_permission($1,'granted','Autorización sintética')",[student]);
 const job=(await db.query<{id:string}>('select public.queue_recognition($1) id',[object])).rows[0].id;
 const candidates=JSON.stringify([{face_index:0,student_id:student,confidence:99},{face_index:1,student_id:null}]);
 return{user,org,loc,student,session,object,job,candidates};
}
async function asWorker(db:Awaited<ReturnType<typeof database>>){await db.exec('reset role;set role service_role');}

test('Recognition rejects late workers and terminates exhausted leases',async()=>{
 const db=await database();try{
  const f=await recognitionFixture(db);await asWorker(db);
  assert.equal((await db.query("select * from public.claim_recognition('fixture')")).rows.length,1);
  for(let attempt=1;attempt<=3;attempt++){
   await db.exec('reset role');await db.query("update public.recognition_jobs set locked_at=now()-interval '6 minutes' where id=$1",[f.job]);await asWorker(db);
   await assert.rejects(db.query('select public.finish_recognition($1,$2,$3)',[f.job,attempt,f.candidates]),/stale_job/);
   const next=await db.query<{attempts:number}>("select * from public.claim_recognition('fixture')");
   assert.equal(next.rows.length,attempt<3?1:0);
   if(attempt<3){
    assert.equal(next.rows[0].attempts,attempt+1);
    await assert.rejects(db.query('select public.finish_recognition($1,$2,$3)',[f.job,attempt,f.candidates]),/stale_job/);
   }
  }
  await asUser(db,f.user);
  assert.deepEqual((await db.query('select status,error_code,locked_at from public.recognition_jobs where id=$1',[f.job])).rows,[{status:'failed',error_code:'retry_exhausted',locked_at:null}]);
  assert.equal((await db.query('select * from public.attendance_records')).rows.length,0);
 }finally{await db.close();}
});

test('Recognition rechecks file, class, operator and organization at claim, finish and review',async()=>{
 const db=await database();try{
  const changes=[
   {sql:'update public.recognition_settings set reviewed_at=null where organization_id=$1',field:'org',error:'recognition_disabled'},
   {sql:"update public.recognition_settings set provider='disabled' where organization_id=$1",field:'org',error:'recognition_disabled'},
   {sql:'update public.recognition_settings set enabled=false where organization_id=$1',field:'org',error:'recognition_disabled'},
   {sql:"update public.stored_objects set expires_at=now()-interval '1 second' where id=$1",field:'object',error:'invalid_file'},
   {sql:"update public.stored_objects set status='deleted' where id=$1",field:'object',error:'invalid_file'},
   {sql:"update public.class_sessions set status='cancelled' where id=$1",field:'session',error:'invalid_session'},
   {sql:"update public.organization_memberships set status='revoked' where organization_id=$1",field:'org',error:'access_denied'},
  ] as const;
  for(const phase of ['claim','finish','review'])for(const change of changes){
   const f=await recognitionFixture(db);await asWorker(db);
   if(phase!=='claim')await db.query("select * from public.claim_recognition('fixture')");
   if(phase==='review')await db.query('select public.finish_recognition($1,1,$2)',[f.job,f.candidates]);
   await db.exec('reset role');await db.query(change.sql,[f[change.field]]);
   if(phase==='finish'){
    await asWorker(db);await assert.rejects(db.query('select public.finish_recognition($1,1,$2)',[f.job,f.candidates]),new RegExp(change.error),`${phase}: ${change.sql}`);
   }
   if(phase==='review'){
    await asUser(db,f.user);await assert.rejects(db.query('select public.review_recognition($1,$2)',[f.job,[f.student]]),new RegExp(change.error),`${phase}: ${change.sql}`);
   }
   await asWorker(db);assert.equal((await db.query("select * from public.claim_recognition('fixture')")).rows.length,0);
   await db.exec('reset role');
   assert.equal((await db.query<{status:string}>('select status from public.recognition_jobs where id=$1',[f.job])).rows[0].status,'cancelled');
   assert.equal((await db.query('select * from public.recognition_candidates where job_id=$1',[f.job])).rows.length,0);
   assert.equal((await db.query('select * from public.attendance_records where organization_id=$1',[f.org])).rows.length,0);
  }
 }finally{await db.close();}
});

test('Recognition rejects malformed and cross-tenant results, and revocation clears pending matches',async()=>{
 const db=await database();try{
  const a=await recognitionFixture(db),b=await recognitionFixture(db);
  // Public users cannot claim jobs, submit matches or enable the engine.
  await assert.rejects(db.query("select * from public.claim_recognition('fixture')"),/permission denied/);
  await assert.rejects(db.query('select public.finish_recognition($1,1,$2)',[a.job,a.candidates]),/permission denied/);
  await assert.rejects(db.query('update public.recognition_settings set enabled=true'),/permission denied/);
  assert.equal((await db.query('select * from public.recognition_jobs where id=$1',[a.job])).rows.length,0);
  await asWorker(db);await db.query("select * from public.claim_recognition('fixture')");
  await assert.rejects(db.query('select public.finish_recognition($1,1,$2)',[randomUUID(),a.candidates]),/stale_job/);
  await assert.rejects(db.query('select public.finish_recognition($1,null,$2)',[a.job,a.candidates]),/stale_job/);
  for(const value of [null,'null','{}',JSON.stringify([{face_index:0,student_id:b.student}]),JSON.stringify([{face_index:0,student_id:a.student},{face_index:1,student_id:a.student}])]){
   await assert.rejects(db.query('select public.finish_recognition($1,1,$2)',[a.job,value]),/invalid_candidates|invalid_candidate/);
  }
  await db.query('select public.finish_recognition($1,1,$2)',[a.job,a.candidates]);
  await asUser(db,b.user);assert.equal((await db.query('select * from public.recognition_candidates where job_id=$1',[a.job])).rows.length,0);
  await assert.rejects(db.query('select public.review_recognition($1,$2)',[a.job,[a.student]]),/access_denied/);
  await asUser(db,a.user);await db.query("select public.set_recognition_permission($1,'revoked','Retirada sintética')",[a.student]);
  assert.equal((await db.query('select * from public.recognition_candidates where job_id=$1',[a.job])).rows.length,0);
  await db.query("select public.set_recognition_permission($1,'granted','Nueva autorización sintética')",[a.student]);
  await assert.rejects(db.query('select public.review_recognition($1,$2)',[a.job,[a.student]]),/review_unavailable/);
  assert.equal((await db.query('select * from public.attendance_records')).rows.length,0);
 }finally{await db.close();}
});
