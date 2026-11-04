import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID,createHash} from 'node:crypto';
import {database,identity,asUser,createOrg,location} from './harness.ts';
const hash=(value:string)=>createHash('sha256').update(value).digest('hex');

test('an individual paid period preserves coverage without revenue, debts or duplicate renewals',async()=>{
 const db=await database();try{
  const owner=await identity(db,'previous-paid-owner@example.test');await asUser(db,owner);
  const org=await createOrg(db,'Academia anterior ficticia'),loc=await location(db,org,'Madrid'),student=randomUUID(),plan=randomUUID();
  await db.query("select public.save_student($1,$2,$3,'Alumno ya pagado','BJJ','Blanco',true)",[org,loc,student]);
  const dates=(await db.query<{first:string;last:string;next:string}>("select to_char(date_trunc('month',now() at time zone 'Europe/Madrid'),'YYYY-MM-DD') first,to_char(date_trunc('month',now() at time zone 'Europe/Madrid')+interval '1 month'-interval '1 day','YYYY-MM-DD') last,to_char(date_trunc('month',now() at time zone 'Europe/Madrid')+interval '1 month','YYYY-MM-DD') next")).rows[0];
  const save=(stopped=true,through=dates.last)=>db.query("select public.record_student_opening($1,'Plataforma ficticia',$2,$3,$4)",[student,dates.first,through,stopped]);
  await assert.rejects(save(false),/legacy_renewal_required/);
  await assert.rejects(db.query("select public.record_student_opening($1,'Banco','2099-01-01','2099-02-01',true)",[student]),/invalid_opening_period/);
  await assert.rejects(db.query("select public.record_student_opening($1,'Banco','2026-01-01','2027-01-02',true)",[student]),/invalid_opening_period/);
  await save();await save();
  assert.equal((await db.query('select * from public.student_opening_positions')).rows.length,1);
  assert.equal((await db.query("select * from public.audit_events where action='students.opening_recorded'")).rows.length,1);
  for(const table of ['payments','refunds','dues','billing_operations','student_contracts'])assert.equal((await db.query(`select * from public.${table}`)).rows.length,0,table);
  const position=(await db.query<{r:{decision:string;valid_until:string;overdue_amount:number}}>('select public.student_financial_position($1) r',[student])).rows[0].r;
  assert.equal(position.decision,'allowed');assert.equal(position.valid_until,dates.next);assert.equal(position.overdue_amount,0);
  await assert.rejects(save(true,dates.next),/opening_conflict/);
  await db.query("select public.save_billing_entity($1,$2,$3,'Entidad ficticia','ES')",[org,loc,randomUUID()]);
  await db.query("select public.create_membership_plan($1,$2,$3,'Mensualidad',7500,'month',3000)",[org,loc,plan]);
  await assert.rejects(db.query("select public.create_student_contract($1,$2,$3,'Pagador','payer@example.test',$4,'Condiciones mensuales aceptadas','manual','paid_elsewhere')",[randomUUID(),plan,student,dates.last]),/opening_period_overlap/);
  const contract=randomUUID();await db.query("select public.create_student_contract($1,$2,$3,'Pagador','payer@example.test',$4,'Condiciones mensuales aceptadas','manual','paid_elsewhere')",[contract,plan,student,dates.next]);
  const c=(await db.query<{amount:number;enrolment_fee:number}>('select amount,enrolment_fee from public.student_contracts where id=$1',[contract])).rows[0];assert.equal(c.amount,7500);assert.equal(c.enrolment_fee,0);
  await db.exec('reset role;set role service_role');const lease=(await db.query<{id:string}>('select public.claim_billing_cycle() id')).rows[0].id;
  await db.query('select public.prepare_billing_cycle($1)',[lease]);await db.query('select public.finish_billing_cycle($1)',[lease]);
  assert.equal((await db.query('select * from public.dues')).rows.length,0);
  await asUser(db,owner);await db.query("select public.revoke_opening_coverage($1,'Corrección de la prueba')",[student]);await save();
  assert.equal((await db.query<{r:{opening:{coverage_revoked:boolean}}}>('select public.student_financial_position($1) r',[student])).rows[0].r.opening.coverage_revoked,true);
 }finally{await db.close();}
});

test('individual opening periods enforce roles, scope, existing finance and read-only restrictions',async()=>{
 const db=await database();try{
  const owner=await identity(db,'previous-scope-owner@example.test'),teacher=await identity(db,'previous-teacher@example.test'),other=await identity(db,'previous-outsider@example.test');
  await asUser(db,owner);const org=await createOrg(db,'Ámbito ficticio'),loc=await location(db,org,'Dublín','Europe/Dublin'),student=randomUUID();
  await db.query("select public.save_student($1,$2,$3,'Alumno protegido','BJJ','Blanco',true)",[org,loc,student]);
  const save=()=>db.query("select public.record_student_opening($1,'Banco',(now() at time zone 'Europe/Dublin')::date,(now() at time zone 'Europe/Dublin')::date+20,true)",[student]);
  await db.exec('reset role');await db.query("insert into public.organization_memberships(organization_id,user_id,role,status) values($1,$2,'instructor','active')",[org,teacher.id]);await db.query('insert into public.staff_location_scopes values($1,$2,$3)',[org,teacher.id,loc]);
  for(const actor of [teacher,other]){await asUser(db,actor);await assert.rejects(save(),/access_denied/);assert.equal((await db.query('select * from public.student_opening_positions')).rows.length,0);}
  await db.exec('reset role;set role service_role');await assert.rejects(save(),/permission denied/);
  await asUser(db,owner);await db.query("select public.grant_access_exception($1,$2,current_date,current_date+5,'trial','Prueba previa')",[randomUUID(),student]);
  await assert.rejects(save(),/opening_in_use/);
  await db.exec("reset role;update public.access_exceptions set revoked_at=now()");await asUser(db,owner);
  await save();
  const data=(await db.query<{r:unknown[]}>('select public.export_organization_page($1,$2,0) r',[org,'student_opening_positions'])).rows[0].r;
  assert.equal(data.length,1);assert.ok(!JSON.stringify(data).includes('fingerprint'));
  await db.exec('reset role');await db.query("update public.saas_accounts set status='past_due' where organization_id=$1",[org]);await asUser(db,owner);
  await assert.rejects(save(),/trial_expired/);
 }finally{await db.close();}
});

test('future monthly Square setup keeps the paid days and separate siblings; immediate checkout waits',async()=>{
 const db=await database();try{
  const owner=await identity(db,'previous-square-owner@example.test');await asUser(db,owner);const org=await createOrg(db,'Cambio de plataforma ficticio');
  for(const zone of ['Europe/Madrid','Europe/Dublin']){
   const loc=await location(db,org,zone,zone),entity=randomUUID(),monthly=randomUUID(),once=randomUUID();
   await db.query("select public.save_billing_entity($1,$2,$3,'Titular ficticio','ES')",[org,loc,entity]);
   const stateHash=hash(entity);await db.query("select public.start_square_oauth($1,$2,'es')",[entity,stateHash]);
   const state=(await db.query<{r:{id:string}}>('select public.consume_square_oauth($1) r',[stateHash])).rows[0].r;
   await db.exec('reset role;set role service_role');await db.query("select public.complete_square_oauth($1,$2,'ES',$3,'v1.synthetic',now()+interval '30 days')",[state.id,'merchant-'+entity,JSON.stringify([{id:'location-'+loc,name:'Test',status:'ACTIVE',currency:'EUR'}])]);
   await asUser(db,owner);await db.query('select public.assign_square_location($1,$2)',[loc,'location-'+loc]);
   await db.query("select public.create_membership_plan($1,$2,$3,'Mensualidad',7500,'month')",[org,loc,monthly]);
   await db.query("select public.create_membership_plan($1,$2,$3,'Mes suelto',7500,'once')",[org,loc,once]);
   const operations=[];
   for(const kind of ['month','month','once']){
    const student=randomUUID(),contract=randomUUID(),token=hash(contract);
    await db.query("select public.save_student($1,$2,$3,'Alumno ficticio','BJJ','Blanco',true)",[org,loc,student]);
    await db.query("select public.record_student_opening($1,'Plataforma anterior',(now() at time zone $2)::date,(now() at time zone $2)::date+20,true)",[student,zone]);
    await db.query("select public.create_student_contract($1,$2,$3,'Mismo pagador','family@example.test',(now() at time zone $4)::date+21,'Condiciones de prueba aceptadas','square')",[contract,kind==='month'?monthly:once,student,zone]);
    await db.query('select public.issue_payer_link($1,$2)',[contract,token]);await db.exec('reset role;set role service_role');
    const offer=(await db.query<{r:{can_pay:boolean;payment_available_on:string|null;previous_paid_through:string;scheduled_start:boolean}}>('select public.payer_offer($1) r',[token])).rows[0].r;
    assert.ok(offer.previous_paid_through);assert.equal(offer.scheduled_start,true);
    if(kind==='month'){
     assert.equal(offer.can_pay,true);assert.equal(offer.payment_available_on,null);
     const prepare=async()=>(await db.query<{r:{operation:string;intent:string}}>('select public.prepare_square_checkout($1,$2,true) r',[token,contract])).rows[0].r;
     const first=await prepare();assert.equal(first.intent,'STORE');assert.equal((await prepare()).operation,first.operation);operations.push(first.operation);
    }else{
     assert.equal(offer.can_pay,false);assert.ok(offer.payment_available_on);
     await assert.rejects(db.query('select public.prepare_square_checkout($1,$2,false)',[token,contract]),/contract_not_started/);
     assert.equal((await db.query('select * from public.payer_checkout_attempts where contract_id=$1',[contract])).rows.length,0);
    }
    await asUser(db,owner);
   }
   assert.notEqual(operations[0],operations[1]);
  }
  await db.exec('reset role');assert.equal((await db.query('select * from public.payments')).rows.length,0);assert.equal((await db.query('select * from public.dues')).rows.length,0);
  // The retained legacy Stripe tuition path must not immediately charge a future period.
  const future=(await db.query<{id:string}>('select id from public.student_contracts limit 1')).rows[0].id;
  await db.query("update public.student_contracts set provider='stripe',account_id='acct_synthetic' where id=$1",[future]);
  const token=(await db.query<{token_hash:string}>('select token_hash from public.payer_links where contract_id=$1',[future])).rows[0].token_hash;
  await db.exec('set role service_role');await assert.rejects(db.query('select public.claim_payer_checkout($1,$2,true)',[token,future]),/contract_not_started/);
 }finally{await db.close();}
});
