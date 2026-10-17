import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {database,identity,asUser,createOrg,location} from './harness.ts';

test('V5 A12: SaaS arrears preserve reading and student cancellation; recovery restores writes without changing tuition',async()=>{
 const db=await database();try{
 const owner=await identity(db,'saas-arrears@example.test');await asUser(db,owner);const org=await createOrg(db,'SaaS arrears'),loc=await location(db,org,'Test');
 const student=randomUUID(),plan=randomUUID(),contract=randomUUID();
 await db.query("select public.save_billing_entity($1,$2,$3,'Synthetic entity','ES')",[org,loc,randomUUID()]);await db.query("select public.create_plan($1,$2,$3,'BJJ monthly',4900)",[org,loc,plan]);
 await db.query("select public.save_student($1,$2,$3,'Synthetic student','BJJ','',true)",[org,loc,student]);await db.query("select public.create_student_contract($1,$2,$3,'Synthetic payer','payer@example.test',current_date,'Synthetic agreed terms','manual')",[contract,plan,student]);
 await db.exec('reset role');await db.query("update public.saas_accounts set status='past_due' where organization_id=$1",[org]);await asUser(db,owner);
 assert.equal((await db.query('select id from public.students where id=$1',[student])).rows.length,1);
 await assert.rejects(db.query("select public.save_student($1,$2,$3,'Changed name','BJJ','',true)",[org,loc,student]),/trial_expired/);
 await db.query("select public.communicate_cancellation($1,$2,'end_of_period',null,'SaaS is unpaid')",[contract,randomUUID()]);
 assert.equal((await db.query('select * from public.contract_notices where contract_id=$1',[contract])).rows.length,1);
 const before=(await db.query('select * from public.student_contracts where id=$1',[contract])).rows;
 await db.exec('reset role');await db.query("update public.saas_accounts set status='active',current_period_end=now()+interval '1 month' where organization_id=$1",[org]);await asUser(db,owner);
 await db.query("select public.save_student($1,$2,$3,'Changed name','BJJ','',true)",[org,loc,student]);
 assert.deepEqual((await db.query('select * from public.student_contracts where id=$1',[contract])).rows,before);
 assert.equal((await db.query('select organization_id from public.saas_accounts where organization_id=$1',[org])).rows.length,1);
 }finally{await db.close();}
});

test('Checkout survives 23h30, changes period only after confirmed expiry, and fences old retries',async()=>{
 const db=await database();try{
  const owner=await identity(db,'checkout-lifecycle@example.test');await asUser(db,owner);
  const org=await createOrg(db,'Checkout lifecycle');await location(db,org,'Sede');
  const prepare=(interval:string)=>db.query<{id:string}>("select (public.prepare_billing_operation($1,'saas_checkout',$1,$2)).id",[org,interval]);
  const first=(await prepare('month')).rows[0].id;
  await db.exec('reset role;set role service_role');await db.query("select public.complete_billing_operation($1,'cs_test_old','https://checkout.stripe.com/old')",[first]);
  await db.exec('reset role');await db.query("update public.billing_operations set created_at=now()-interval '23 hours 30 minutes' where id=$1",[first]);
  await asUser(db,owner);assert.equal((await prepare('month')).rows[0].id,first);assert.equal((await prepare('year')).rows[0].id,first);
  await assert.rejects(db.query("select public.retire_checkout($1,'cs_test_old')",[first]),/permission denied/);
  await db.exec('reset role;set role service_role');await assert.rejects(db.query("select public.retire_checkout($1,'wrong')",[first]),/operation_conflict/);
  await db.query("select public.retire_checkout($1,'cs_test_old')",[first]);await db.query("select public.retire_checkout($1,'cs_test_old')",[first]);
  await assert.rejects(db.query("select public.complete_billing_operation($1,'cs_test_old')",[first]),/operation_conflict/);
  await asUser(db,owner);const second=(await prepare('year')).rows[0].id;assert.notEqual(second,first);assert.equal((await prepare('year')).rows[0].id,second);
  await db.exec('reset role');await db.query("update public.billing_operations set created_at=now()-interval '25 hours' where id=$1",[second]);
  await asUser(db,owner);await assert.rejects(prepare('year'),/reconciliation_required/);
 }finally{await db.close();}
});

test('Paid location expansion requires an owner, a confirmed quote and provider reconciliation',async()=>{
 const db=await database();try{
  const owner=await identity(db,'saas-expansion@example.test'),other=await identity(db,'saas-other@example.test');await asUser(db,owner);
  const org=await createOrg(db,'Expansion fixture');await location(db,org,'Sede');
  const op=(await db.query<{id:string}>("select (public.prepare_billing_operation($1,'saas_checkout',$1,'month')).id",[org])).rows[0].id;
  await db.exec('reset role;set role service_role');await db.query("select public.bind_saas_customer($1,'cus_expansion')",[org]);
  const event=(await db.query<{id:string}>("select public.ingest_stripe_event('acct_platform','acct_platform','evt_expansion','customer.subscription.updated','sub_expansion') id")).rows[0].id;
  await db.query('select * from public.claim_provider_event_by_id($1)',[event]);
  const apply=(seats:number)=>db.query("select public.apply_subscription($1,'acct_platform','acct_platform','sub_expansion','cus_expansion','active',now()+interval '30 days',$2,$3,1)",[op,seats,event]);
  await apply(1);
  await asUser(db,other);await assert.rejects(db.query('select public.prepare_saas_change($1,2)',[org]),/access_denied/);
  await asUser(db,owner);await assert.rejects(location(db,org,'Second'),/location_limit/);
  const change=(await db.query<{id:string}>('select (public.prepare_saas_change($1,2)).id',[org])).rows[0].id;
  assert.equal((await db.query<{id:string}>('select (public.prepare_saas_change($1,2)).id',[org])).rows[0].id,change);
  await assert.rejects(db.query('select public.submit_saas_change($1)',[change]),/permission denied/);
  await db.exec('reset role;set role service_role');await assert.rejects(db.query('select public.submit_saas_change($1)',[change]),/invalid_change/);
  await db.query('select public.quote_saas_change($1,1400)',[change]);await assert.rejects(apply(2),/unauthorized_quantity/);
  await db.query('select public.submit_saas_change($1)',[change]);await db.query('select public.submit_saas_change($1)',[change]);
  await asUser(db,owner);await assert.rejects(location(db,org,'Second'),/location_limit/);await assert.rejects(db.query('select public.prepare_saas_change($1,3)',[org]),/operation_pending/);
  await db.exec('reset role;set role service_role');await apply(2);await apply(2);await assert.rejects(apply(3),/unauthorized_quantity/);
  await asUser(db,owner);await location(db,org,'Second');await assert.rejects(location(db,org,'Third'),/location_limit/);
  assert.equal((await db.query<{status:string}>('select status from public.saas_changes where id=$1',[change])).rows[0].status,'applied');
  const next=(await db.query<{id:string}>('select (public.prepare_saas_change($1,3)).id',[org])).rows[0].id;
  await db.exec('reset role;set role service_role');
  await db.query('select public.quote_saas_change($1,1400)',[next]);await db.query('select public.submit_saas_change($1)',[next]);
  await db.exec('reset role');await db.query("update public.saas_changes set submitted_at=now()-interval '2 days' where id=$1",[next]);
  await db.exec('set role service_role');await assert.rejects(db.query('select public.submit_saas_change($1)',[next]),/reconciliation_required/);
  await db.query("select public.bind_saas_change_invoice($1,'in_void')",[next]);
  await db.query('select public.submit_saas_change($1)',[next]);
  await assert.rejects(db.query("select public.expire_saas_change($1,'wrong')",[next]),/change_conflict/);
  await db.query("select public.expire_saas_change($1,'in_void')",[next]);
  await asUser(db,owner);assert.notEqual((await db.query<{id:string}>('select (public.prepare_saas_change($1,3)).id',[org])).rows[0].id,next);
 }finally{await db.close();}
});
