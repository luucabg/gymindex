import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {database,identity,asUser,createOrg,location} from './harness.ts';

test('Connect separates live approval from SaaS, charges an approved seller once and keeps payment history scoped',async()=>{
 const db=await database();
 try{
  const owner=await identity(db,'owner-connect@example.test'),other=await identity(db,'wrong-connect@example.test');
  await asUser(db,owner);const org=await createOrg(db,'Connect demo'),site=await location(db,org,'Demo');
  const entity=randomUUID(),student=randomUUID(),plan=randomUUID(),contract=randomUUID();
  await db.query("select public.save_billing_entity($1,$2,$3,'Test academy','ES')",[org,site,entity]);
  await db.query("select public.save_student($1,$2,$3,'Demo student','BJJ','White',true)",[org,site,student]);
  await db.query("select public.create_membership_plan($1,$2,$3,'One month',6200,'once')",[org,site,plan]);
  const service=()=>db.exec('reset role;set role service_role');
  const bind=(env='live',account='acct_Seller')=>db.query("select public.bind_connect_account($1,$2,$3,true,true)",[entity,account,env]);
  const scope=async()=> (await db.query<{mode:string|null}>("select public.connect_account_scope($1) as mode",[entity])).rows[0].mode;
  await assert.rejects(bind(),/permission denied/);await service();
  assert.equal(await scope(),'sandbox');await assert.rejects(bind(),/connect_unavailable/);
  await db.exec("reset role;update private.saas_provider_policy set environment='live',account_id='acct_1URcU0L1q22tuLIq'");await service();
  assert.equal(await scope(),null);await assert.rejects(bind(),/connect_unavailable/);
  await assert.rejects(db.query("insert into private.stripe_connect_authorizations(billing_entity_id) values($1)",[entity]),/permission denied/);
  await db.exec('reset role');await db.query("insert into private.stripe_connect_authorizations(billing_entity_id) values($1)",[entity]);
  await service();assert.equal(await scope(),'live');await assert.rejects(bind('sandbox'),/connect_unavailable/);
  await assert.rejects(bind('live','acct_1URcU0L1q22tuLIq'),/invalid_account/);await bind();
  await assert.rejects(bind('live','acct_Other'),/account_assignment_conflict/);
  await asUser(db,other);await assert.rejects(db.query("select public.set_tuition_preference($1,'stripe')",[entity]),/access_denied/);
  await asUser(db,owner);await db.query("select public.set_tuition_preference($1,'stripe')",[entity]);
  await db.query("select public.create_student_contract($1,$2,$3,'Payer','payer@example.test',current_date,'Synthetic agreement','stripe')",[contract,plan,student]);
  await db.query("select public.issue_payer_link($1,repeat('b',64))",[contract]);
  await service();
  const op=(await db.query<{id:string}>("select public.claim_payer_checkout(repeat('b',64),$1,false)->>'operation_id' id",[contract])).rows[0].id;
  await db.query("select public.bind_contract_customer($1,'acct_Seller','cus_1')",[contract]);
  const finish=(session:string)=>db.query("select public.finish_payer_checkout($1,$2,'open')",[op,session]);
  await assert.rejects(finish('cs_test_example'),/invalid_checkout/);await finish('cs_live_example');
  const event=(account='acct_Seller',environment='live')=>db.query<{id:string}>("select public.ingest_connect_event($1,$2,'evt_1','checkout.session.completed','cs_live_example') id",[account,environment]);
  await assert.rejects(event('acct_Other'),/unknown_account/);await assert.rejects(event('acct_Seller','sandbox'),/unknown_account/);
  const id=(await event()).rows[0].id;assert.equal((await event()).rows[0].id,id);
  await db.exec('select public.claim_provider_event()');
  const pay=(amount=6200,customer='cus_1')=>db.query("select public.apply_connect_payment($1,1,'acct_Seller',$2,'cs_live_example',$3,'pi_1',$4,now())",[id,op,customer,amount]);
  await assert.rejects(pay(6000),/invalid_connect_payment/);await assert.rejects(pay(6200,'cus_other'),/invalid_connect_payment/);
  await pay();await pay();
  await db.exec('reset role');assert.equal((await db.query('select * from public.payments')).rows.length,1);
  assert.equal((await db.query('select * from public.dues where service_period_end>service_period_start')).rows.length,1);
  await db.query("update public.student_contracts set last_synced_at=now()-interval '7 hours' where id=$1",[contract]);
  await service();
  const lease=(await db.query<{id:string}>('select public.claim_billing_cycle() id')).rows[0].id;
  await db.query('select public.prepare_billing_cycle($1)',[lease]);await db.query('select public.finish_billing_cycle($1)',[lease]);
  await db.exec('reset role');
  assert.equal((await db.query("select id from public.provider_events where environment='live' and account_id='acct_Seller' and object_id='cs_live_example' and event_type='checkout.session.completed' and id<>$1",[id])).rows.length,1);
  await db.exec('delete from private.stripe_connect_authorizations');await service();
  assert.equal(await scope(),null);await assert.rejects(bind(),/connect_unavailable/);
  await asUser(db,owner);assert.equal((await db.query<{ready:boolean}>("select (public.tuition_collection_options($1)->>'stripe_ready')::boolean ready",[site])).rows[0].ready,false);
 }finally{await db.close();}
});

test('Connect Sandbox accepts terms before monthly payments, charges enrolment only once, and stops new checkouts after disconnection',async()=>{
 const db=await database();
 try{
  const owner=await identity(db,'owner-monthly@example.test');
  await asUser(db,owner);const org=await createOrg(db,'Recurring demo'),site=await location(db,org,'Demo');
  const entity=randomUUID(),student=randomUUID(),plan=randomUUID(),contract=randomUUID();
  await db.query("select public.save_billing_entity($1,$2,$3,'Test academy','ES')",[org,site,entity]);
  await db.query("select public.save_student($1,$2,$3,'Demo student','BJJ','White',true)",[org,site,student]);
  await db.query("select public.create_membership_plan($1,$2,$3,'Monthly with enrolment',6200,'month',1300)",[org,site,plan]);
  const service=()=>db.exec('reset role;set role service_role');
  await service();
  await db.query("select public.bind_connect_account($1,'acct_Club','sandbox',true,true)",[entity]);
  await asUser(db,owner);
  await db.query("select public.create_student_contract($1,$2,$3,'Test payer','payer@example.test',current_date-2,'Synthetic agreement','stripe','charge')",[contract,plan,student]);
  await db.query("select public.issue_payer_link($1,repeat('e',64))",[contract]);
  await service();
  const claim=(recurring=true)=>db.query<{v:{operation_id:string;enrolment_fee:number}}>("select public.claim_payer_checkout(repeat('e',64),$1,$2) v",[contract,recurring]);
  await assert.rejects(claim(false),/checkout_not_allowed/);
  const op=(await claim()).rows[0].v;
  assert.equal(op.enrolment_fee,1300);assert.equal((await claim()).rows[0].v.operation_id,op.operation_id);
  await db.query("select public.bind_contract_customer($1,'acct_Club','cus_demo')",[contract]);
  await db.query("select public.finish_payer_checkout($1,'cs_test_first','open')",[op.operation_id]);
  const evt=(await db.query<{id:string}>("select public.ingest_connect_event('acct_Club','sandbox','evt_paid','invoice.paid','in_first') id")).rows[0].id;
  await db.exec('select public.claim_provider_event()');
  await db.query("select public.apply_subscription($1,'acct_Club','acct_platform','sub_demo','cus_demo','active',now()+interval '1 month',1,$2,1)",[op.operation_id,evt]);
  const invoice=(id:string,amount:number,month:number)=>db.query(`select public.apply_tuition_invoice_period($1,1,'acct_Club','sub_demo',$2,$3,current_date,false,
   jsonb_build_array(jsonb_build_object('payment_intent','pi_'||$2,'amount',$3::int,'paid_at',now())),(current_date+make_interval(months=>$4))::date,(current_date+make_interval(months=>$4+1))::date,'confirmed')`,[evt,id,amount,month]);
  await invoice('in_first',7500,0);await invoice('in_first',7500,0);
  await assert.rejects(invoice('in_2',7500,1),/invoice_assignment_conflict/);
  await invoice('in_2',6200,1);
  await db.exec("select public.ingest_connect_event('acct_Club','sandbox','evt_remove','account.application.deauthorized','ca_test')");
  await db.exec('reset role');
  assert.equal((await db.query('select * from public.payments')).rows.length,2);
  assert.equal((await db.query('select * from public.dues')).rows.length,2);
  await asUser(db,owner);
  assert.equal((await db.query<{ready:boolean}>("select (public.tuition_collection_options($1)->>'stripe_ready')::boolean ready",[site])).rows[0].ready,false);
 }finally{await db.close();}
});
