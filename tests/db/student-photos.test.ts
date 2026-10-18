import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {database,identity,asUser,createOrg,location} from './harness.ts';
test('Student photos enforce ownership, private read scope, replacement, removal and deletion',async()=>{
 const db=await database();try{
  const owner=await identity(db,'student-photo@example.test'),teacher=await identity(db,'photo-instructor@example.test'),other=await identity(db,'photo-outsider@example.test');await asUser(db,owner);
  const org=await createOrg(db,'Photo fixture'),loc=await location(db,org,'First'),student=randomUUID();
  await db.query("select public.save_student($1,$2,$3,'Synthetic Student','BJJ','White',true)",[org,loc,student]);
  await assert.rejects(db.query('select public.reserve_student_photo($1,65537)',[student]),/invalid_profile_image/);
  await assert.rejects(db.query("select public.reserve_file($1,$2,null,'student_photo',1000)",[org,loc]),/invalid_profile_image/);
  const upload=async()=>{await asUser(db,owner);const id=(await db.query<{id:string}>('select (public.reserve_student_photo($1,1000)).id',[student])).rows[0].id;
   await db.query('select public.claim_file($1)',[id]);await db.exec('reset role;set role service_role');
   await db.query("select public.complete_file($1,$2,$3,900,256,256,'image/webp')",[id,owner.id,`private/${org}/${id}`]);await asUser(db,owner);return id;};
  const first=await upload();assert.equal((await db.query<{photo_id:string}>('select photo_id from public.students where id=$1',[student])).rows[0].photo_id,first);
  await db.exec('reset role');await db.query("insert into public.organization_memberships(organization_id,user_id,role,status) values($1,$2,'instructor','active')",[org,teacher.id]);await db.query('insert into public.staff_location_scopes values($1,$2,$3)',[org,teacher.id,loc]);
  await asUser(db,teacher);assert.equal((await db.query('select id from public.stored_objects where id=$1',[first])).rows.length,1);await assert.rejects(db.query('select public.reserve_student_photo($1,1000)',[student]),/access_denied/);await assert.rejects(db.query('select public.remove_student_photo($1,$2)',[student,first]),/access_denied/);
  await asUser(db,other);assert.equal((await db.query('select id from public.stored_objects where id=$1',[first])).rows.length,0);await assert.rejects(db.query('select public.reserve_student_photo($1,1000)',[student]),/access_denied/);
  const second=await upload();assert.equal((await db.query<{expired:boolean}>('select expires_at<=now() expired from public.stored_objects where id=$1',[first])).rows[0].expired,true);await assert.rejects(db.query('select public.remove_student_photo($1,$2)',[student,first]),/photo_changed/);
  await db.query('select public.remove_student_photo($1,$2)',[student,second]);await db.query('select public.remove_student_photo($1,$2)',[student,second]);assert.equal((await db.query<{photo_id:null}>('select photo_id from public.students where id=$1',[student])).rows[0].photo_id,null);
  const third=await upload();await db.exec('reset role');await db.query('delete from public.billing_incidents where student_id=$1',[student]);await db.query('delete from public.students where id=$1',[student]);assert.equal((await db.query<{expired:boolean;student_id:null}>('select expires_at<=now() expired,student_id from public.stored_objects where id=$1',[third])).rows[0].expired,true);
  assert.equal((await db.query('select * from public.recognition_permissions')).rows.length,0);
 }finally{await db.close();}
});
