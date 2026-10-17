import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {database,identity,asUser,createOrg,location} from './harness.ts';
test('Single month creates one explicit period; enrolment coexists without granting coverage or renewing',async()=>{
 const db=await database();try{
  // Keep the server in UTC; fixture calendar dates belong to the Madrid academy.
  await db.exec("set timezone='UTC'");
  const user=await identity(db,'plan-kinds@example.test');await asUser(db,user);const org=await createOrg(db,'Planes sintéticos'),loc=await location(db,org,'Sede'),s=randomUUID(),once=randomUUID(),enrolment=randomUUID(),c=randomUUID(),e=randomUUID();
  await db.query("select public.save_student($1,$2,$3,'Alumno de planes','BJJ','Blanco',true)",[org,loc,s]);await db.query("select public.save_billing_entity($1,$2,$3,'Entidad','ES')",[org,loc,randomUUID()]);
  await db.query("select public.create_membership_plan($1,$2,$3,'Mes suelto',12000,'once')",[org,loc,once]);await db.query("select public.create_membership_plan($1,$2,$3,'Matrícula',2000,'enrolment')",[org,loc,enrolment]);
  await db.query("select public.create_student_contract($1,$2,$3,'Tutor','tutor@example.test',(now() at time zone 'Europe/Madrid')::date,'Condiciones aceptadas del mes suelto','manual')",[c,once,s]);
  await db.query("select public.create_enrolment($1,$2,$3,'Tutor','tutor@example.test','Condiciones aceptadas de matrícula')",[e,enrolment,s]);
  const dues=(await db.query<{id:string;contract_id:string;service_period_end:string|null}>('select id,contract_id,service_period_end::text from public.dues where student_id=$1',[s])).rows;
  assert.equal(dues.length,2);assert.ok(dues.find(d=>d.contract_id===c)?.service_period_end);assert.equal(dues.find(d=>d.contract_id===e)?.service_period_end,null);
  await db.query("select public.record_payment($1,$2,2000,'cash',now(),'')",[dues.find(d=>d.contract_id===e)!.id,randomUUID()]);
  let state=(await db.query<{p:{decision:string;contract_id:string}}>('select public.student_financial_position($1) p',[s])).rows[0].p;assert.equal(state.contract_id,c);assert.notEqual(state.decision,'allowed');
  const payment=randomUUID(),due=dues.find(d=>d.contract_id===c)!.id;
  await assert.rejects(db.query("select public.record_payment_on_date($1,$2,12000,'cash',(now() at time zone 'Europe/Madrid')::date+1,'')",[due,payment]),/invalid_payment_date/);
  await db.query("select public.record_payment_on_date($1,$2,12000,'cash',(now() at time zone 'Europe/Madrid')::date,'')",[due,payment]);
  const recorded=(await db.query<{past:boolean;recent:boolean}>('select paid_at<=now() as past,paid_at>now()-interval \'1 minute\' as recent from public.payments where id=$1',[payment])).rows[0];assert.ok(recorded.past&&recorded.recent);
  state=(await db.query<{p:{decision:string;contract_id:string}}>('select public.student_financial_position($1) p',[s])).rows[0].p;assert.equal(state.decision,'allowed');
  await assert.rejects(db.query("select public.create_service_due($1,$2,((now() at time zone 'Europe/Madrid')::date+interval '1 month')::date,((now() at time zone 'Europe/Madrid')::date+interval '2 months')::date,(now() at time zone 'Europe/Madrid')::date)",[randomUUID(),c]),/one_off_period_exists/);
  assert.equal((await db.query<{renews:boolean}>('select renews from public.student_contracts where id=$1',[c])).rows[0].renews,false);
 }finally{await db.close();}
});
