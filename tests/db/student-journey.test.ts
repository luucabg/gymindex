import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {randomUUID} from 'node:crypto';
import {database,identity,asUser,createOrg,location} from './harness.ts';
import {LEGAL_VERSION} from '../../src/content/legal/version.ts';

type Db=Awaited<ReturnType<typeof database>>;
type Actor=Awaited<ReturnType<typeof identity>>;

async function invitation(db:Db,owner:Actor,name:string,existing?:string){
 await asUser(db,owner);
 const student=existing??randomUUID();
 if(!existing){
  const org=await createOrg(db,name),loc=await location(db,org,name+' mat');
  await db.query("select save_student_details($1,$2,$3,'Synthetic adult','BJJ','White',true,'2000-01-01','')",[org,loc,student]);
 }
 const {rows:[{id}]}=await db.query<{id:string}>("select invite_student_account($1,'journey-learner@example.test','es') id",[student]);
 await db.exec('reset role');
 const {rows:[{token}]}=await db.query<{token:string}>("select payload->>'token' token from email_outbox where dedupe_key=$1",[id]);
 return {student,token};
}
async function fixture(db:Db){
 const owner=await identity(db,'journey-owner@example.test'),other=await identity(db,'journey-other@example.test'),pupil=await identity(db,'journey-learner@example.test');
 const first=await invitation(db,owner,'Origin'),second=await invitation(db,other,'Destination');
 await asUser(db,pupil);
 const accept=(token:string,version:string,locale='pt')=>db.query('select accept_student_account($1,$2,$3)',[token,version,locale]);
 const archives=async()=>(await db.query<{v:{archives:{student_id:string}[]}}>('select student_account_home() v')).rows[0].v.archives;
 return {owner,pupil,first,second,accept,archives};
}

test('linking and keeping a personal history record the displayed terms and language atomically',async()=>{
 const db=await database();try{
  const {pupil,first,accept,archives}=await fixture(db);
  await assert.rejects(accept(first.token,'future'),/student_invitation_invalid/);
  assert.deepEqual(await archives(),[]);
  await accept(first.token,LEGAL_VERSION);
  await accept(first.token,LEGAL_VERSION,'en');
  await db.exec('reset role');
  for(const table of ['student_accounts','student_sports_archives']){
   assert.deepEqual((await db.query('select accepted_version,accepted_locale from public.'+table+' where user_id=$1',[pupil.id])).rows,[{accepted_version:LEGAL_VERSION,accepted_locale:'pt'}]);
  }
  assert.deepEqual((await db.query("select version,locale,scope from account_terms_acceptances where user_id=$1",[pupil.id])).rows,[{version:LEGAL_VERSION,locale:'pt',scope:'student'}]);
 }finally{await db.close();}
});

test('upgrading preserves previous agreements and records the new version only on a fresh request',async()=>{
 const db=await database('202612280115');try{
  const {pupil,owner,first,second,accept}=await fixture(db);
  await accept(first.token,'2026-10-19.2','es');
  await accept(second.token,'2026-10-19','es');
  await db.exec('reset role');
  const current=async()=>(await db.query('select student_id,accepted_version,accepted_locale,accepted_at from student_sports_archives')).rows;
  const before=await current();
  await db.exec(await readFile('supabase/migrations/202612280116_student_journey.sql','utf8'));
  assert.equal(before.length,1);assert.deepEqual(await current(),before);
  await asUser(db,pupil);
  await db.query('select disconnect_student_account($1)',[first.student]);
  await db.exec("reset role; update student_account_invitations set created_at=now()-interval '2 minutes'");
  const next=await invitation(db,owner,'Origin',first.student);
  await asUser(db,pupil);await accept(next.token,LEGAL_VERSION,'pt');
  await db.query("select retain_student_history($1,$2,'en')",[second.student,LEGAL_VERSION]);
  await db.exec('reset role');
  assert.deepEqual((await db.query('select student_id,accepted_version,accepted_locale,frozen_at from student_sports_archives order by accepted_locale')).rows,[
   {student_id:second.student,accepted_version:LEGAL_VERSION,accepted_locale:'en',frozen_at:null},
   {student_id:first.student,accepted_version:LEGAL_VERSION,accepted_locale:'pt',frozen_at:null}
  ]);
  assert.deepEqual((await db.query('select accepted_version,accepted_locale from student_accounts')).rows,[{accepted_version:'2026-10-19',accepted_locale:'es'}]);
 }finally{await db.close();}
});

test('retrying a used invitation cannot recreate a deleted archive or extend a live grant',async()=>{
 const db=await database();try{
  const {pupil,first,second,accept,archives}=await fixture(db);
  await accept(first.token,'2026-10-19.2');
  await accept(second.token,'2026-10-19.2');
  await db.query('select forget_student_history($1)',[first.student]);
  await accept(first.token,'2026-10-19.2');
  assert.deepEqual((await archives()).map(a=>a.student_id),[second.student]);
  const grant=()=>db.query('select share_student_history($1,$2)',[first.student,second.student]);
  await grant();
  await db.exec("reset role;update student_history_shares set granted_at=now()-interval '2 days',expires_at=now()+interval '28 days'");
  const dates=async()=>(await db.query('select granted_at,expires_at from student_history_shares')).rows;
  const before=await dates();
  await asUser(db,pupil);await grant();await db.exec('reset role');
  assert.deepEqual(await dates(),before);
  await db.exec("update student_history_shares set granted_at=now()-interval '32 days',expires_at=now()-interval '2 days'");
  await asUser(db,pupil);await grant();await db.exec('reset role');
  assert.equal((await db.query<{n:number}>("select count(*)::int n from student_history_shares where expires_at>now()")).rows[0].n,1);
 }finally{await db.close();}
});
