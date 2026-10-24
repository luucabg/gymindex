import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID,createHash} from 'node:crypto';
import {database,identity,asUser,createOrg,location} from './harness.ts';
const digest=(s:string)=>createHash('sha256').update(s).digest('hex');
const application='sq0idp-zD8lSM3HYbNX-vwjhSoRQw';

test('Square real policy is private, closed by default and cannot reinterpret an existing Sandbox connection',async()=>{
 const db=await database();try{
  await assert.rejects(db.query("update private.square_provider_policy set environment='live',live_authorized=true"),/check constraint/);
  await assert.rejects(db.query("update private.square_provider_policy set environment='live',application_id='sq0idp-other',live_authorized=true"),/check constraint/);
  const owner=await identity(db,'square-policy@example.test');await asUser(db,owner);
  const org=await createOrg(db,'Policy test'),loc=await location(db,org,'Synthetic location'),entity=randomUUID();
  await db.query("select public.save_billing_entity($1,$2,$3,'Synthetic entity','ES')",[org,loc,entity]);
  await assert.rejects(db.query('select * from private.square_provider_policy'),/permission denied/);
  await db.exec('reset role;set role service_role');
  await assert.rejects(db.query("update private.square_provider_policy set live_authorized=true"),/permission denied/);
  const initial=(await db.query<{data:{environment:string;live_authorized:boolean}}>('select public.square_runtime_context() data')).rows[0].data;
  assert.deepEqual(initial,{environment:'sandbox',application_id:null,live_authorized:false});
  await asUser(db,owner);await db.query("select public.start_square_oauth($1,$2,'es')",[entity,digest('policy')]);
  const state=(await db.query<{data:{id:string}}>('select public.consume_square_oauth($1) data',[digest('policy')])).rows[0].data;
  await db.exec('reset role;set role service_role');
  await db.query("select public.complete_square_oauth($1,'sandbox-merchant','ES',$2,'v1.synthetic',now()+interval '30 days')",[state.id,JSON.stringify([{id:'sandbox-location',currency:'EUR',status:'ACTIVE'}])]);
  await db.exec('reset role');
  await assert.rejects(db.query("update private.square_provider_policy set environment='live',application_id=$1,live_authorized=true",[application]),/square_environment_in_use/);
  assert.equal((await db.query<{environment:string}>('select environment from public.square_connections')).rows[0].environment,'sandbox');
 }finally{await db.close();}
});

test('isolated Square real-mode DB contract: OAuth scope, two children, paid coverage and replay protection',async()=>{
 const db=await database();try{
  await db.query("update private.square_provider_policy set environment='live',application_id=$1",[application]);
  const owner=await identity(db,'live-owner@example.test'),other=await identity(db,'live-other@example.test');await asUser(db,owner);
  const org=await createOrg(db,'Live-mode synthetic team'),loc=await location(db,org,'Synthetic Madrid'),entity=randomUUID(),plan=randomUUID();
  await db.query("select public.save_billing_entity($1,$2,$3,'Synthetic seller','ES')",[org,loc,entity]);
  await assert.rejects(db.query("select public.start_square_oauth($1,$2,'es')",[entity,digest('closed')]),/square_live_not_authorized/);
  // PostgreSQL test fixture only. No HTTP calls or external account is involved.
  await db.exec('reset role;update private.square_provider_policy set live_authorized=true');
  await asUser(db,owner);await db.query("select public.start_square_oauth($1,$2,'es')",[entity,digest('live-oauth')]);
  const state=(await db.query<{data:{id:string;environment:string;application_id:string}}>('select public.consume_square_oauth($1) data',[digest('live-oauth')])).rows[0].data;
  assert.equal(state.environment,'live');assert.equal(state.application_id,application);
  await db.exec('reset role;set role service_role');
  await assert.rejects(db.query("select public.complete_square_oauth($1,'live-merchant','ES',$2,'v1.synthetic',now()+interval '30 days')",[state.id,JSON.stringify([{id:'live-location',currency:'EUR',status:'ACTIVE'}])]),/square_location_mismatch/);
  await db.query("select public.complete_square_oauth($1,'live-merchant','ES',$2,'v1.synthetic',now()+interval '30 days')",[state.id,JSON.stringify([{id:'live-location',country:'ES',currency:'EUR',status:'ACTIVE',capabilities:['CREDIT_CARD_PROCESSING']}])]);
  const context=(await db.query<{data:{environment:string;application_id:string}}>('select public.square_connection_context($1) data',[entity])).rows[0].data;
  assert.equal(context.environment,'live');assert.equal(context.application_id,application);
  await asUser(db,owner);await db.query("select public.assign_square_location($1,'live-location')",[loc]);
  await db.query("select public.create_membership_plan($1,$2,$3,'Synthetic monthly',7500,'month',3000)",[org,loc,plan]);
  const contracts:{id:string;operation:string;hash:string}[]=[];
  for(let i=0;i<2;i++){
   const student=randomUUID(),id=randomUUID(),hash=digest(id);
   await db.query("select public.save_student($1,$2,$3,$4,'BJJ','White',true)",[org,loc,student,'Synthetic child '+i]);
   await db.query("select public.create_student_contract($1,$2,$3,'Same payer','parent@example.org',(now() at time zone 'Europe/Madrid')::date,'Monthly with enrolment','square','charge')",[id,plan,student]);
   await db.query('select public.issue_payer_link($1,$2)',[id,hash]);await db.exec('reset role;set role service_role');
   const first=(await db.query<{data:{operation:string;environment:string}}> ('select public.prepare_square_checkout($1,$2,true) data',[hash,id])).rows[0].data;
   const again=(await db.query<{data:{operation:string}}> ('select public.prepare_square_checkout($1,$2,true) data',[hash,id])).rows[0].data;
   assert.equal(again.operation,first.operation);assert.equal(first.environment,'live');
   const claim=(await db.query<{data:{lease:string}}> ("select public.claim_square_checkout($1,$2,'v1.synthetic') data",[hash,first.operation])).rows[0].data;
   await db.query("select public.bind_square_checkout_step($1,$2,'subscription',$3)",[first.operation,claim.lease,'sub-'+i]);
   await db.query('select public.finish_square_checkout($1,$2,true)',[first.operation,claim.lease]);
   contracts.push({id,operation:first.operation,hash});await asUser(db,owner);
  }
  assert.notEqual(contracts[0].operation,contracts[1].operation);
  await db.exec('reset role');
  const rows=(await db.query<{account_id:string}>('select account_id from public.student_contracts where id=any($1::uuid[])',[contracts.map(c=>c.id)])).rows;
  assert.ok(rows.every(c=>c.account_id==='square:live:live-merchant'));
  await db.exec('set role service_role');
  const a=contracts[0],event=(await db.query<{id:string;attempts:number}>('select * from public.claim_provider_event_for(\'square\')')).rows[0];
  assert.ok(event);await db.query("select public.bind_square_resource($1,$2,$3,'invoice','invoice-a')",[event.id,event.attempts,a.id]);
  await db.query("select public.bind_square_resource($1,$2,$3,'payment','payment-a')",[event.id,event.attempts,a.id]);
  const pay=()=>db.query("select public.apply_square_period($1,$2,$3,'invoice-a',10500,(now() at time zone 'Europe/Madrid')::date,(now() at time zone 'Europe/Madrid')::date,((now() at time zone 'Europe/Madrid')::date+interval '1 month')::date,'confirmed',false,$4)",[event.id,event.attempts,a.id,JSON.stringify([{id:'payment-a',amount:10500,paid_at:new Date().toISOString()}])]);
  await pay();await pay();
  const payments=(await db.query<{amount:number;account_id:string}>('select amount,account_id from public.payments where provider_reference=\'payment-a\'')).rows;
  assert.deepEqual(payments,[{amount:10500,account_id:'square:live:live-merchant'}]);
  assert.equal((await db.query('select id from public.dues where contract_id=$1',[contracts[1].id])).rows.length,0);
  await db.query("select public.apply_square_adjustment($1,$2,'live-merchant','payment-a','refund-a',300,'refund','COMPLETED')",[event.id,event.attempts]);
  await db.query("select public.apply_square_adjustment($1,$2,'live-merchant','payment-a','refund-a',300,'refund','COMPLETED')",[event.id,event.attempts]);
  assert.deepEqual((await db.query('select amount,provider_reference from public.refunds')).rows,[{amount:300,provider_reference:'square:live:live-merchant:refund-a'}]);
  await db.exec('reset role');await db.query("update public.provider_events set environment='sandbox' where id=$1",[event.id]);await db.exec('set role service_role');
  await assert.rejects(pay(),/wrong_provider/);
  await asUser(db,other);assert.equal((await db.query('select * from public.square_connections')).rows.length,0);
  assert.equal((await db.query('select id from public.student_contracts where id=$1',[a.id])).rows.length,0);
  await assert.rejects(db.query("select public.assign_square_location($1,'live-location')",[loc]),/access_denied/);
 }finally{await db.close();}
});
