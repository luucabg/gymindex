import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {database,identity,asUser,createOrg,location} from './harness.ts';

test('enrolment remains readable after trial or grace expiry without granting writes or widening finance access',async()=>{
 const db=await database();try{
  const owner=await identity(db,'readonly-enrolment@example.test');await asUser(db,owner);
  const org=await createOrg(db,'Lectura sintética'),loc=await location(db,org,'Sede'),student=randomUUID();
  await db.query("select public.save_student($1,$2,$3,'Alumno sintético','BJJ','Blanco',true)",[org,loc,student]);
  for(const state of ['trialing','past_due']){
   await db.exec('reset role');await db.query("update public.saas_accounts set status=$2,trial_ends_at=now()-interval '1 day',payment_grace_ends_at=now()-interval '1 day' where organization_id=$1",[org,state]);
   await asUser(db,owner);assert.equal((await db.query<{v:boolean}>('select public.student_enrolment_status($1) v',[student])).rows[0].v,false);
   await assert.rejects(db.query("select public.create_membership_plan($1,$2,$3,'Prohibido',7500,'month')",[org,loc,randomUUID()]),/trial_expired/);
  }
  await db.exec('reset role');const stranger=await identity(db,'stranger-enrolment@example.test');await asUser(db,stranger);
  await assert.rejects(db.query('select public.student_enrolment_status($1)',[student]),/access_denied/);
  await db.exec('reset role');await db.query("update public.organization_memberships set role='instructor' where organization_id=$1 and user_id=$2",[org,owner.id]);await asUser(db,owner);
  await assert.rejects(db.query('select public.student_enrolment_status($1)',[student]),/access_denied/);
  await db.exec('reset role;set role anon');await assert.rejects(db.query('select public.student_enrolment_status($1)',[student]),/permission denied/);
 }finally{await db.close();}
});
