import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {database,identity,asUser,createOrg,location} from './harness.ts';

test('student accounts require explicit verified invitations and isolate sports sharing, expiry and withdrawal',async()=>{
 const db=await database();try{
  const owner=await identity(db,'student-owner@example.test'),other=await identity(db,'student-other@example.test'),pupil=await identity(db,'student-person@example.test'),outsider=await identity(db,'student-outsider@example.test'),unverified=await identity(db,'student-unverified@example.test',false);
  await asUser(db,owner);const org=await createOrg(db,'Source synthetic'),loc=await location(db,org,'Source mat'),s=randomUUID(),minor=randomUUID();
  await db.query("select save_student_details($1,$2,$3,'Adult synthetic','BJJ','White',true,'2000-01-01','SECRETID')",[org,loc,s]);
  await db.query("select save_student_details($1,$2,$3,'Minor synthetic','BJJ','White',true,'2020-01-01','')",[org,loc,minor]);
  await db.query("select save_student_discipline($1,'BJJ','Red',10,'2025-01-01',true,1,null,'Synthetic federation')",[s]);
  const h=(await db.query<{id:number}>('select id from student_grade_history order by id desc limit 1')).rows[0].id;
  const diploma=()=>db.query('select * from public.graduation_diploma($1,$2)',[s,h]);
  assert.equal((await diploma()).rows.length,0,'a recorded rank is not a diploma');
  await db.query("select attest_student_grade($1,'Professor synthetic')",[h]);
  await db.query("select attest_student_grade($1,'Professor synthetic')",[h]);
  const expectedDiploma={
   student_name:'Adult synthetic',academy:'Source synthetic',location:'Source mat',discipline:'BJJ',
   grade:'Red',degrees:10,grade_color:null,effective_on:new Date('2025-01-01T00:00:00Z'),professor:'Professor synthetic',
  };
  assert.deepEqual((await diploma()).rows,[expectedDiploma]);
  assert.equal((await db.query('select * from public.graduation_diploma($1,$2)',[minor,h])).rows.length,0);
  const manifest=(await db.query<{v:{tables:string[]}}>('select export_organization_page($1) v',[org])).rows[0].v;
  assert.ok(manifest.tables.includes('student_grade_attestations'));
  assert.equal((await db.query<{v:unknown[]}>('select export_organization_page($1,$2) v',[org,'student_grade_attestations'])).rows[0].v.length,1);
  await assert.rejects(db.query("select invite_student_account($1,'child@example.test','es')",[minor]),/adult_birth_date_required/);
  const invite=(await db.query<{id:string}>("select invite_student_account($1,'student-person@example.test','es') id",[s])).rows[0].id;
  await assert.rejects(db.query("select invite_student_account($1,'student-person@example.test','es')",[s]),/rate_limited/);
  await db.exec('reset role');const token=(await db.query<{token:string}>("select payload->>'token' token from email_outbox where dedupe_key=$1",[invite])).rows[0].token;
  assert.equal(token.length,64);assert.equal((await db.query('select * from student_grade_attestations')).rows.length,1);
  await asUser(db,outsider);assert.equal((await db.query('select * from student_invitation_preview($1)',[token])).rows.length,0);await assert.rejects(db.query("select accept_student_account($1,'2026-10-19')",[token]),/student_invitation_invalid/);
  await asUser(db,unverified);await assert.rejects(db.query('select student_account_home()'),/access_denied/);
  await asUser(db,pupil);assert.equal((await db.query('select * from student_invitation_preview($1)',[token])).rows.length,1);
  await db.query("select accept_student_account($1,'2026-10-19')",[token]);await db.query("select accept_student_account($1,'2026-10-19')",[token]);
  assert.deepEqual((await diploma()).rows,[expectedDiploma],'the linked adult can download their own diploma');
  assert.equal((await db.query('select * from organization_memberships')).rows.length,0,'no administrative membership granted');
  assert.equal((await db.query('select * from students')).rows.length,0,'raw academy rows remain private');
  await assert.rejects(db.query('select * from student_account_invitations'),/permission denied/);
  await assert.rejects(db.query('select * from student_grade_attestations'),/permission denied/);
  const home=(await db.query<{v:{academies:{student_id:string}[]}}>('select student_account_home() v')).rows[0].v;assert.equal(home.academies[0].student_id,s);
  await asUser(db,other);const org2=await createOrg(db,'Recipient synthetic'),loc2=await location(db,org2,'Recipient mat'),s2=randomUUID();
  await db.query("select save_student_details($1,$2,$3,'Same adult synthetic','BJJ','White',true,'2000-01-01','OTHERSECRET')",[org2,loc2,s2]);
  const invite2=(await db.query<{id:string}>("select invite_student_account($1,'student-person@example.test','en') id",[s2])).rows[0].id;
  await db.exec('reset role');const token2=(await db.query<{token:string}>("select payload->>'token' token from email_outbox where dedupe_key=$1",[invite2])).rows[0].token;
  await asUser(db,pupil);await db.query("select accept_student_account($1,'2026-10-19')",[token2]);
  assert.equal((await db.query<{v:{total:number}}>('select student_sports_history() v')).rows[0].v.total,3);
  await asUser(db,other);assert.equal((await db.query<{v:{total:number}}>('select student_sports_history($1) v',[s2])).rows[0].v.total,0);
  await assert.rejects(db.query('select share_student_history($1,$2)',[s,s2]),/invalid_history_share/);
  await asUser(db,pupil);await db.query('select share_student_history($1,$2)',[s,s2]);
  await asUser(db,other);const shared=(await db.query<{v:{total:number;items:Record<string,unknown>[]}}>('select student_sports_history($1) v',[s2])).rows[0].v;
  assert.equal((await db.query<{v:unknown[]}>('select export_organization_page($1,$2) v',[org2,'student_grade_attestations'])).rows[0].v.length,0,'sharing cannot copy another academy attestation into a tenant export');
  assert.equal(shared.total,2);assert.equal(shared.items[0].professor,'Professor synthetic');
  assert.equal(shared.items[0].grade_federation,'Synthetic federation');
  assert.equal((await diploma()).rows.length,0,'permission to see shared history does not grant access to its diploma');
  assert.deepEqual(Object.keys(shared.items[0]).sort(),['id','student_id','academy','location','discipline','grade','degrees','color','effective_on','recorded_at','professor','confirmed_at','captured_at','frozen_at','withdrawn_at','grade_federation'].sort());
  assert.ok(!JSON.stringify(shared).includes('SECRET'));await assert.rejects(db.query("select attest_student_grade($1,'Intruder')",[h]),/access_denied/);
  await asUser(db,outsider);await assert.rejects(db.query('select student_sports_history($1)',[s2]),/access_denied/);assert.equal((await db.query<{v:{total:number}}>('select student_sports_history() v')).rows[0].v.total,0);
  await asUser(db,owner);await db.query("select attest_student_grade($1,'',true)",[h]);await asUser(db,other);assert.equal((await db.query<{v:{items:{professor:string|null}[]}}>('select student_sports_history($1) v',[s2])).rows[0].v.items[0].professor,null);
  await asUser(db,owner);assert.equal((await diploma()).rows.length,0,'withdrawing the confirmation stops new downloads');
  await asUser(db,pupil);assert.equal((await diploma()).rows.length,0);
  await asUser(db,pupil);await db.query('select share_student_history($1,$2,true)',[s,s2]);await asUser(db,other);assert.equal((await db.query<{v:{total:number}}>('select student_sports_history($1) v',[s2])).rows[0].v.total,0);
  await asUser(db,pupil);await db.query('select share_student_history($1,$2)',[s,s2]);await db.exec('reset role');await db.exec("update student_history_shares set expires_at=now()-interval '1 second'");await asUser(db,other);assert.equal((await db.query<{v:{total:number}}>('select student_sports_history($1) v',[s2])).rows[0].v.total,0);
  await asUser(db,pupil);await db.query('select share_student_history($1,$2)',[s,s2]);await db.query('select disconnect_student_account($1)',[s]);
  await db.exec('reset role');assert.equal((await db.query('select * from student_history_shares')).rows.length,0);assert.equal((await db.query('select * from students where id=$1',[s])).rows.length,1);
  await asUser(db,pupil);await db.query('select close_student_account()');assert.equal((await db.query<{v:{enabled:boolean}}>('select student_account_home() v')).rows[0].v.enabled,false);
  await db.exec('reset role');assert.equal((await db.query('select * from student_account_links')).rows.length,0);assert.equal((await db.query('select * from students')).rows.length,3);
  await db.exec('set role anon');await assert.rejects(db.query('select student_account_home()'),/permission denied/);
 }finally{await db.close();}
});

test('student history respects staff location scopes, immutable source records, pagination and session revocation',async()=>{
 const db=await database();try{
  const owner=await identity(db,'scope-owner@example.test'),teacher=await identity(db,'scope-teacher@example.test'),pupil=await identity(db,'scope-pupil@example.test');
  await asUser(db,owner);const org=await createOrg(db,'Scope synthetic'),loc=await location(db,org,'Visible mat'),s=randomUUID();
  await db.query("select save_student_details($1,$2,$3,'Synthetic adult','BJJ','White',true,'2000-01-01','')",[org,loc,s]);
  const id=(await db.query<{id:string}>("select invite_student_account($1,'scope-pupil@example.test','pt') id",[s])).rows[0].id;
  await db.exec('reset role');const token=(await db.query<{token:string}>("select payload->>'token' token from email_outbox where dedupe_key=$1",[id])).rows[0].token;
  await db.query("insert into organization_memberships(organization_id,user_id,role) values($1,$2,'instructor')",[org,teacher.id]);
  await asUser(db,teacher);await assert.rejects(db.query('select student_sports_history($1)',[s]),/access_denied/);
  await db.exec('reset role');await db.query('insert into staff_location_scopes values($1,$2,$3)',[org,teacher.id,loc]);await asUser(db,teacher);
  assert.equal((await db.query<{v:{total:number}}>('select student_sports_history($1) v',[s])).rows[0].v.total,0);
  await assert.rejects(db.query("select invite_student_account($1,'scope-pupil@example.test','es')",[s]),/access_denied/);
  await asUser(db,pupil);await db.query("select accept_student_account($1,'2026-10-19','pt')",[token]);
  await db.exec('reset role');assert.equal((await db.query<{accepted_locale:string}>('select accepted_locale from student_accounts where user_id=$1',[pupil.id])).rows[0].accepted_locale,'pt');
  await db.query("insert into student_grade_history(organization_id,location_id,discipline_id,grade,degrees,recorded_by) select $1,$2,d.id,'White',0,$3 from student_disciplines d cross join generate_series(1,34) where student_id=$4",[org,loc,owner.id,s]);
  await asUser(db,pupil);const first=(await db.query<{v:{total:number;items:{id:number}[]}}>('select student_sports_history(null,0) v')).rows[0].v,second=(await db.query<{v:{items:{id:number}[]}}>('select student_sports_history(null,1) v')).rows[0].v;
  assert.equal(first.total,35);assert.equal(first.items.length,30);assert.equal(second.items.length,5);assert.equal(new Set([...first.items,...second.items].map(i=>i.id)).size,35);
  await assert.rejects(db.query("select attest_student_grade($1,'Impersonated')",[first.items[0].id]),/access_denied/);
  await db.exec('reset role');await db.query('delete from auth.sessions where id=$1',[pupil.session]);await asUser(db,pupil);await assert.rejects(db.query('select student_sports_history()'),/access_denied/);
 }finally{await db.close();}
});

test('invitation cancellation, expiry, removed inviter permissions and corrected age revoke personal access',async()=>{
 const db=await database();try{
  const owner=await identity(db,'lifecycle-owner@example.test'),pupil=await identity(db,'lifecycle-pupil@example.test');await asUser(db,owner);const org=await createOrg(db,'Lifecycle synthetic'),loc=await location(db,org,'Lifecycle mat'),s=randomUUID();
  await db.query("select save_student_details($1,$2,$3,'Synthetic adult','BJJ','White',true,'2000-01-01','')",[org,loc,s]);
  const invite=async()=>{await asUser(db,owner);const i=(await db.query<{id:string}>("select invite_student_account($1,'lifecycle-pupil@example.test','es') id",[s])).rows[0].id;await db.exec('reset role');const token=(await db.query<{token:string}>("select payload->>'token' token from email_outbox where dedupe_key=$1",[i])).rows[0].token;return{id:i,token};};
  let i=await invite();await asUser(db,owner);await db.query('select revoke_student_invitation($1)',[i.id]);await asUser(db,pupil);await assert.rejects(db.query("select accept_student_account($1,'2026-10-19')",[i.token]),/student_invitation_invalid/);
  await db.exec('reset role');await db.exec("update student_account_invitations set created_at=now()-interval '2 minutes'");i=await invite();await db.exec("update student_account_invitations set expires_at=now()-interval '1 second',created_at=now()-interval '2 minutes'");await asUser(db,pupil);await assert.rejects(db.query("select accept_student_account($1,'2026-10-19')",[i.token]),/student_invitation_invalid/);
  i=await invite();await db.query('delete from organization_memberships where user_id=$1',[owner.id]);await asUser(db,pupil);await assert.rejects(db.query("select accept_student_account($1,'2026-10-19')",[i.token]),/student_invitation_invalid/);
  await db.exec('reset role');await db.query("insert into organization_memberships(organization_id,user_id,role) values($1,$2,'owner')",[org,owner.id]);await asUser(db,pupil);await db.query("select accept_student_account($1,'2026-10-19')",[i.token]);
  await asUser(db,owner);await db.query("select save_student_details($1,$2,$3,'Synthetic adult','BJJ','White',true,'2020-01-01','')",[org,loc,s]);await asUser(db,pupil);assert.equal((await db.query('select * from student_account_links')).rows.length,0);
 }finally{await db.close();}
});
