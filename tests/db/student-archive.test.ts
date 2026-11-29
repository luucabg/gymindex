import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {database,identity,asUser,createOrg,location} from './harness.ts';

test('personal history survives tenant deletion, remains private and can be shared, revoked and erased independently',async()=>{
 const db=await database('202610190074');try{
  const owner=await identity(db,'archive-owner@example.test'),targetOwner=await identity(db,'archive-target@example.test'),pupil=await identity(db,'archive-person@example.test'),stranger=await identity(db,'archive-stranger@example.test');
  const setup=async(actor:typeof owner,name:string,version:string)=>{
   await asUser(db,actor);const org=await createOrg(db,name),loc=await location(db,org,name+' mat'),student=randomUUID();
   await db.query("select save_student_details($1,$2,$3,'Fictitious adult','BJJ','White',true,'2000-01-01','NO-COPY-ID')",[org,loc,student]);
   const id=(await db.query<{id:string}>("select invite_student_account($1,'archive-person@example.test','es') id",[student])).rows[0].id;
   await db.exec('reset role');const token=(await db.query<{token:string}>("select payload->>'token' token from email_outbox where dedupe_key=$1",[id])).rows[0].token;
   await asUser(db,pupil);await db.query('select accept_student_account($1,$2)',[token,version]);return{org,loc,student,token};
  };
  const source=await setup(owner,'Archive source','2026-10-19');
  await db.exec('reset role');await db.exec(await readFile('supabase/migrations/202610190075_personal_sports_archive.sql','utf8'));
  const target=await setup(targetOwner,'Archive target','2026-10-19.2');
  await db.exec('reset role');assert.equal((await db.query('select * from student_sports_archives where student_id=$1',[source.student])).rows.length,0,'old acceptance cannot create a personal copy');
  await asUser(db,stranger);await assert.rejects(db.query("select retain_student_history($1,'2026-10-19.2','es')",[source.student]),/access_denied/);await assert.rejects(db.query('select * from student_sports_records'),/permission denied/);
  await asUser(db,pupil);await assert.rejects(db.query("select retain_student_history($1,'2026-10-19','es')",[source.student]),/access_denied/);
  await db.query("select retain_student_history($1,'2026-10-19.2','pt')",[source.student]);await db.query("select retain_student_history($1,'2026-10-19.2','pt')",[source.student]);
  const history=async(target?:string)=>(await db.query<{v:{total:number;items:{id:number;student_id:string;grade:string;professor:string|null;confirmed_at:string|null;frozen_at:string|null;withdrawn_at:string|null}[]}}>('select student_sports_history($1) v',[target??null])).rows[0].v;
  assert.equal((await history()).total,2,'retry does not duplicate records');
  await asUser(db,owner);await db.query("select save_student_discipline($1,'BJJ','Blue',2,'2025-01-01',true,1)",[source.student]);
  const h=(await db.query<{id:number}>('select max(id) id from student_grade_history')).rows[0].id;
  await db.query("select attest_student_grade($1,'Professor fictitious')",[h]);
  await asUser(db,pupil);assert.equal((await history()).items[0].professor,'Professor fictitious');
  await asUser(db,owner);await db.query("select attest_student_grade($1,'',true)",[h]);await asUser(db,pupil);assert.equal((await history()).items[0].professor,null);
  await asUser(db,owner);await db.query("select attest_student_grade($1,'Professor corrected')",[h]);
  await db.exec('reset role');await db.query("update student_grade_history set degrees=3 where id=$1",[h]);
  await asUser(db,pupil);assert.equal((await history()).items[0].confirmed_at,null,'changing a confirmed rank invalidates its confirmation');
  await asUser(db,owner);await db.query("select attest_student_grade($1,'Professor corrected')",[h]);
  await asUser(db,pupil);await db.query('select share_student_history($1,$2)',[source.student,target.student]);
  await asUser(db,targetOwner);assert.equal((await history(target.student)).total,2);
  await asUser(db,stranger);await assert.rejects(db.query('select student_sports_history($1)',[target.student]),/access_denied/);await assert.rejects(db.query('select forget_student_history($1)',[source.student]),/access_denied/);
  await db.exec('reset role');await db.exec("update private.trial_policy set enabled=true");
  await db.query("insert into trial_retention(organization_id,trial_ends_at,delete_after,state) values($1,now()-interval '40 days',now()-interval '1 day','purging') on conflict(organization_id) do update set state='purging',delete_after=now()-interval '1 day'",[source.org]);
  assert.equal((await db.query<{n:number}>('select purge_closed_trials() n')).rows[0].n,1);
  assert.equal((await db.query('select * from students where id=$1',[source.student])).rows.length,0);
  assert.equal((await db.query('select * from student_grade_history where id=$1',[h])).rows.length,0);
  await asUser(db,pupil);const retained=await history();assert.equal(retained.total,3);assert.equal(retained.items[0].professor,'Professor corrected');assert.ok(retained.items[0].frozen_at);assert.equal(retained.items[0].withdrawn_at,null,'tenant purge must not imply a withdrawn graduation');
  assert.ok(!JSON.stringify(retained).includes('NO-COPY-ID'));
  await asUser(db,targetOwner);assert.equal((await history(target.student)).total,0,'source removal revokes sharing without erasing history');
  await asUser(db,pupil);await db.query('select share_student_history($1,$2)',[source.student,target.student]);
  await asUser(db,targetOwner);assert.equal((await history(target.student)).total,2,'former academy history can be shared with current academy');
  await asUser(db,pupil);await db.query('select share_student_history($1,$2,true)',[source.student,target.student]);await asUser(db,targetOwner);assert.equal((await history(target.student)).total,0);
  await asUser(db,pupil);await db.query('select share_student_history($1,$2)',[source.student,target.student]);await db.exec('reset role');await db.exec("update student_history_shares set expires_at=now()-interval '1 second'");await asUser(db,targetOwner);assert.equal((await history(target.student)).total,0);
  await asUser(db,pupil);await db.query('select forget_student_history($1)',[source.student]);assert.equal((await history()).total,1);
  await db.query('select close_student_account()');assert.equal((await history()).total,0);await db.exec('reset role');assert.equal((await db.query('select * from student_sports_records')).rows.length,0);assert.equal((await db.query('select * from students where id=$1',[target.student])).rows.length,1);
 }finally{await db.close();}
});

test('unlink freezes copies, relink is idempotent, age corrections and account deletion remove personal copies',async()=>{
 const db=await database();try{
  const owner=await identity(db,'freeze-owner@example.test'),pupil=await identity(db,'freeze-person@example.test');
  await asUser(db,owner);const org=await createOrg(db,'Freeze synthetic'),loc=await location(db,org,'Freeze mat'),s=randomUUID();
  await db.query("select save_student_details($1,$2,$3,'Adult synthetic','BJJ','White',true,'2000-01-01','')",[org,loc,s]);
  const invite=async()=>{await asUser(db,owner);const id=(await db.query<{id:string}>("select invite_student_account($1,'freeze-person@example.test','es') id",[s])).rows[0].id;await db.exec('reset role');const token=(await db.query<{token:string}>("select payload->>'token' token from email_outbox where dedupe_key=$1",[id])).rows[0].token;await asUser(db,pupil);await db.query("select accept_student_account($1,'2026-10-19.2')",[token]);};
  await invite();await db.query('select disconnect_student_account($1)',[s]);await asUser(db,owner);await db.query("select save_student_discipline($1,'BJJ','Red',10,'2025-01-01',true,1,null,'Federación ficticia')",[s]);
  await asUser(db,pupil);assert.equal((await db.query<{v:{total:number}}>('select student_sports_history() v')).rows[0].v.total,1,'updates after unlink do not change frozen copy');
  await db.exec('reset role');await db.exec("update student_account_invitations set created_at=now()-interval '2 minutes'");await invite();
  const relinked=(await db.query<{v:{total:number;items:{degrees:number;grade_federation:string|null}[]}}>('select student_sports_history() v')).rows[0].v;
  assert.equal(relinked.total,2,'relink catches up without duplicates');
  assert.equal(relinked.items.find(rank=>rank.degrees===10)?.grade_federation,'Federación ficticia');
  await db.query('select forget_student_history($1)',[s]);await asUser(db,owner);await db.query("select save_student_discipline($1,'BJJ','Blue',2,'2025-01-02',true,2)",[s]);await db.exec('reset role');assert.equal((await db.query('select * from student_sports_records')).rows.length,0,'forget must stop future copies');
  await asUser(db,pupil);await db.query("select retain_student_history($1,'2026-10-19.2','es')",[s]);
  await asUser(db,owner);await db.query("select save_student_details($1,$2,$3,'Corrected minor','BJJ','White',true,'2020-01-01','')",[org,loc,s]);
  await db.exec('reset role');assert.equal((await db.query('select * from student_sports_records')).rows.length,0);assert.equal((await db.query('select * from student_account_links')).rows.length,0);
 }finally{await db.close();}
});
