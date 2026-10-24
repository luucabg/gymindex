import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {database,identity,asUser,createOrg,location} from './harness.ts';

test('weekly schedules: repeated generation, future changes, exceptions, reminder resolution and isolation',async()=>{
 const db=await database();try{
  const owner=await identity(db,'schedule-owner@example.test'),other=await identity(db,'schedule-other@example.test'),teacher=await identity(db,'schedule-teacher@example.test');
  await asUser(db,owner);const org=await createOrg(db,'Horario sintético'),loc=await location(db,org,'Madrid'),rule=randomUUID();
  const save=(title='Kimono',start='19:00',active=true)=>db.query("select public.save_class_schedule($1,$2,$3,$4,'BJJ',array[1,2,3,4,5,6,7],$5,60,10,$6)",[org,loc,rule,title,start,active]);
  await save();const initial=await db.query<{id:string;starts_at:string}>("select id,starts_at from public.class_sessions where starts_at>now()+interval '1 day' order by starts_at");assert.ok(initial.rows.length>=33);
  await save();assert.deepEqual((await db.query('select id from public.class_sessions order by id')).rows,(await db.query('select distinct id from public.class_sessions order by id')).rows);
  const count=(await db.query<{n:number}>('select count(*)::int n from public.class_sessions')).rows[0].n;
  await db.exec('reset role');await db.query('select private.refresh_class_schedules()');await asUser(db,owner);
  assert.equal((await db.query<{n:number}>('select count(*)::int n from public.class_sessions')).rows[0].n,count);
  const exception=initial.rows[0].id,untouched=initial.rows[1].id;
  await db.query("select public.save_session($1,$2,$3,'Festivo','BJJ',to_char(starts_at at time zone 'Europe/Madrid','YYYY-MM-DD\"T\"HH24:MI'),60,'cancelled') from public.class_sessions where id=$3",[org,loc,exception]);
  await save('Básica','20:00');assert.equal((await db.query<{title:string}>('select title from public.class_sessions where id=$1',[untouched])).rows[0].title,'Básica');
  assert.equal((await db.query<{status:string}>('select status from public.class_sessions where id=$1',[exception])).rows[0].status,'cancelled');
  await save('Básica','20:00',false);assert.equal((await db.query<{status:string}>('select status from public.class_sessions where id=$1',[untouched])).rows[0].status,'cancelled');
  await save('Básica','20:00');assert.equal((await db.query<{status:string}>('select status from public.class_sessions where id=$1',[untouched])).rows[0].status,'scheduled');
  await db.query("select public.resolve_session_photo($1,'skipped')",[untouched]);
  await save('Básica','21:00');assert.equal((await db.query<{local_time:string}>("select to_char(starts_at at time zone 'Europe/Madrid','HH24:MI') local_time from public.class_sessions where id=$1",[untouched])).rows[0].local_time,'20:00');
  await db.query("select public.resolve_session_photo($1,'pending')",[untouched]);await db.query("select public.resolve_session_photo($1,'manual')",[untouched]);
  assert.deepEqual((await db.query('select photo_status,status from public.class_sessions where id=$1',[untouched])).rows,[{photo_status:'manual',status:'completed'}]);
  await assert.rejects(db.query("select public.resolve_session_photo($1,'uploaded')",[untouched]),/invalid_input/);
  await assert.rejects(db.query("select public.resolve_session_photo($1,'skipped')",[exception]),/session_cancelled/);
  await assert.rejects(db.query("select public.save_class_schedule($1,$2,$3,'Bad','BJJ',array[0],'19:00',60,10)",[org,loc,randomUUID()]),/check constraint/);
  await assert.rejects(db.query("select public.save_class_schedule($1,$2,$3,'Bad','BJJ',array[1],'19:00',15,20)",[org,loc,randomUUID()]),/check constraint/);
  await db.exec('reset role');await db.query("insert into public.organization_memberships values($1,$2,'instructor','active')",[org,teacher.id]);await db.query('insert into public.staff_location_scopes values($1,$2,$3)',[org,teacher.id,loc]);
  await asUser(db,teacher);assert.equal((await db.query('select id from public.class_schedules')).rows.length,1);await assert.rejects(save(),/access_denied/);
  await asUser(db,other);await createOrg(db,'Otra academia sintética');assert.equal((await db.query('select id from public.class_schedules')).rows.length,0);assert.equal((await db.query('select * from public.session_photo_tasks($1)',[org])).rows.length,0);await assert.rejects(save(),/access_denied/);await assert.rejects(db.query("select public.resolve_session_photo($1,'pending')",[untouched]),/access_denied/);
  await db.exec('reset role');await db.query("update public.saas_accounts set trial_ends_at=now()-interval '1 day' where organization_id=$1",[org]);await asUser(db,owner);await assert.rejects(save(),/trial_expired/);
 }finally{await db.close();}
});

test('weekly schedule: location wall-clock times, DST offsets, photos and manual registers preserve history',async()=>{
 const db=await database();try{
  const owner=await identity(db,'schedule-dst@example.test');await asUser(db,owner);const org=await createOrg(db,'Horario de prueba'),loc=await location(db,org,'Dublin','Europe/Dublin'),rule=randomUUID();
  await db.query("select public.save_class_schedule($1,$2,$3,'BJJ','BJJ',array[1,2,3,4,5,6,7],'19:00',60,10)",[org,loc,rule]);
  const rows=await db.query<{id:string;starts_at:string;local:string}>("select id,starts_at,to_char(starts_at at time zone 'Europe/Dublin','HH24:MI') local from public.class_sessions order by starts_at");assert.ok(rows.rows.every(r=>r.local==='19:00'));
  // Independently check both sides of the next seasonal change using IANA rules.
  const clocks=await db.query<{summer:string;winter:string}>("select to_char('2027-07-05 19:00'::timestamp at time zone 'Europe/Dublin' at time zone 'UTC','HH24:MI') summer,to_char('2027-12-06 19:00'::timestamp at time zone 'Europe/Dublin' at time zone 'UTC','HH24:MI') winter");assert.deepEqual(clocks.rows,[{summer:'18:00',winter:'19:00'}]);
  const session=rows.rows.at(-1)!.id,student=randomUUID();await db.query("select public.save_student($1,$2,$3,'Alumno sintético','BJJ','',true)",[org,loc,student]);await db.query('select public.record_attendance($1,$2,true)',[session,student]);
  const file=await db.query<{id:string}>("select id from public.reserve_file($1,$2,$3,'class_photo',50)",[org,loc,session]);
  await db.exec('reset role');await db.query("update public.stored_objects set status='ready',final_key='synthetic/validated-photo' where id=$1",[file.rows[0].id]);
  await asUser(db,owner);assert.equal((await db.query<{photo_status:string}>('select photo_status from public.class_sessions where id=$1',[session])).rows[0].photo_status,'uploaded');
  await db.query("select public.save_class_schedule($1,$2,$3,'Changed','BJJ',array[1],'20:00',60,10)",[org,loc,rule]);
  assert.equal((await db.query<{title:string}>('select title from public.class_sessions where id=$1',[session])).rows[0].title,'BJJ');
  await db.query("select public.resolve_session_photo($1,'manual')",[session]);assert.equal((await db.query<{photo_status:string}>('select photo_status from public.class_sessions where id=$1',[session])).rows[0].photo_status,'uploaded');
  await db.exec('reset role');await db.query("update public.stored_objects set status='deleted' where id=$1",[file.rows[0].id]);await asUser(db,owner);assert.equal((await db.query<{photo_status:string}>('select photo_status from public.class_sessions where id=$1',[session])).rows[0].photo_status,'uploaded');
  await db.query("select public.save_location($1,$2,'Dublin','Europe/Madrid')",[org,loc]);
  assert.equal((await db.query<{local:string}>("select distinct to_char(starts_at at time zone 'Europe/Madrid','HH24:MI') local from public.class_sessions where schedule_id=$1 and not schedule_exception and status='scheduled' and starts_at>now()",[rule])).rows[0].local,'20:00');
  // Isolate reminder ranking from generated classes that may be due at test time.
  const taskLoc=await location(db,org,'Madrid para avisos','Europe/Madrid');
  await db.exec('reset role');
  await db.query("insert into public.class_sessions(organization_id,location_id,title,discipline,starts_at) select $1,$2,'Antigua sintética','BJJ',now()-interval '6 days'+make_interval(mins=>n) from generate_series(1,110) n",[org,taskLoc]);
  const due=randomUUID();await db.query("insert into public.class_sessions(id,organization_id,location_id,title,discipline,starts_at) values($1,$2,$3,'Clase actual sintética','BJJ',now()-interval '51 minutes')",[due,org,taskLoc]);
  await asUser(db,owner);const tasks=await db.query<{id:string;timezone:string}>('select * from public.session_photo_tasks($1,$2)',[org,taskLoc]);assert.equal(tasks.rows.length,100);assert.equal(tasks.rows[0].id,due);assert.equal(tasks.rows[0].timezone,'Europe/Madrid');
 }finally{await db.close();}
});
