import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {database,identity,asUser,createOrg,location} from './harness.ts';

test('independent disciplines preserve IDs, legacy grades and complete attendance totals with dated progression',async()=>{
 const db=await database();try{
  const owner=await identity(db,'progress-owner@example.test');await asUser(db,owner);const org=await createOrg(db,'Synthetic progress'),loc=await location(db,org,'Synthetic location'),student=randomUUID();
  await db.exec('reset role');await db.query("update public.organizations set disciplines=array['BJJ','Judo'] where id=$1",[org]);await asUser(db,owner);
  await db.query("select public.save_student_details($1,$2,$3,'Synthetic pupil','BJJ','White',true,'2000-01-01','TEST123A')",[org,loc,student]);
  assert.equal((await db.query('select * from public.student_disciplines where student_id=$1',[student])).rows.length,1);
  const since=(await db.query<{d:string}>("select ((now() at time zone 'Europe/Madrid')::date-1)::text d")).rows[0].d;
  await db.query("select public.save_student_discipline($1,'BJJ','Blue',2,$2,true,1)",[student,since]);
  await db.query("select public.save_student_discipline($1,'BJJ','Blue',2,$2,true,1)",[student,since]);
  await assert.rejects(db.query("select public.save_student_discipline($1,'BJJ','Purple',2,$2,true,1)",[student,since]),/stale_student_discipline/);
  await db.query("select public.save_student_discipline($1,'Judo','Yellow',0,null,true,0)",[student]);
  await db.query("select public.save_student_details($1,$2,$3,'Synthetic pupil','BJJ','White',true,'2000-01-01','TEST123A')",[org,loc,student]);
  assert.equal((await db.query<{grade:string}>('select grade from public.students where id=$1',[student])).rows[0].grade,'Blue','a stale details form cannot reverse a promotion');
  const records:[string,number,number,string][]=[['BJJ',-72,60,'completed'],['BJJ',-1,90,'completed'],['BJJ',-1,45,'completed'],['Judo',-1,75,'completed'],['BJJ',2,60,'scheduled'],['BJJ',-1,60,'cancelled']];
  for(const [discipline,offset,duration,status] of records){const session=randomUUID();
   await db.query("select public.save_session($1,$2,$3,'Synthetic class',$4,to_char((now() at time zone 'Europe/Madrid')+make_interval(hours=>$5),'YYYY-MM-DD\"T\"HH24:MI'),$6,'scheduled')",[org,loc,session,discipline,offset,duration]);
   await db.query('select public.record_attendance($1,$2,true)',[session,student]);
   if(status!=='scheduled'){await db.exec('reset role');await db.query('update public.class_sessions set status=$1 where id=$2',[status,session]);await asUser(db,owner);}
  }
  const progress=(await db.query<{discipline:string;classes:number;minutes:number;grade_minutes:number|null;degrees:number;grade_since:string;grade:string}>('select * from public.student_progress($1)',[student])).rows;
  const bjj=progress.find(d=>d.discipline==='BJJ')!,judo=progress.find(d=>d.discipline==='Judo')!;
  assert.equal(Number(bjj.classes),3);assert.equal(Number(bjj.minutes),195);assert.equal(Number(bjj.grade_minutes),135);assert.equal(bjj.degrees,2);assert.equal(new Date(bjj.grade_since).toISOString().slice(0,10),since);assert.equal(judo.grade_minutes,null);assert.equal(Number(judo.minutes),75);
  assert.equal((await db.query<{grade:string}>('select grade from public.students where id=$1',[student])).rows[0].grade,'Blue');
  assert.equal((await db.query('select * from public.student_grade_history')).rows.length,3,'one baseline and one grade change for BJJ, one Judo enrollment');
  for(let i=0;i<32;i++){const session=randomUUID();await db.query("select public.save_session($1,$2,$3,'Synthetic complete history','BJJ',to_char((now() at time zone 'Europe/Madrid')-interval '1 hour','YYYY-MM-DD\"T\"HH24:MI'),60,'completed')",[org,loc,session]);await db.query('select public.record_attendance($1,$2,true)',[session,student]);}
  assert.equal(Number((await db.query<{classes:number}>("select classes from public.student_progress($1) where discipline='BJJ'",[student])).rows[0].classes),35,'totals include more than the 30 recent history rows');
  assert.equal((await db.query('select * from public.student_attendance_history($1)',[student])).rows.length,30);
  await assert.rejects(db.query("select public.save_student_details($1,$2,$3,'Changed','BJJ','Blue',true,'2099-01-01','X')",[org,loc,student]),/invalid_birth_date/);
  assert.equal((await db.query<{name:string}>('select name from public.students where id=$1',[student])).rows[0].name,'Synthetic pupil');
  await db.query("select public.save_student($1,$2,$3,'Synthetic pupil','BJJ','Purple',true)",[org,loc,student]);
  const old=(await db.query<{grade:string;degrees:number;grade_since:string|null}>("select grade,degrees,grade_since from public.student_disciplines where student_id=$1 and discipline='BJJ'",[student])).rows[0];
  assert.deepEqual(old,{grade:'Purple',degrees:0,grade_since:null});assert.equal((await db.query('select * from public.student_disciplines')).rows.length,2);
 }finally{await db.close();}
});

test('personal data are scoped and hidden from instructors, consent checks minors, exports and cascades cover new records',async()=>{
 const db=await database();try{
  const owner=await identity(db,'profile-owner@example.test'),teacher=await identity(db,'profile-teacher@example.test'),outsider=await identity(db,'profile-outsider@example.test');await asUser(db,owner);
  const org=await createOrg(db,'Synthetic profiles'),loc=await location(db,org,'Synthetic location'),student=randomUUID();
  await db.query("select public.save_student_details($1,$2,$3,'Synthetic child','BJJ','White',true,(now()::date-interval '10 years')::date,'SYNTHETIC123A')",[org,loc,student]);
  const policy=randomUUID();await db.query("select public.publish_biometric_policy($1,$2,'es','Synthetic controller','Synthetic address 10','privacy@example.test',$3,12,true)",[policy,loc,'Synthetic optional biometric conditions, manual alternative, purpose, safeguards, retention, rights and withdrawal for database tests only.']);
  const signature='data:image/png;base64,'+'A'.repeat(100);
  await assert.rejects(db.query("select public.sign_biometric_consent($1,$2,$3,'Synthetic child','adult','123A','Synthetic witness',$4,true,true)",[randomUUID(),student,policy,signature]),/guardian_required/);
  await db.query("select public.sign_biometric_consent($1,$2,$3,'Synthetic guardian','guardian','123A','Synthetic witness',$4,true,true)",[randomUUID(),student,policy,signature]);
  await db.query("select public.save_student_details($1,$2,$3,'Synthetic child','BJJ','White',true,'2000-01-01','SYNTHETIC123A')",[org,loc,student]);
  assert.equal((await db.query('select * from public.biometric_consents where student_id=$1 and revoked_at is null',[student])).rows.length,0,'a birth date correction requires a new signature');
  const manifest=(await db.query<{x:{tables:string[]}}>('select public.export_organization_page($1) x',[org])).rows[0].x;
  for(const name of ['student_profiles','student_disciplines','student_grade_history']){assert.ok(manifest.tables.includes(name));assert.equal((await db.query<{x:unknown[]}>('select public.export_organization_page($1,$2) x',[org,name])).rows[0].x.length,1);}
  await db.exec('reset role');await db.query("insert into public.organization_memberships(organization_id,user_id,role) values($1,$2,'instructor')",[org,teacher.id]);await db.query('insert into public.staff_location_scopes values($1,$2,$3)',[org,teacher.id,loc]);
  await asUser(db,teacher);assert.equal((await db.query('select * from public.student_profiles')).rows.length,0);assert.equal((await db.query('select * from public.student_progress($1)',[student])).rows.length,1);
  await assert.rejects(db.query("select public.save_student_discipline($1,'BJJ','Blue',0,null,true,1)",[student]),/access_denied/);
  await asUser(db,outsider);assert.equal((await db.query('select * from public.student_progress($1)',[student])).rows.length,0);assert.equal((await db.query('select * from public.student_profiles')).rows.length,0);
  await db.exec('reset role');await db.query('delete from public.biometric_consents where student_id=$1',[student]);await db.query('delete from public.billing_incidents where student_id=$1',[student]);await db.query('delete from public.students where id=$1',[student]);
  for(const name of ['student_profiles','student_disciplines','student_grade_history'])assert.equal((await db.query(`select * from public.${name}`)).rows.length,0);
  await db.exec('set role anon');await assert.rejects(db.query('select * from public.student_progress($1)',[student]),/permission denied/);
 }finally{await db.close();}
});
