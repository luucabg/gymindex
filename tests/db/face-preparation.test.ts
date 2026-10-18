import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {database,identity,asUser,createOrg,location} from './harness.ts';
test('facial preparation: consent, scoped photo enrollment, lost response deletion, matching and unknown assignment',async()=>{
 const db=await database();try{
  const owner=await identity(db,'face-owner@example.test'),other=await identity(db,'face-other@example.test');await asUser(db,owner);
  const org=await createOrg(db,'Face synthetic'),loc=await location(db,org,'Synthetic'),student=randomUUID(),unknown=randomUUID(),session=randomUUID(),policy=randomUUID();
  for(const s of [student,unknown])await db.query("select public.save_student($1,$2,$3,'Synthetic Adult','BJJ','White',true)",[org,loc,s]);
  await assert.rejects(db.query('select public.request_face_enrollment($1)',[student]),/recognition_disabled/);
  await db.query("select public.publish_local_biometric_policy($1,$2,'es','Synthetic Controller','Synthetic Address 10','privacy@example.test',$3,12,true,'ES','','')",[policy,loc,'Synthetic optional consent conditions for database tests. Not a legal document. Manual attendance, rights, withdrawal, retention and purpose.']);
  const consent=randomUUID();for(const s of [student,unknown])await db.query("select public.sign_biometric_consent($1,$2,$3,'Synthetic Adult','adult','123A','Synthetic Witness',$4,true,true)",[s===student?consent:randomUUID(),s,policy,'data:image/png;base64,'+'A'.repeat(100)]);
  await db.exec('reset role');await db.query("insert into public.recognition_settings values($1,true,'rekognition',now())",[org]);await db.query('insert into public.recognition_locations values($1,$2,true,99,now())',[loc,org]);await asUser(db,owner);
  await assert.rejects(db.query('select public.request_face_enrollment($1)',[student]),/student_photo_required/);
  const photo=(await db.query<{id:string}>('select (public.reserve_student_photo($1,1000)).id',[student])).rows[0].id;await db.query('select public.claim_file($1)',[photo]);await db.exec('reset role;set role service_role');await db.query("select public.complete_file($1,$2,$3,900,256,256,'image/webp')",[photo,owner.id,`private/${org}/${photo}`]);await asUser(db,owner);
  const ref=(await db.query<{id:string}>('select public.request_face_enrollment($1) id',[student])).rows[0].id;assert.equal((await db.query<{id:string}>('select public.request_face_enrollment($1) id',[student])).rows[0].id,ref);
  await assert.rejects(db.query('select provider_face_id from public.face_references'),/permission denied/);await assert.rejects(db.query("select * from public.claim_face_reference('gymindex-local','eu-west-1')"),/permission denied/);
  await asUser(db,other);assert.equal((await db.query('select id from public.face_references')).rows.length,0);await assert.rejects(db.query('select public.request_face_enrollment($1)',[student]),/access_denied/);
  await db.exec('reset role;set role service_role');let claimed=(await db.query<{lease:string;collection_id:string}>("select * from public.claim_face_reference('gymindex-local','eu-west-1')")).rows[0];assert.equal(claimed.collection_id,`gymindex-local-${loc}`);
  await db.query('select public.face_reference_input($1,$2)',[ref,claimed.lease]);
  // Simulate process loss after IndexFaces: retain the external identifier until deletion is acknowledged.
  await db.exec('reset role');await db.query("update public.face_references set locked_at=now()-interval '20 minutes' where id=$1",[ref]);await db.exec('set role service_role');const cleanup=(await db.query<{lease:string;status:string}>("select * from public.claim_face_reference('gymindex-local','eu-west-1')")).rows[0];assert.equal(cleanup.status,'deleting');
  await assert.rejects(db.query('select public.finish_face_reference($1,$2,null,null,null,false)',[ref,claimed.lease]),/stale_job/);
  await db.query('select public.finish_face_reference($1,$2,null,null,null,true)',[ref,cleanup.lease]);await asUser(db,owner);await db.query('select public.request_face_enrollment($1)',[student]);await db.exec('reset role;set role service_role');claimed=(await db.query<{lease:string;collection_id:string}>("select * from public.claim_face_reference('gymindex-local','eu-west-1')")).rows[0];
  await db.query('select public.finish_face_reference($1,$2,$3,$4,null,false)',[ref,claimed.lease,randomUUID(),'synthetic-model']);
  await asUser(db,owner);
  const exported=(await db.query<{data:Record<string,unknown>[]}>('select public.export_organization_page($1,$2) data',[org,'face_references'])).rows[0].data;assert.equal(exported.length,1);assert.equal(exported[0].student_id,student);assert.equal('provider_face_id' in exported[0],false);assert.equal('lease' in exported[0],false);
  await db.query("select public.save_session($1,$2,$3,'Synthetic class','BJJ','2026-10-18T18:00',60,'scheduled')",[org,loc,session]);
  const upload=async()=>{await db.exec('reset role');const id=randomUUID();await db.query("insert into public.stored_objects(id,organization_id,location_id,session_id,uploaded_by,purpose,staging_key,final_key,status,expected_bytes,expires_at) values($1,$2,$3,$4,$5,'class_photo',$6,$7,'ready',1000,now()+interval '1 day')",[id,org,loc,session,owner.id,`staging/${id}`,`private/${id}`]);await asUser(db,owner);return id;};
  const group=await upload();await assert.rejects(db.query('select public.queue_class_recognition($1,false)',[group]),/group_consent_required/);const job=(await db.query<{id:string}>('select public.queue_class_recognition($1,true) id',[group])).rows[0].id;
  await db.exec('reset role;set role service_role');await db.query("select * from public.claim_recognition('rekognition')");await assert.rejects(db.query('select public.claim_recognition_image($1,1,null)',[job]),/invalid_image/);await db.query('select public.claim_recognition_image($1,1,$2)',[job,'a'.repeat(64)]);
  const candidates=[{face_index:0,student_id:student,confidence:99,box:[.1,.1,.2,.2]},{face_index:1,student_id:null,confidence:null,box:[.5,.1,.2,.2]}];await assert.rejects(db.query('select public.finish_recognition_faces($1,1,$2,$3)',[job,JSON.stringify([{...candidates[0],box:[null,0,1,1]}]),'synthetic']),/invalid_face_box/);
  await db.query('select public.finish_recognition_faces($1,1,$2,$3)',[job,JSON.stringify(candidates),'synthetic']);await asUser(db,owner);assert.equal((await db.query('select * from public.attendance_records')).rows.length,0);
  const assignments=[{face_index:0,student_id:student,decision:'assigned'},{face_index:1,student_id:unknown,decision:'assigned'}];
  await assert.rejects(db.query('select public.review_recognition_faces($1,$2)',[job,JSON.stringify([assignments[0]])]),/review_every_face/);
  await assert.rejects(db.query('select public.review_recognition_faces($1,$2)',[job,JSON.stringify([assignments[0],{...assignments[1],student_id:student}])]),/duplicate_student/);
  await db.query('select public.review_recognition_faces($1,$2)',[job,JSON.stringify(assignments)]);await db.query('select public.review_recognition_faces($1,$2)',[job,JSON.stringify(assignments)]);assert.equal((await db.query('select * from public.attendance_records')).rows.length,2);
  await assert.rejects(db.query('select public.review_recognition_faces($1,$2)',[job,JSON.stringify([assignments[0],{face_index:1,student_id:null,decision:'ignored'}])]),/retry_conflict/);
  const duplicate=(await db.query<{id:string}>('select public.queue_class_recognition($1,true) id',[await upload()])).rows[0].id;await db.exec('reset role;set role service_role');await db.query("select * from public.claim_recognition('rekognition')");assert.equal((await db.query<{accepted:boolean}>('select public.claim_recognition_image($1,1,$2) accepted',[duplicate,'a'.repeat(64)])).rows[0].accepted,false);
  await asUser(db,owner);await db.query('select public.withdraw_biometric_consent($1)',[consent]);await db.exec('reset role;set role service_role');const revoked=(await db.query<{lease:string;status:string}>("select * from public.claim_face_reference('gymindex-local','eu-west-1')")).rows[0];assert.equal(revoked.status,'deleting');await assert.rejects(db.query('select public.face_reference_input($1,$2)',[ref,revoked.lease]),/reference_unavailable/);await db.query('select public.finish_face_reference($1,$2,null,null,null,true)',[ref,revoked.lease]);
  await db.exec('reset role');assert.equal((await db.query('select * from public.attendance_records')).rows.length,2);
  // Synthetic expiry: the external deletion queue must survive both consent and file expiry.
  await db.query('delete from public.biometric_consents where organization_id=$1',[org]);
  await db.query("update public.stored_objects set status='deleted' where organization_id=$1",[org]);
  await db.query("update public.face_references set status='delete_pending',locked_at=null where id=$1",[ref]);
  await db.exec('select public.configure_trial_policy(true)');
  await db.query("insert into public.trial_retention(organization_id,trial_ends_at,delete_after,state) values($1,now()-interval '21 days',now()-interval '1 day','purging')",[org]);
  assert.equal((await db.query<{n:number}>('select public.purge_closed_trials() n')).rows[0].n,0);
  assert.equal((await db.query('select id from public.face_references where id=$1',[ref])).rows.length,1);
  await db.exec('set role service_role');const finalDeletion=(await db.query<{lease:string}>("select * from public.claim_face_reference('gymindex-local','eu-west-1')")).rows[0];
  await db.query('select public.finish_face_reference($1,$2,null,null,null,true)',[ref,finalDeletion.lease]);
  assert.equal((await db.query<{n:number}>('select public.purge_closed_trials() n')).rows[0].n,1);
  await db.exec('reset role');assert.equal((await db.query('select id from public.organizations where id=$1',[org])).rows.length,0);

 }finally{await db.close();}
});
