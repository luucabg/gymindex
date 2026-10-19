import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {database,identity,asUser,createOrg,location} from './harness.ts';

const row=(id='001')=>({line:2,external_id:id,name:'Alumno ficticio '+id,discipline:'BJJ',grade:'',active:'true',previous_plan:'Mensual anterior',overdue_amount:'2500',currency:'EUR',paid_from:'2026-01-01',paid_through:'2026-01-31'});
type Report={ready:number;existing:number;created:number;invalid:number;blocked_reason:string|null;items:{status:string;student_id:string|null}[];opening:{saved:number;debt_total:number;new_debt:number;coverage_total:number;review_token:string}};

test('opening import keeps debt, paid coverage and revenue separate, retries safely and guards overlapping renewals',async()=>{
 const db=await database();try{
  const owner=await identity(db,'opening-owner@example.test');await asUser(db,owner);
  const org=await createOrg(db,'Importación ficticia'),loc=await location(db,org,'Madrid');
  await db.query("select public.save_billing_entity($1,$2,$3,'Titular ficticio','ES')",[org,loc,randomUUID()]);
  const run=async(rows=[row()],confirm=false,token:string|null=null,stopped=true)=>(await db.query<{r:Report}>('select public.import_student_opening($1,$2,$3,$4,$5::jsonb,$6,true,$7,$8) r',[org,loc,'Origen inicial','2026-01-15',JSON.stringify(rows),confirm,stopped,token])).rows[0].r;
  const preview=await run();assert.equal(preview.ready,1);assert.equal(preview.opening.debt_total,2500);assert.equal(preview.opening.coverage_total,1);
  assert.equal((await db.query('select * from public.students')).rows.length,0);
  assert.equal((await run([row()],true,preview.opening.review_token,false)).blocked_reason,'legacy_renewal_required');
  assert.equal((await run([row()],true,'tampered')).blocked_reason,'opening_review_changed');
  const done=await run([row()],true,preview.opening.review_token);assert.equal(done.created,1);assert.equal(done.opening.saved,1);
  const again=await run([row()],true,preview.opening.review_token);assert.equal(again.existing,1);assert.equal(again.opening.saved,0);
  const student=(await db.query<{id:string}>('select id from public.students')).rows[0].id;
  const position=(await db.query<{r:{decision:string;valid_until:string;overdue_amount:number;financial_state:string}}>("select public.student_financial_position($1,'2026-01-31 22:30Z') r",[student])).rows[0].r;
  assert.equal(position.decision,'allowed');assert.equal(position.valid_until,'2026-02-01');assert.equal(position.overdue_amount,2500);assert.equal(position.financial_state,'overdue');
  assert.equal((await db.query<{reason:string}>("select reason from public.student_access_status($1,array[$2::uuid],'2026-01-31 22:30Z','Judo')",[org,student])).rows[0].reason,'reception');
  assert.equal((await db.query<{r:{decision:string}}>("select public.student_financial_position($1,'2026-01-31 23:00Z') r",[student])).rows[0].r.decision,'review');
  const due=(await db.query<{id:string}>('select id from public.dues')).rows[0].id;
  assert.equal(Number((await db.query<{outstanding:number}>('select outstanding from public.fee_balances($1)',[org])).rows[0].outstanding),2500);
  await db.exec('reset role');
  await assert.rejects(db.query('update public.student_opening_positions set paid_through=null where student_id=$1',[student]),/opening_paid_period/);
  for(const table of ['payments','refunds','student_contracts','payers','billing_operations'])assert.equal((await db.query(`select * from public.${table}`)).rows.length,0,table);
  await asUser(db,owner);
  const plan=randomUUID();await db.query("select public.create_plan($1,$2,$3,'Nueva cuota',4900)",[org,loc,plan]);
  await assert.rejects(db.query("select public.create_student_contract($1,$2,$3,'Pagador ficticio','payer@example.test','2026-01-31','Condiciones ficticias aceptadas','manual')",[randomUUID(),plan,student]),/opening_period_overlap/);
  await db.query("select public.create_student_contract($1,$2,$3,'Pagador ficticio','payer@example.test','2026-02-01','Condiciones ficticias aceptadas','manual')",[randomUUID(),plan,student]);
  await db.query("select public.record_payment($1,$2,500,'cash','2026-01-16','Pago sintético')",[due,randomUUID()]);
  assert.equal(Number((await db.query<{outstanding:number}>('select outstanding from public.fee_balances($1)',[org])).rows[0].outstanding),2000);
  assert.equal((await run([row()],true,preview.opening.review_token)).existing,1);
  assert.equal((await run([{...row(),overdue_amount:'2400'}],true,preview.opening.review_token)).items[0].status,'opening_conflict');
  const exportResult=(await db.query<{r:unknown[]}>('select public.export_organization_page($1,$2,0) r',[org,'student_opening_positions'])).rows[0].r;
  assert.equal(exportResult.length,1);assert.ok(!JSON.stringify(exportResult).includes('fingerprint'));
  await db.query("select public.revoke_opening_coverage($1,'Fechas incorrectas en origen')",[student]);
  assert.notEqual((await db.query<{r:{decision:string}}>("select public.student_financial_position($1,'2026-01-20') r",[student])).rows[0].r.decision,'allowed');
  await run([row()],true,preview.opening.review_token);
  assert.equal((await db.query<{r:{opening:{coverage_revoked:boolean}}}>("select public.student_financial_position($1,'2026-01-20') r",[student])).rows[0].r.opening.coverage_revoked,true);
 }finally{await db.close();}
});

test('opening import validates all rows atomically and permits adding opening data to an existing imported record',async()=>{
 const db=await database();try{
  const owner=await identity(db,'opening-validation@example.test');await asUser(db,owner);const org=await createOrg(db,'Validación ficticia'),loc=await location(db,org,'Dublín','Europe/Dublin');
  const run=async(rows:unknown[],cutoff='2026-01-15',confirm=false,token:string|null=null)=>(await db.query<{r:Report}>('select public.import_student_opening($1,$2,$3,$4,$5::jsonb,$6,true,true,$7) r',[org,loc,'Lista',cutoff,JSON.stringify(rows),confirm,token])).rows[0].r;
  assert.equal((await run([row()])).blocked_reason,'opening_entity_required');
  await db.query("select public.save_billing_entity($1,$2,$3,'Titular ficticio','IE')",[org,loc,randomUUID()]);
  const invalid=[{...row('002'),overdue_amount:'-1'},{...row('003'),paid_from:'2026-02-30'},{...row('004'),currency:'BRL'},{...row('005'),paid_through:''},{...row('006'),overdue_amount:'10000001'},{...row('007'),paid_through:'2027-01-02'}];
  const report=await run([row(),...invalid]);assert.equal(report.invalid,6);assert.equal(report.ready,1);assert.equal(report.blocked_reason,'opening_errors');
  assert.equal((await run([row(),...invalid],'2026-01-15',true,report.opening.review_token)).opening.saved,0);
  assert.equal((await db.query('select * from public.students')).rows.length,0);
  assert.equal((await run([row()],'2099-01-01')).items[0].status,'invalid_cutoff');
  await assert.rejects(run([{...row(),provider:'square'}]),/invalid_import/);
  const {previous_plan,overdue_amount,currency,paid_from,paid_through,...base}=row();void previous_plan;void overdue_amount;void currency;void paid_from;void paid_through;
  await db.query("select public.import_students($1,$2,'Lista',$3::jsonb,true,true)",[org,loc,JSON.stringify([base])]);
  const preview=await run([row()]);assert.equal(preview.ready,1);
  const result=await run([row()],'2026-01-15',true,preview.opening.review_token);assert.equal(result.created,0);assert.equal(result.opening.saved,1);
  const student=(await db.query<{id:string}>('select id from public.students')).rows[0].id;
  assert.equal((await db.query<{r:{decision:string}}>("select public.student_financial_position($1,'2026-01-31 23:30Z') r",[student])).rows[0].r.decision,'allowed');
  assert.equal((await db.query<{r:{decision:string}}>("select public.student_financial_position($1,'2026-02-01 00:00Z') r",[student])).rows[0].r.decision,'review');
 }finally{await db.close();}
});

test('opening positions enforce scoped roles, read-only access, tenant isolation and source deletion',async()=>{
 const db=await database();try{
  const owner=await identity(db,'opening-scope@example.test'),teacher=await identity(db,'opening-teacher@example.test'),other=await identity(db,'opening-other@example.test'),manager=await identity(db,'opening-manager@example.test');
  await asUser(db,owner);const org=await createOrg(db,'Ámbito ficticio'),loc=await location(db,org,'Sede'),second=await location(db,org,'Segunda');
  await db.query("select public.save_billing_entity($1,$2,$3,'Titular ficticio','ES')",[org,loc,randomUUID()]);
  const run=async(l=loc,confirm=false,token:string|null=null)=>(await db.query<{r:Report}>("select public.import_student_opening($1,$2,'Lista','2026-01-15',$3::jsonb,$4,true,true,$5) r",[org,l,JSON.stringify([row()]),confirm,token])).rows[0].r;
  const preview=await run();await run(loc,true,preview.opening.review_token);
  const student=(await db.query<{id:string}>('select id from public.students')).rows[0].id;
  await db.exec('reset role');
  for(const [actor,role] of [[teacher,'instructor'],[manager,'manager']] as const){await db.query("insert into public.organization_memberships(organization_id,user_id,role,status) values($1,$2,$3,'active')",[org,actor.id,role]);await db.query('insert into public.staff_location_scopes values($1,$2,$3)',[org,actor.id,loc]);}
  await asUser(db,teacher);await assert.rejects(run(),/access_denied/);assert.equal((await db.query('select * from public.student_opening_positions')).rows.length,0);
  assert.equal((await db.query<{reason:string}>("select reason from public.student_access_status($1,array[$2::uuid],'2026-01-20','BJJ')",[org,student])).rows[0].reason,'covered');
  await asUser(db,other);await assert.rejects(run(),/access_denied/);await assert.rejects(db.query("select public.revoke_opening_coverage($1,'No autorizado')",[student]),/access_denied/);assert.equal((await db.query('select * from public.student_opening_positions')).rows.length,0);
  await asUser(db,manager);await run();await assert.rejects(run(second),/access_denied/);
  await db.exec('reset role');await db.query("update public.saas_accounts set status='past_due' where organization_id=$1",[org]);
  await asUser(db,owner);await run();await assert.rejects(run(loc,true,preview.opening.review_token),/trial_expired/);
  await db.exec('reset role');await db.query('delete from public.student_import_rows where student_id=$1',[student]);
  assert.equal((await db.query('select * from public.student_opening_positions')).rows.length,0);
 }finally{await db.close();}
});
