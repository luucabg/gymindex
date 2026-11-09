import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {database,identity,asUser,createOrg,location} from './harness.ts';

test('Sport edits preserve history and block removal with live dependencies or a stale form',async()=>{
 const db=await database();
 try{
  const owner=await identity(db,'sports-owner@example.test');
  const outsider=await identity(db,'sports-outsider@example.test');
  const instructor=await identity(db,'sports-instructor@example.test');
  await asUser(db,owner);
  const org=await createOrg(db,'Sports fixture');
  const loc=await location(db,org,'Synthetic dojo');
  const change=(previous:string[],next:string[])=>db.query('select public.save_organization_sports($1,$2,$3)',[org,previous,next]);
  const usage=async()=> (await db.query<{discipline:string;schedules:number;upcoming:number;students:number;contracts:number}>('select * from public.organization_sport_usage($1)',[org])).rows.find(sport=>sport.discipline==='Judo');
  await change(['BJJ'],['BJJ',' Judo ']);
  await assert.rejects(change(['BJJ'],['BJJ','Boxing']),/sports_changed/);
  for(const invalid of [[],['BJJ',' bjj '],['BJJ',' '],['BJJ','x'.repeat(61)]]){
   await assert.rejects(change(['BJJ','Judo'],invalid),/invalid_sports/);
  }

  const schedule=randomUUID(),session=randomUUID(),past=randomUUID(),student=randomUUID();
  const updateSchedule=(active:boolean)=>db.query("select public.save_class_schedule($1,$2,$3,'Judo weekly','Judo',array[1,3], '10:00',60,10,$4)",[org,loc,schedule,active]);
  const saveClass=(id:string,status:string,future:boolean)=>db.query("select public.save_session($1,$2,$3,'Judo class','Judo',to_char(now()+case when $5 then interval '2 days' else interval '-2 days' end,'YYYY-MM-DD\"T\"HH24:MI'),60,$4)",[org,loc,id,status,future]);
  await updateSchedule(true);
  await saveClass(session,'scheduled',true);
  await saveClass(past,'completed',false);
  const before=(await db.query('select * from public.class_sessions where id=$1',[past])).rows[0];
  assert.equal(Number((await usage())?.schedules),1);
  assert.ok(Number((await usage())?.upcoming)>0);
  await assert.rejects(change(['BJJ','Judo'],['BJJ']),/sport_in_use/);

  await updateSchedule(false);
  await saveClass(session,'cancelled',true);
  await db.query("select public.save_student($1,$2,$3,'Synthetic Judoka','Judo','White',true)",[org,loc,student]);
  assert.equal(Number((await usage())?.students),1);
  await assert.rejects(change(['BJJ','Judo'],['BJJ']),/sport_in_use/);
  await db.query("select public.save_student($1,$2,$3,'Synthetic Judoka','Judo','White',false)",[org,loc,student]);
  await change(['BJJ','Judo'],['BJJ']);
  await change(['BJJ','Judo'],['BJJ']);
  assert.deepEqual((await db.query('select * from public.class_sessions where id=$1',[past])).rows[0],before);
  assert.equal(Number((await db.query<{n:number}>("select count(*) n from public.audit_events where organization_id=$1 and action='organization.sports_updated'",[org])).rows[0].n),2);
  await assert.rejects(saveClass(randomUUID(),'scheduled',true),/invalid_discipline/);
  await assert.rejects(updateSchedule(true),/invalid_discipline/);
  await db.query("select public.save_student($1,$2,$3,'Corrected historical name','Judo','White',false)",[org,loc,student]);
  await assert.rejects(db.query("select public.save_student($1,$2,$3,'Synthetic Judoka','Judo','White',true)",[org,loc,student]),/invalid_discipline/);
  await change(['BJJ'],['BJJ','Judo']);
  await saveClass(randomUUID(),'scheduled',true);

  await db.exec('reset role');
  await db.query("insert into public.organization_memberships values($1,$2,'instructor','active')",[org,instructor.id]);
  for(const actor of [outsider,instructor]){
   await asUser(db,actor);
   await assert.rejects(change(['BJJ'],['BJJ','Judo']),/access_denied/);
   await assert.rejects(usage(),/access_denied/);
  }
 }finally{await db.close();}
});
