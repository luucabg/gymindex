import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID,createHash} from 'node:crypto';
import {database,identity,asUser,createOrg,location} from './harness.ts';

test('Square cancellation after a completed hourly poll gets its own durable job without duplicate retries',async()=>{
 const db=await database();try{
  const owner=await identity(db,'square-cancellation-queue@example.test');await asUser(db,owner);
  const org=await createOrg(db,'Synthetic cancellation queue'),loc=await location(db,org,'Synthetic Madrid');
  const entity=randomUUID(),plan=randomUUID(),student=randomUUID(),contract=randomUUID();
  const hash=createHash('sha256').update(contract).digest('hex');
  await db.query("select public.save_billing_entity($1,$2,$3,'Synthetic merchant','ES')",[org,loc,entity]);
  await db.query("select public.start_square_oauth($1,$2,'es')",[entity,hash]);
  const state=(await db.query<{data:{id:string}}>('select public.consume_square_oauth($1) data',[hash])).rows[0].data;
  await db.exec('reset role;set role service_role');
  await db.query("select public.complete_square_oauth($1,'queue-merchant','ES',$2,'v1.synthetic',now()+interval '30 days')",[state.id,JSON.stringify([{id:'queue-location',name:'Synthetic location',status:'ACTIVE',currency:'EUR'}])]);
  await asUser(db,owner);await db.query("select public.assign_square_location($1,'queue-location')",[loc]);
  await db.query("select public.create_membership_plan($1,$2,$3,'Synthetic monthly',1200,'month')",[org,loc,plan]);
  await db.query("select public.save_student($1,$2,$3,'Synthetic student','BJJ','White',true)",[org,loc,student]);
  await db.query("select public.create_student_contract($1,$2,$3,'Synthetic payer','payer@example.test',(now() at time zone 'Europe/Madrid')::date,'Synthetic cancellation terms','square')",[contract,plan,student]);
  await db.query('select public.issue_payer_link($1,$2)',[contract,hash]);
  await db.exec('reset role;set role service_role');await db.query('select public.prepare_square_checkout($1,$2,true)',[hash,contract]);
  // Simulate the external subscription in this isolated database, without API calls.
  await db.exec('reset role');
  await db.query("update public.square_contracts set subscription_id='queue-subscription',customer_id='queue-customer' where contract_id=$1",[contract]);
  await db.query("update public.student_contracts set status='active',provider_period_end=((now() at time zone 'Europe/Madrid')::date+interval '1 month')::date,last_synced_at=now()-interval '7 hours' where id=$1",[contract]);
  // Freeze now() across the scenario so an hour boundary cannot hide the regression.
  await db.exec('begin;set role service_role');
  const prepare=async()=>{
   const lease=(await db.query<{lease:string}>('select public.claim_billing_cycle() lease')).rows[0].lease;assert.ok(lease);
   await db.query('select public.prepare_billing_cycle($1)',[lease]);await db.query('select public.finish_billing_cycle($1)',[lease]);
  };
  const jobs=async()=>(await db.query<{id:string;event_id:string;status:string}>("select id,event_id,status from public.provider_events where provider='square' and event_type='gymindex.square.contract' and object_id=$1 order by created_at,id",[contract])).rows;
  await prepare();const routine=await jobs();assert.equal(routine.length,1);
  await db.exec('reset role');
  await db.query("update public.provider_events set status='completed' where id=$1",[routine[0].id]);
  await db.query('update public.student_contracts set last_synced_at=now() where id=$1',[contract]);
  await asUser(db,owner);const notice=randomUUID();
  await db.query("select public.communicate_cancellation($1,$2,'end_of_period')",[contract,notice]);
  await db.exec('reset role;set role service_role');await prepare();
  const cancelled=await jobs();assert.equal(cancelled.length,2,'A completed hourly poll must not suppress a later cancellation');
  assert.equal(cancelled.filter(j=>j.status==='pending').length,1);
  const cancelJob=cancelled.find(j=>j.id!==routine[0].id)!;assert.match(cancelJob.event_id,/cancellation:/);
  await prepare();assert.deepEqual(await jobs(),cancelled,'Polling a pending cancellation must reuse its job');
  await asUser(db,owner);await db.query("select public.communicate_cancellation($1,$2,'end_of_period')",[contract,notice]);
  await db.exec('reset role;set role service_role');await prepare();assert.deepEqual(await jobs(),cancelled,'Retrying the same notice must not enqueue twice');
  // An earlier effective date is a new intent, even when the original notice time is retained.
  await asUser(db,owner);await db.query("select public.communicate_cancellation($1,$2,'immediate')",[contract,randomUUID()]);
  await db.exec('reset role;set role service_role');await prepare();assert.equal((await jobs()).length,3);
  await db.exec('commit');
  await asUser(db,owner);await assert.rejects(db.query('select public.prepare_billing_cycle($1)',[randomUUID()]),/permission denied/);
  await db.exec('reset role;set role service_role');await assert.rejects(db.query('select public.prepare_billing_cycle_v4($1)',[randomUUID()]),/permission denied/);
 }finally{await db.close();}
});
