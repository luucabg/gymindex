import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {database,identity,asUser,createOrg,location} from './harness.ts';

test('tuition preference is tenant scoped, requires a connected provider and never migrates contracts',async()=>{
 const db=await database();try{
  const owner=await identity(db,'preference-owner@example.test'),other=await identity(db,'preference-other@example.test'),staff=await identity(db,'preference-staff@example.test');
  await asUser(db,owner);const org=await createOrg(db,'Collection preferences'),loc=await location(db,org,'Test Spain'),loc2=await location(db,org,'Second location'),entity=randomUUID(),entity2=randomUUID();
  await db.query("select public.save_billing_entity($1,$2,$3,'Test recipient','ES')",[org,loc,entity]);
  await db.query("select public.save_billing_entity($1,$2,$3,'Second recipient','IE')",[org,loc2,entity2]);
  const options=async(l=loc)=>(await db.query<{data:Record<string,unknown>}>('select public.tuition_collection_options($1) data',[l])).rows[0].data;
  assert.deepEqual(await options(),{preferred:null,country:'ES',stripe_ready:false,square_ready:false});
  const save=(provider:string,e=entity)=>db.query('select public.set_tuition_preference($1,$2)',[e,provider]);
  await assert.rejects(save('stripe'),/stripe_not_connected/);await assert.rejects(save('square'),/square_not_connected/);await assert.rejects(save('other'),/invalid_provider/);
  await save('manual');await save('manual');
  const student=randomUUID(),plan=randomUUID(),contract=randomUUID();
  await db.query("select public.save_student($1,$2,$3,'Synthetic student','BJJ','White',true)",[org,loc,student]);
  await db.query("select public.create_plan($1,$2,$3,'Monthly',7500)",[org,loc,plan]);
  await db.query("select public.create_student_contract($1,$2,$3,'Synthetic payer','payer@example.test','2026-10-01','Accepted synthetic terms','manual')",[contract,plan,student]);
  await db.query("select public.create_service_due($1,$2,'2026-10-01','2026-11-01','2026-10-01')",[randomUUID(),contract]);
  const before=(await db.query('select * from public.student_contracts where id=$1',[contract])).rows;
  const dues=(await db.query('select * from public.dues where contract_id=$1',[contract])).rows;
  await db.exec('reset role;set role service_role');
  await db.query("select public.bind_payment_connection($1,'acct_syntheticPreference',true,true)",[entity]);
  await asUser(db,owner);await save('stripe');assert.equal((await options()).stripe_ready,true);
  await db.exec('reset role');
  // Synthetic connection records only. This test makes no provider requests.
  await db.query("insert into public.square_connections(billing_entity_id,organization_id,merchant_id,country,locations,expires_at) values($1,$2,'synthetic-merchant','ES',$3,now()+interval '30 days')",[entity,org,JSON.stringify([{id:'synthetic-location',status:'ACTIVE',currency:'EUR'}])]);
  await asUser(db,owner);await assert.rejects(save('square'),/square_not_connected/);
  await db.query("select public.assign_square_location($1,'synthetic-location')",[loc]);
  await save('square');assert.equal((await options()).square_ready,true);assert.equal((await options()).preferred,'square');
  assert.equal((await options(loc2)).preferred,null);assert.equal((await options(loc2)).square_ready,false);
  assert.deepEqual((await db.query('select * from public.student_contracts where id=$1',[contract])).rows,before);
  assert.deepEqual((await db.query('select * from public.dues where contract_id=$1',[contract])).rows,dues);
  await asUser(db,other);await assert.rejects(save('manual'),/access_denied/);await assert.rejects(options(),/access_denied/);
  await db.exec('reset role');
  await db.query("insert into public.organization_memberships(organization_id,user_id,role,status) values($1,$2,'manager','active')",[org,staff.id]);
  await db.query('insert into public.staff_location_scopes(organization_id,user_id,location_id) values($1,$2,$3)',[org,staff.id,loc]);
  await asUser(db,staff);assert.deepEqual(Object.keys(await options()).sort(),['country','preferred','square_ready','stripe_ready']);
  await assert.rejects(save('manual'),/access_denied/);await assert.rejects(options(loc2),/access_denied/);
  await db.exec('reset role');await db.query("update public.square_connections set status='reconnect_required' where billing_entity_id=$1",[entity]);
  await asUser(db,owner);assert.equal((await options()).square_ready,false);assert.equal((await options()).preferred,'square');
  await assert.rejects(save('square'),/square_not_connected/);await save('manual');
  await assert.rejects(db.query("update public.billing_entities set preferred_tuition_provider='stripe' where id=$1",[entity]),/permission denied/);
 }finally{await db.close();}
});
