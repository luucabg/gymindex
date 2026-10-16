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
