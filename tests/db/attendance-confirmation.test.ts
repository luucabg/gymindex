import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {asUser,createOrg,database,identity,location} from './harness.ts';

test('Manual register saves atomically, preserves unmarked students and rejects a second coach’s stale changes',async()=>{
 const db=await database();try{
  const owner=await identity(db,'register-owner@example.test'),coach=await identity(db,'register-coach@example.test'),outsider=await identity(db,'register-outside@example.test');
  await asUser(db,owner);
  const org=await createOrg(db,'Synthetic register'),site=await location(db,org,'Main site'),other=await location(db,org,'Other site');
  const present=randomUUID(),unmarked=randomUUID(),otherStudent=randomUUID(),session=randomUUID(),otherSession=randomUUID();
  for(const [id,loc] of [[present,site],[unmarked,site],[otherStudent,other]])await db.query("select public.save_student($1,$2,$3,'Synthetic pupil','BJJ','',true)",[org,loc,id]);
  for(const [id,loc] of [[session,site],[otherSession,other]])await db.query("select public.save_session($1,$2,$3,'Synthetic session','BJJ','2026-11-09T18:00',60,'scheduled')",[org,loc,id]);
  await db.exec('reset role');
  await db.query("insert into public.organization_memberships(organization_id,user_id,role,status) values($1,$2,'instructor','active')",[org,coach.id]);
  await db.query('insert into public.staff_location_scopes(organization_id,location_id,user_id) values($1,$2,$3)',[org,site,coach.id]);
  const apply=(id:string,revision:number,changes:{student_id:string;present:boolean}[],seconds=29)=>db.query('select public.confirm_attendance_register($1,$2,$3,$4)',[id,revision,JSON.stringify(changes),seconds]);
  const list=()=>db.query<{student_id:string;present:boolean}>('select student_id,present from public.attendance_records where session_id=$1',[session]);
  const summary=()=>db.query<{attendance_revision:number;attendance_confirmed_by:string;attendance_duration_seconds:number;attendance_method:string;status:string}>('select attendance_revision,attendance_confirmed_by,attendance_duration_seconds,attendance_method,status from public.class_sessions where id=$1',[session]);
  const mark=[{student_id:present,present:true}];
  await asUser(db,outsider);await assert.rejects(apply(session,0,mark),/access_denied/);
  await asUser(db,coach);await assert.rejects(apply(otherSession,0,[]),/access_denied/);
  await assert.rejects(apply(session,0,[...mark,{student_id:otherStudent,present:true}]),/invalid_student/);
  await assert.rejects(apply(session,0,[...mark,...mark]),/invalid_attendance/);
  assert.deepEqual((await list()).rows,[]);
  await apply(session,0,mark);
  const saved=(await summary()).rows[0];
  assert.deepEqual(saved,{attendance_revision:2,attendance_confirmed_by:coach.id,attendance_duration_seconds:29,attendance_method:'manual',status:'completed'});
  await apply(session,0,mark,34);assert.deepEqual((await summary()).rows[0],saved);
  assert.deepEqual((await list()).rows,mark);
  await asUser(db,owner);
  await assert.rejects(apply(session,0,[{student_id:present,present:false}]),/attendance_changed/);
  assert.deepEqual((await list()).rows,mark);
  await apply(session,saved.attendance_revision,[{student_id:present,present:false}]);
  assert.deepEqual((await list()).rows,[{student_id:present,present:false}]);
  assert.equal((await summary()).rows[0].attendance_confirmed_by,owner.id);
  assert.equal((await db.query('select id from public.dues where organization_id=$1',[org])).rows.length,0);
 }finally{await db.close();}
});
