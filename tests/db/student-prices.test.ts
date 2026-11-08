import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID,createHash} from 'node:crypto';
import {database,identity,asUser,createOrg,location} from './harness.ts';
import type {PriceSummary,PriceQuote} from '../../src/modules/billing/student-price-actions.ts';

test('Individual prices preserve paid coverage, isolate pupils and roles, preview calendar proration and recover durable changes',async()=>{
 const db=await database();try{
  const owner=await identity(db,'prices-owner@example.test');await asUser(db,owner);
  const org=await createOrg(db,'Academia Precio Ficticia'),loc=await location(db,org,'Sede ficticia','Europe/Madrid'),entity=randomUUID(),plan=randomUUID(),students=[randomUUID(),randomUUID()],contracts=[randomUUID(),randomUUID()];
  await db.query("select public.save_billing_entity($1,$2,$3,'Entidad ficticia','ES')",[org,loc,entity]);
  await db.query("select public.create_plan($1,$2,$3,'BJJ general',7500)",[org,loc,plan]);
  const date=(await db.query<{day:string}>("select to_char((now() at time zone 'Europe/Madrid')::date,'YYYY-MM-DD') as day")).rows[0].day;
  for(let i=0;i<2;i++){
   await db.query("select public.save_student($1,$2,$3,$4,'BJJ','white',true)",[org,loc,students[i],'Alumno ficticio '+i]);
   await db.query("select public.create_student_contract($1,$2,$3,'Mismo pagador','family@example.test',$4,'Acuerdo mensual de prueba, 75 EUR.','manual')",[contracts[i],plan,students[i],date]);
  }
  const contract=contracts[0],id=randomUUID();
  const summary=async()=>(await db.query<{v:PriceSummary}>('select public.student_price_summary($1) v',[contract])).rows[0].v;
  const before=await summary();assert.equal(before.current_amount,7500);assert.equal(before.next_amount,7500);
  const next=before.next_on;
  const due=randomUUID();await db.query('select public.create_service_due($1,$2,$3,$4,$3)',[due,contract,date,next]);
  await db.query("select public.record_payment($1,$2,7500,'cash',now(),'Recibo ficticio')",[due,randomUUID()]);
  const debtBefore=(await db.query<{v:Record<string,unknown>}>('select public.student_financial_position($1) v',[students[0]])).rows[0].v;
  const quote=(await db.query<{v:PriceQuote}>('select public.quote_student_price($1,$2,5000) v',[id,contract])).rows[0].v;
  assert.equal(quote.starts_on,next);assert.deepEqual(quote.phases,[{amount:5000}]);
  assert.equal((await db.query<{v:PriceQuote}>('select public.quote_student_price($1,$2,5000) v',[id,contract])).rows[0].v.id,id);
  await assert.rejects(db.query('select public.quote_student_price($1,$2,5100)',[id,contract]),/idempotency_conflict/);
  await assert.rejects(db.query('select public.confirm_student_price($1,false)',[id]),/price_agreement_required/);
  assert.equal((await db.query<{v:string}>('select public.confirm_student_price($1,true) v',[id])).rows[0].v,'confirmed');
  assert.equal((await db.query<{v:string}>('select public.confirm_student_price($1,true) v',[id])).rows[0].v,'confirmed');
  assert.equal((await summary()).current_amount,7500);assert.equal((await summary()).next_amount,5000);
  assert.deepEqual((await db.query<{v:Record<string,unknown>}>('select public.student_financial_position($1) v',[students[0]])).rows[0].v,debtBefore);
  assert.equal((await db.query<{v:number}>('select amount v from public.dues where id=$1',[due])).rows[0].v,7500);
  assert.equal((await db.query<{v:number}>('select amount v from public.membership_plans where id=$1',[plan])).rows[0].v,7500);
  assert.equal((await db.query<{v:PriceSummary}>('select public.student_price_summary($1) v',[contracts[1]])).rows[0].v.next_amount,7500);
  await assert.rejects(db.query('select public.quote_student_price($1,$2,4800)',[randomUUID(),contract]),/price_change_scheduled/);
  assert.equal((await db.query<{v:string}>('select public.cancel_student_price($1) v',[id])).rows[0].v,'cancelled');assert.equal((await summary()).next_amount,7500);
  const finite=randomUUID(),last=(await db.query<{day:string}>("select to_char($1::date+interval '1 month'+interval '9 days','YYYY-MM-DD') as day",[next])).rows[0].day;
  const preview=(await db.query<{v:PriceQuote}>('select public.quote_student_price($1,$2,5000,$3) v',[finite,contract,last])).rows[0].v;
  assert.equal(preview.phases.length,3);assert.equal(preview.phases[0].amount,5000);assert.equal(preview.phases[2].amount,7500);assert.ok(preview.phases[1].amount>5000&&preview.phases[1].amount<7500);
  await db.query('select public.confirm_student_price($1,true)',[finite]);
  await db.exec('reset role');
  const bounds=(await db.query<{a:string;b:string;c:string}>("select private.period_boundary($1,2)::text a,private.period_boundary($1,3)::text b,private.period_boundary($1,4)::text c",[date])).rows[0];
  assert.equal((await db.query<{v:number}>('select private.student_period_price($1,$2,$3) v',[contract,bounds.a,bounds.b])).rows[0].v,preview.phases[1].amount);
  assert.equal((await db.query<{v:number}>('select private.student_period_price($1,$2,$3) v',[contract,bounds.b,bounds.c])).rows[0].v,7500);
  for(const [start,end,expected] of [['2027-01-31','2027-02-28',[{amount:5000,periods:1},{amount:7500}]],['2028-01-31','2028-02-29',[{amount:5000,periods:1},{amount:7500}]],['2027-01-31','2027-02-14',[{amount:6250,periods:1},{amount:7500}]]] as const){
   assert.deepEqual((await db.query<{v:PriceQuote['phases']}>('select private.student_price_phases($1,$1,5000,7500,$2) v',[start,end])).rows[0].v,expected);
  }
  const outsider=await identity(db,'prices-outsider@example.test');await asUser(db,outsider);const otherOrg=await createOrg(db,'Otra academia ficticia');
  await assert.rejects(db.query('select public.student_price_summary($1)',[contract]),/access_denied/);
  assert.equal((await db.query('select id from public.student_price_changes where contract_id=$1',[contract])).rows.length,0);
  await assert.rejects(db.query('select public.confirm_student_price($1,true)',[finite]),/access_denied/);
  await db.exec('reset role');const instructor=await identity(db,'prices-coach@example.test');
  await db.query("insert into public.organization_memberships(organization_id,user_id,role,status) values($1,$2,'instructor','active')",[org,instructor.id]);
  await db.query('insert into public.staff_location_scopes(organization_id,user_id,location_id) values($1,$2,$3)',[org,instructor.id,loc]);
  await asUser(db,instructor);await assert.rejects(db.query('select public.student_price_summary($1)',[contract]),/access_denied/);
  await asUser(db,owner);await db.query('select public.cancel_student_price($1)',[finite]);
  const issuedChange=randomUUID(),futureDue=randomUUID();await db.query('select public.quote_student_price($1,$2,5000)',[issuedChange,contract]);await db.query('select public.confirm_student_price($1,true)',[issuedChange]);
  const futureEnd=(await db.query<{v:string}>("select ($1::date+interval '2 months')::date::text v",[date])).rows[0].v;
  assert.ok(futureEnd);
  await db.query('select public.create_service_due($1,$2,$3,$4,$3)',[futureDue,contract,next,futureEnd]);
  assert.equal((await db.query<{v:number}>('select amount v from public.dues where id=$1',[futureDue])).rows[0].v,5000);
  await assert.rejects(db.query('select public.cancel_student_price($1)',[issuedChange]),/price_invoice_already_issued/);
  await db.exec('reset role');await db.query("update public.saas_accounts set status='trialing',trial_ends_at=now()-interval '1 day' where organization_id=$1",[org]);
  await asUser(db,owner);await assert.rejects(db.query('select public.quote_student_price($1,$2,5000)',[randomUUID(),contract]),/trial_expired/);
  assert.equal((await summary()).base_amount,7500);
  await assert.rejects(db.query('select public.claim_student_price()'),/permission denied/);
  assert.ok(otherOrg);
 }finally{await db.close();}
});

test('Square price requests need approval and provider evidence, reject stale leases and preserve old invoice replay',async()=>{
 const db=await database();try{
  const owner=await identity(db,'prices-square@example.test');await asUser(db,owner);
  const org=await createOrg(db,'Square precios ficticios'),loc=await location(db,org,'Dublín ficticio','Europe/Dublin'),entity=randomUUID(),plan=randomUUID(),student=randomUUID(),contract=randomUUID();
  const hash=createHash('sha256').update(contract).digest('hex');
  await db.query("select public.save_billing_entity($1,$2,$3,'Entidad ficticia','IE')",[org,loc,entity]);await db.query("select public.start_square_oauth($1,$2,'es')",[entity,hash]);
  const state=(await db.query<{v:{id:string}}>('select public.consume_square_oauth($1) v',[hash])).rows[0].v;
  await db.exec('reset role;set role service_role');await db.query("select public.complete_square_oauth($1,'price-merchant','IE',$2,'v1.fake',now()+interval '30 days')",[state.id,JSON.stringify([{id:'price-location',name:'Dublin',status:'ACTIVE',currency:'EUR'}])]);
  await asUser(db,owner);await db.query("select public.assign_square_location($1,'price-location')",[loc]);await db.query("select public.create_membership_plan($1,$2,$3,'BJJ',7500,'month')",[org,loc,plan]);
  await db.query("select public.save_student($1,$2,$3,'Alumno ficticio','BJJ','white',true)",[org,loc,student]);
  await db.query("select public.create_student_contract($1,$2,$3,'Pagador ficticio','payer@example.test',(now() at time zone 'Europe/Dublin')::date,'Condiciones mensuales de prueba.','square')",[contract,plan,student]);
  await assert.rejects(db.query('select public.quote_student_price($1,$2,5000)',[randomUUID(),contract]),/price_change_unavailable|square_checkout_incomplete/);
  await db.query('select public.issue_payer_link($1,$2)',[contract,hash]);await db.exec('reset role;set role service_role');await db.query('select public.prepare_square_checkout($1,$2,true)',[hash,contract]);
  // Provider identifiers below are simulated in PostgreSQL. External Sandbox
  // execution is a separate acceptance check, not inferred from these fixtures.
  await db.exec('reset role');await db.query("update public.square_contracts set subscription_id='price-subscription',customer_id='price-customer',variation_id='price-original',plan_id='price-plan' where contract_id=$1",[contract]);
  await db.query("update public.student_contracts set status='active',last_synced_at=now() where id=$1",[contract]);
  await asUser(db,owner);const id=randomUUID(),other=randomUUID();
  const quote=(await db.query<{v:PriceQuote}>('select public.quote_student_price($1,$2,5000) v',[id,contract])).rows[0].v;
  await db.query('select public.quote_student_price($1,$2,5200)',[other,contract]);await db.query('select public.confirm_student_price($1,true)',[id]);
  await assert.rejects(db.query('select public.confirm_student_price($1,true)',[other]),/price_change_pending/);
  assert.equal((await db.query<{v:PriceSummary}>('select public.student_price_summary($1) v',[contract])).rows[0].v.next_amount,7500);
  await db.exec('reset role;set role service_role');
  const token=(await db.query<{v:{id:string;lease:string}}>('select public.claim_student_price($1) v',[id])).rows[0].v;
  assert.equal((await db.query<{v:null}>('select public.claim_student_price($1) v',[id])).rows[0].v,null);
  await assert.rejects(db.query("select public.advance_student_price($1,$2,'confirmed','action')",[id,randomUUID()]),/stale_job/);
  const job=(await db.query<{v:{customer:string;merchant:string;environment:string}}>('select public.guard_student_price($1,$2) v',[id,token.lease])).rows[0].v;
  assert.equal(job.customer,'price-customer');assert.equal(job.merchant,'price-merchant');assert.equal(job.environment,'sandbox');
  await assert.rejects(db.query("select public.advance_student_price($1,$2,'confirmed','action')",[id,token.lease]),/price_evidence_missing/);
  await db.query("select public.advance_student_price($1,$2,'variation','price-special')",[id,token.lease]);await db.query("select public.advance_student_price($1,$2,'submitting')",[id,token.lease]);
  await db.query("select public.advance_student_price($1,$2,'confirmed','price-action')",[id,token.lease]);
  const offer=(await db.query<{v:{personal_price:{next_amount:number;current_amount:number}}}>('select public.payer_offer($1) v',[hash])).rows[0].v;assert.equal(offer.personal_price.next_amount,5000);assert.equal(offer.personal_price.current_amount,7500);
  await asUser(db,owner);assert.equal((await db.query<{v:PriceSummary}>('select public.student_price_summary($1) v',[contract])).rows[0].v.next_amount,5000);
  await db.exec('reset role');const base=(await db.query<{v:string}>('select starts_on::text v from public.student_contracts where id=$1',[contract])).rows[0].v;
  const old=(await db.query<{v:number}>('select private.student_period_price($1,$2,$3) v',[contract,base,quote.starts_on])).rows[0].v;assert.equal(old,7500);
  const nextEnd=(await db.query<{v:string}>("select private.period_boundary($1,2)::text v",[base])).rows[0].v;
  assert.equal((await db.query<{v:number}>('select private.student_period_price($1,$2,$3) v',[contract,quote.starts_on,nextEnd])).rows[0].v,5000);
  await asUser(db,owner);await db.query('select public.cancel_student_price($1)',[id]);
  // A cancellation request alone cannot pretend the Square action was removed.
  assert.equal((await db.query<{v:PriceSummary}>('select public.student_price_summary($1) v',[contract])).rows[0].v.next_amount,5000);
  await db.exec('reset role;set role service_role');const cancel=(await db.query<{v:{lease:string}}>('select public.claim_student_price($1) v',[id])).rows[0].v;
  await db.query("select public.advance_student_price($1,$2,'cancelled')",[id,cancel.lease]);
  await asUser(db,owner);assert.equal((await db.query<{v:PriceSummary}>('select public.student_price_summary($1) v',[contract])).rows[0].v.next_amount,7500);
  const snapshot=(await db.query<{v:{tables:string[]}}>('select public.export_organization_page($1) v',[org])).rows[0].v;assert.ok(snapshot.tables.includes('student_price_changes'));
  const exported=(await db.query<{v:Record<string,unknown>[]}>('select public.export_organization_page($1,\'student_price_changes\') v',[org])).rows[0].v;assert.equal(exported.length,2);assert.equal(exported[0].snapshot,undefined);assert.equal(exported[0].square_variation_id,undefined);
  const ending=randomUUID();await db.query('select public.quote_student_price($1,$2,5200)',[ending,contract]);await db.query('select public.confirm_student_price($1,true)',[ending]);
  await db.exec('reset role;set role service_role');const active=(await db.query<{v:{lease:string}}>('select public.claim_student_price($1) v',[ending])).rows[0].v;
  await db.query("select public.advance_student_price($1,$2,'variation','price-ending')",[ending,active.lease]);await db.query("select public.advance_student_price($1,$2,'submitting')",[ending,active.lease]);await db.query("select public.advance_student_price($1,$2,'confirmed','ending-action')",[ending,active.lease]);
  await asUser(db,owner);await db.query("select public.communicate_cancellation($1,$2,'end_of_period',null,'Baja ficticia')",[contract,randomUUID()]);
  const cancelled=(await db.query<{status:string;cancel_requested_at:string}>('select status,cancel_requested_at from public.student_price_changes where id=$1',[ending])).rows[0];assert.equal(cancelled.status,'cancelling');assert.ok(cancelled.cancel_requested_at);
  await assert.rejects(db.query('select public.quote_student_price($1,$2,5000)',[randomUUID(),contract]),/price_change_unavailable/);
 }finally{await db.close();}
});
