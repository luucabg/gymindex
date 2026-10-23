import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID,createHash} from 'node:crypto';
import {database,identity,asUser,createOrg,location} from './harness.ts';

test('initial enrolment is explicit, once per student, anchored monthly and isolated from existing contracts',async()=>{
 const db=await database();try{
  const owner=await identity(db,'enrolment@example.test');await asUser(db,owner);
  const org=await createOrg(db,'Enrolment tests'),loc=await location(db,org,'Madrid'),plan=randomUUID(),plain=randomUUID();
  await db.query("select public.save_billing_entity($1,$2,$3,'Test seller','ES')",[org,loc,randomUUID()]);
  await db.query("select public.create_membership_plan($1,$2,$3,'Monthly only',7500,'month')",[org,loc,plain]);
  const student=async(name:string)=>{const id=randomUUID();await db.query("select public.save_student($1,$2,$3,$4,'BJJ','Blanco',true)",[org,loc,id,name]);return id;};
  const create=async(s:string,p=plan,choice:string|null=null,id=randomUUID())=>{await db.query("select public.create_student_contract($1,$2,$3,'Same parent','parent@example.test','2026-01-31','Agreed monthly conditions','manual',$4)",[id,p,s,choice]);return id;};
  const existing=await create(await student('Existing student'),plain);
  const before=(await db.query('select to_jsonb(c) as c from public.student_contracts c where id=$1',[existing])).rows[0];
  await db.query("select public.create_membership_plan($1,$2,$3,'Monthly with enrolment',7500,'month',3000)",[org,loc,plan]);
  await assert.rejects(db.query("select public.create_membership_plan($1,$2,$3,'Monthly with enrolment',7500,'month',5000)",[org,loc,plan]),/idempotency_conflict/);
  assert.deepEqual((await db.query('select to_jsonb(c) as c from public.student_contracts c where id=$1',[existing])).rows[0],before);
  const s=await student('New student');await assert.rejects(create(s),/enrolment_choice_required/);
  const contract=await create(s,plan,'charge');assert.equal(await create(s,plan,'charge',contract),contract);
  const separate=randomUUID();await db.query("select public.create_membership_plan($1,$2,$3,'Separate enrolment',3000,'enrolment')",[org,loc,separate]);
  await assert.rejects(db.query("select public.create_enrolment($1,$2,$3,'Parent','parent@example.test','Enrolment conditions')",[randomUUID(),separate,s]),/enrolment_already_recorded/);
  await assert.rejects(create(s,plan,'existing',contract),/idempotency_conflict/);
  const initial=randomUUID();await db.query("select public.create_service_due($1,$2,'2026-01-31','2026-02-28','2026-01-31')",[initial,contract]);
  await db.query("select public.create_service_due($1,$2,'2026-02-28','2026-03-31','2026-02-28')",[randomUUID(),contract]);
  const dues=(await db.query<{amount:number;enrolment_fee:number}>('select amount,enrolment_fee from public.dues where contract_id=$1 order by due_on',[contract])).rows;
  assert.deepEqual(dues,[{amount:10500,enrolment_fee:3000},{amount:7500,enrolment_fee:0}]);
  await assert.rejects(db.query("select public.create_service_due($1,$2,'2026-03-31','2026-04-15','2026-03-31')",[randomUUID(),contract]),/invalid_service_period/);
  assert.equal((await db.query<{v:boolean}>('select public.student_enrolment_status($1) v',[s])).rows[0].v,true);
  // Historical fixture only: cancel without erasing its outstanding fee.
  await db.exec('reset role');await db.query("update public.student_contracts set status='cancelled',renews=false where id=$1",[contract]);await asUser(db,owner);
  const returning=await create(s,plan,'charge');
  assert.deepEqual((await db.query('select enrolment_fee,enrolment_choice from public.student_contracts where id=$1',[returning])).rows[0],{enrolment_fee:0,enrolment_choice:'recorded'});
  for(const reason of ['existing','paid_elsewhere']){
   const exempt=await create(await student('Exempt '+reason),plan,reason);
   assert.equal((await db.query<{fee:number}>('select enrolment_fee fee from public.student_contracts where id=$1',[exempt])).rows[0].fee,0);
  }
  const other=await student('Sibling with same payer');const sibling=await create(other,plan,'charge');
  assert.equal((await db.query<{fee:number}>('select enrolment_fee fee from public.student_contracts where id=$1',[sibling])).rows[0].fee,3000);
  await db.exec('reset role');const outsider=await identity(db,'other-owner@example.test');await asUser(db,outsider);await createOrg(db,'Other team');
  await assert.rejects(db.query('select public.student_enrolment_status($1)',[s]),/access_denied/);
  await assert.rejects(create(other,plan,'existing'),/access_denied/);
 }finally{await db.close();}
});

test('Square freezes first charge, verifies initial and renewal amounts, and deduplicates enrolment payments',async()=>{
 const db=await database();try{
  const owner=await identity(db,'enrolment-square@example.test');await asUser(db,owner);
  const org=await createOrg(db,'Square enrolment'),loc=await location(db,org,'Dublin','Europe/Dublin'),entity=randomUUID(),plan=randomUUID(),student=randomUUID(),contract=randomUUID();
  await db.query("select public.save_billing_entity($1,$2,$3,'Test seller','IE')",[org,loc,entity]);
  const hash=(s:string)=>createHash('sha256').update(s).digest('hex');
  await db.query("select public.start_square_oauth($1,$2,'es')",[entity,hash(entity)]);
  const state=(await db.query<{v:{id:string}}>('select public.consume_square_oauth($1) v',[hash(entity)])).rows[0].v;
  await db.exec('reset role;set role service_role');
  await db.query("select public.complete_square_oauth($1,'enrolment-merchant','IE',$2,'v1.synthetic',now()+interval '30 days')",[state.id,JSON.stringify([{id:'enrolment-location',name:'Test',status:'ACTIVE',currency:'EUR'}])]);
  await asUser(db,owner);await db.query("select public.assign_square_location($1,'enrolment-location')",[loc]);
  await db.query("select public.save_student($1,$2,$3,'Synthetic new student','BJJ','Blanco',true)",[org,loc,student]);
  await db.query("select public.create_membership_plan($1,$2,$3,'Monthly enrolment',7500,'month',3000)",[org,loc,plan]);
  await db.query("select public.create_student_contract($1,$2,$3,'Parent','parent@example.test',(now() at time zone 'Europe/Dublin')::date,'Monthly terms accepted','square','charge')",[contract,plan,student]);
  await db.query('select public.issue_payer_link($1,$2)',[contract,hash(contract)]);
  await db.exec('reset role;set role service_role');
  const prepare=async()=>(await db.query<{v:{operation:string;amount:number}}>('select public.prepare_square_checkout($1,$2,true) v',[hash(contract),contract])).rows[0].v;
  const a=await prepare();assert.equal(a.amount,10500);assert.deepEqual(await prepare(),a);
  const claim=(await db.query<{v:{lease:string;amount:number;enrolment_fee:number}}>("select public.claim_square_checkout($1,$2,'v1.source') v",[hash(contract),a.operation])).rows[0].v;
  assert.equal(claim.amount,7500);assert.equal(claim.enrolment_fee,3000);
  await db.query("select public.bind_square_checkout_step($1,$2,'subscription','enrolment-sub')",[a.operation,claim.lease]);
  await db.query('select public.finish_square_checkout($1,$2,true)',[a.operation,claim.lease]);
  const job=(await db.query<{id:string;attempts:number}>("select * from public.claim_provider_event_for('square')")).rows[0];
  for(const i of [0,1]){
   const invoice='fee-invoice-'+i,payment='fee-payment-'+i,amount=i===0?10500:7500;
   await db.query("select public.bind_square_resource($1,$2,$3,'invoice',$4)",[job.id,job.attempts,contract,invoice]);
   await db.query("select public.bind_square_resource($1,$2,$3,'payment',$4)",[job.id,job.attempts,contract,payment]);
   const apply=(total:number)=>db.query("select public.apply_square_period($1,$2,$3,$4,$5,(select (starts_on+make_interval(months=>$6))::date from public.student_contracts where id=$3),(select (starts_on+make_interval(months=>$6))::date from public.student_contracts where id=$3),(select (starts_on+make_interval(months=>$6+1))::date from public.student_contracts where id=$3),'confirmed',false,$7)",[job.id,job.attempts,contract,invoice,total,i,JSON.stringify([{id:payment,amount,paid_at:new Date().toISOString()}])]);
   await assert.rejects(apply(i===0?7500:10500),/square_invoice_mismatch/);
   await apply(amount);await apply(amount);
  }
  assert.equal((await db.query('select id from public.payments where due_id in(select id from public.dues where contract_id=$1)',[contract])).rows.length,2);
  const offer=(await db.query<{v:{first_amount:number;amount:number;enrolment_fee:number}}>('select public.payer_offer($1) v',[hash(contract)])).rows[0].v;
  assert.equal(offer.first_amount,10500);assert.equal(offer.amount,7500);assert.equal(offer.enrolment_fee,3000);
 }finally{await db.close();}
});
