import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {database,identity,asUser,createOrg,location} from './harness.ts';
test('Reconciliation checkpoints resume beyond five slices, keep lease fencing and count only real failures',async()=>{
 const db=await database();try{
  await db.exec('set role service_role');const id=(await db.query<{id:string}>("select public.ingest_stripe_event('acct_platform','acct_platform','evt_checkpoint','customer.subscription.updated','sub_checkpoint') id")).rows[0].id;
  for(let i=1;i<=7;i++){
   const job=(await db.query<{attempts:number;failure_count:number}>('select * from public.claim_provider_event()')).rows[0];assert.equal(job.attempts,i);assert.equal(job.failure_count,0);
   await db.query('select public.checkpoint_provider_event($1,$2,$3,true)',[id,i,['in_completed']]);
   await assert.rejects(db.query('select public.finish_provider_event($1,$2)',[id,i]),/stale_job/);
   await db.exec('reset role');await db.query('update public.provider_events set available_at=now() where id=$1',[id]);await db.exec('set role service_role');
  }
  for(let i=8;i<=12;i++){
   assert.equal((await db.query('select * from public.claim_provider_event()')).rows.length,1);await db.query("select public.finish_provider_event($1,$2,'provider_unavailable')",[id,i]);
   await db.exec('reset role');await db.query('update public.provider_events set available_at=now() where id=$1',[id]);await db.exec('set role service_role');
  }
  assert.equal((await db.query('select * from public.claim_provider_event()')).rows.length,0);
 }finally{await db.close();}
});
test('PostgreSQL: durable Stripe deduplication, stale lease rejection and owner-only SaaS activation',async()=>{
 const db=await database();try{
 const owner=await identity(db,'stripe@example.test'),other=await identity(db,'stripe+other@example.test');await asUser(db,owner);
 const org=await createOrg(db,'Stripe fixture');await location(db,org,'Sede');
 const op=(await db.query<{id:string}>("select (public.prepare_billing_operation($1,'saas_checkout',$1,'month',null,null,$2)).id",[org,randomUUID()])).rows[0].id;
 await asUser(db,other);await assert.rejects(db.query("select public.prepare_billing_operation($1,'saas_checkout',$1)",[org]),/access_denied/);
 await asUser(db,owner);await assert.rejects(db.query("select public.bind_saas_customer($1,'cus_synthetic')",[org]),/permission denied/);
 await db.exec('reset role;set role service_role');
 await db.query("select public.bind_saas_customer($1,'cus_synthetic')",[org]);
 await assert.rejects(db.query("select public.ingest_stripe_event('acct_unknown','acct_platform','evt_x','invoice.paid','in_x')"),/unknown_account/);
 const event=(await db.query<{id:string}>("select public.ingest_stripe_event('acct_platform','acct_platform','evt_1','customer.subscription.updated','sub_1') id")).rows[0].id;
 assert.equal((await db.query<{id:string}>("select public.ingest_stripe_event('acct_platform','acct_platform','evt_1','customer.subscription.updated','sub_1') id")).rows[0].id,event);
 assert.equal((await db.query('select * from public.claim_provider_event()')).rows.length,1);
 await assert.rejects(db.query("select public.apply_subscription($1,'acct_platform','acct_platform','sub_1','cus_wrong','active',now()+interval '30 days',1,$2,1)",[op,event]),/subscription_assignment_conflict/);
 await assert.rejects(db.query("select public.apply_subscription($1,'acct_platform','acct_platform','sub_1','cus_synthetic','active',now()+interval '30 days',1,$2,2)",[op,event]),/stale_job/);
 await db.query("select public.apply_subscription($1,'acct_platform','acct_platform','sub_1','cus_synthetic','active',now()+interval '30 days',1,$2,1)",[op,event]);
 await db.query('select public.finish_provider_event($1,1)',[event]);
 await assert.rejects(db.query("select public.apply_subscription($1,'acct_platform','acct_platform','sub_1','cus_synthetic','cancelled',now(),1,$2,1)",[op,event]),/stale_job/);
 await asUser(db,owner);assert.equal((await db.query<{status:string}>('select status from public.saas_accounts where organization_id=$1',[org])).rows[0].status,'active');
 await assert.rejects(location(db,org,'Segunda sede'),/location_limit/);
 }finally{await db.close();}
});

test('PostgreSQL: two connected accounts isolate invoices, refunds and retry claims',async()=>{
 const db=await database();try{
 const fixtures=[];
 for(const suffix of ['A','B']){
  await db.exec('reset role');const owner=await identity(db,`connected-${suffix}@example.test`);await asUser(db,owner);
  const org=await createOrg(db,`Connected fixture ${suffix}`),loc=await location(db,org,'Sede'),student=randomUUID(),entity=randomUUID(),plan=randomUUID(),contract=randomUUID(),account=`acct_fixture${suffix}`;
  await db.query("select public.save_student($1,$2,$3,'Synthetic student','BJJ','White',true)",[org,loc,student]);
  await db.query("select public.save_billing_entity($1,$2,$3,'Synthetic business','ES')",[org,loc,entity]);
  await db.query("select public.create_plan($1,$2,$3,'Monthly fixture',4900)",[org,loc,plan]);
  await db.exec('reset role');await db.query("update public.saas_accounts set status='pilot',pilot_ends_at=now()+interval '30 days' where organization_id=$1",[org]);
  await db.exec('set role service_role');await db.query('select public.bind_payment_connection($1,$2,true,true)',[entity,account]);
  await asUser(db,owner);await db.query("select public.prepare_contract($1,$2,$3,'Synthetic payer','payer@example.test')",[contract,plan,student]);
  const operation=(await db.query<{id:string}>("select (public.prepare_billing_operation($1,'tuition_checkout',$2)).id",[org,contract])).rows[0].id;
  await db.exec('reset role;set role service_role');await db.query("select public.bind_contract_customer($1,$2,'cus_fixture')",[contract,account]);
  const event=(await db.query<{id:string}>("select public.ingest_stripe_event($1,'acct_platform','evt_subscription','customer.subscription.updated',$2) id",[account,`sub_fixture${suffix}`])).rows[0].id;
  await db.query('select * from public.claim_provider_event()');
  await db.query("select public.apply_subscription($1,$2,'acct_platform',$3,'cus_fixture','active',now()+interval '30 days',1,$4,1)",[operation,account,`sub_fixture${suffix}`,event]);
  await db.query('select public.finish_provider_event($1,1)',[event]);
  fixtures.push({owner,org,account,subscription:`sub_fixture${suffix}`});
 }
 const [a,b]=fixtures;
 const eventA=(await db.query<{id:string}>("select public.ingest_stripe_event($1,'acct_platform','evt_invoice','invoice.paid','in_same') id",[a.account])).rows[0].id;
 const eventB=(await db.query<{id:string}>("select public.ingest_stripe_event($1,'acct_platform','evt_invoice','invoice.paid','in_same') id",[b.account])).rows[0].id;
 assert.notEqual(eventA,eventB);
 await db.query('select * from public.claim_provider_event()');await db.query('select * from public.claim_provider_event()');
 const payments=JSON.stringify([{payment_intent:'pi_same',amount:4900,paid_at:new Date().toISOString()}]);
 const invoice="select public.apply_tuition_invoice($1,$2,'in_same',4900,current_date,false,$3::jsonb,$4,$5)";
 await assert.rejects(db.query(invoice,[a.account,b.subscription,payments,eventA,1]),/invoice_assignment_conflict/);
 await assert.rejects(db.query(invoice,[b.account,b.subscription,payments,eventA,1]),/stale_job/);
 for(let retry=0;retry<2;retry++)await db.query(invoice,[a.account,a.subscription,payments,eventA,1]);
 // Expired leases are reclaimable. The old worker cannot commit after the retry.
 await db.exec('reset role');await db.query("update public.provider_events set locked_at=now()-interval '6 minutes' where id=$1",[eventB]);await db.exec('set role service_role');
 const reclaimed=(await db.query<{id:string;attempts:number}>('select * from public.claim_provider_event()')).rows[0];assert.equal(reclaimed.id,eventB);assert.equal(reclaimed.attempts,2);
 await assert.rejects(db.query(invoice,[b.account,b.subscription,payments,eventB,1]),/stale_job/);
 await db.query(invoice,[b.account,b.subscription,payments,eventB,2]);
 await db.query('select public.finish_provider_event($1,1)',[eventA]);await db.query('select public.finish_provider_event($1,2)',[eventB]);
 const refund=(await db.query<{id:string}>("select public.ingest_stripe_event($1,'acct_platform','evt_refund','refund.updated','re_fixtureA') id",[a.account])).rows[0].id;
 await db.query('select * from public.claim_provider_event()');
 await assert.rejects(db.query("select public.apply_stripe_refund($1,'pi_same','re_fixtureA',900,$2,1)",[b.account,refund]),/stale_job/);
 for(let retry=0;retry<2;retry++)await db.query("select public.apply_stripe_refund($1,'pi_same','re_fixtureA',900,$2,1)",[a.account,refund]);
 await db.query('select public.finish_provider_event($1,1)',[refund]);
 for(const fixture of fixtures){
  await asUser(db,fixture.owner);
  assert.equal((await db.query('select * from public.payments')).rows.length,1);
  const balance=(await db.query<{outstanding:number}>('select * from public.fee_balances($1)',[fixture.org])).rows[0];
  assert.equal(Number(balance.outstanding),fixture===a?900:0);
  assert.equal((await db.query('select * from public.fee_balances($1)',[fixture===a?b.org:a.org])).rows.length,0);
 }
 }finally{await db.close();}
});
