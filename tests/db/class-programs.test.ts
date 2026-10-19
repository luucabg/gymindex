import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {database,identity,asUser,createOrg,location} from './harness.ts';
test('class identity, slots, idempotency, conflict rollback, history, legacy guard and tenant permissions',async()=>{
 const db=await database();try{
 const owner=await identity(db,'programs@example.test');await asUser(db,owner);const org=await createOrg(db,'Horario ficticio'),loc=await location(db,org,'Ficticia'),program=randomUUID(),request=randomUUID();
 const slot=(time='09:30')=>({id:randomUUID(),weekdays:[1,2,3],start_time:time,duration_minutes:60,reminder_minutes:10,active:true}),a=slot(),b=slot('19:00');
 const save=(id=program,slots=[a,b],rev=0,req=request,title='BJJ Gi')=>db.query('select public.save_class_program($1,$2,$3,$4,\'BJJ\',\'green\',$5::jsonb,$6,$7)',[org,loc,id,title,JSON.stringify(slots),rev,req]);
 await save();const before=await db.query('select id,starts_at from public.class_sessions order by id');await save();assert.deepEqual((await db.query('select id,starts_at from public.class_sessions order by id')).rows,before.rows);assert.equal((await db.query('select * from public.class_programs')).rows.length,1);assert.equal((await db.query('select * from public.class_schedules')).rows.length,2);
 await assert.rejects(save(program,[{...a,start_time:'11:00'},b],0,request),/schedule_changed/);
 await assert.rejects(save(program,[a,{...b,start_time:'09:30'}],1,randomUUID()),/duplicate_schedule/);
 assert.equal((await db.query<{revision:number}>('select revision from public.class_programs')).rows[0].revision,1);
 await assert.rejects(save(randomUUID(),[slot()],0,randomUUID()),/class_exists/);
 await assert.rejects(save(program,[a,b],0,randomUUID()),/schedule_changed/);
 await assert.rejects(save(program,[{...a,weekdays:[]}],1,randomUUID()),/invalid_slots/);
 await assert.rejects(save(program,[{...a,reminder_minutes:60}],1,randomUUID()),/invalid_slots/);
 await save(randomUUID(),[slot()],0,randomUUID(),'Básica');
 const upcoming=(await db.query<{id:string}>('select id from public.class_sessions where schedule_id=$1 and starts_at>now() order by starts_at limit 1',[a.id])).rows[0];
 await db.query("select public.resolve_session_photo($1,'skipped')",[upcoming.id]);
 await save(program,[{...a,start_time:'10:00'}],1,randomUUID());
 assert.equal((await db.query<{photo_status:string}>('select photo_status from public.class_sessions where id=$1',[upcoming.id])).rows[0].photo_status,'skipped');
 assert.equal((await db.query<{active:boolean}>('select active from public.class_schedules where id=$1',[b.id])).rows[0].active,false);
 assert.equal((await db.query("select id from public.class_sessions where schedule_id=$1 and starts_at>now() and status='scheduled'",[b.id])).rows.length,0);
 await assert.rejects(db.query("select public.save_class_schedule($1,$2,$3,'BJJ Gi','BJJ',array[1],'10:00',60,10)",[org,loc,randomUUID()]),/duplicate_schedule/);
 assert.equal((await db.query<{export:unknown[]}>('select public.export_organization_page($1,\'class_programs\',0) as export',[org])).rows[0].export.length,2);
 await db.exec('reset role');const stranger=await identity(db,'program-stranger@example.test');await asUser(db,stranger);assert.equal((await db.query('select * from public.class_programs')).rows.length,0);await assert.rejects(save(),/access_denied/);
 await db.exec('reset role');const teacher=await identity(db,'program-teacher@example.test');await db.query("insert into public.organization_memberships(organization_id,user_id,role,status) values($1,$2,'instructor','active')",[org,teacher.id]);await db.query('insert into public.staff_location_scopes(organization_id,user_id,location_id) values($1,$2,$3)',[org,teacher.id,loc]);await asUser(db,teacher);assert.equal((await db.query('select * from public.class_programs')).rows.length,2);await assert.rejects(save(),/access_denied/);
 }finally{await db.close();}
});
