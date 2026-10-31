import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {database,identity,asUser,createOrg,location} from './harness.ts';
test('Billing cycle: lease isolation, anchored monthly obligations, cancellation boundary, monitored failure and digest deduplication',async()=>{
 const db=await database();try{
  // The database and academy can be in different calendar months near midnight.
  await db.exec("set timezone='Europe/Madrid'");
  const owner=await identity(db,'cycle-owner@example.test');await asUser(db,owner);const org=await createOrg(db,'Ciclo sintético'),loc=await location(db,org,'Cork','Europe/Dublin'),s=randomUUID(),plan=randomUUID(),contract=randomUUID();
  await db.query("select public.save_student($1,$2,$3,'Alumno del ciclo','BJJ','Blanco',true)",[org,loc,s]);await db.query("select public.save_billing_entity($1,$2,$3,'Entidad del ciclo','IE')",[org,loc,randomUUID()]);await db.query("select public.create_plan($1,$2,$3,'Mensualidad',12000)",[org,loc,plan]);
  await db.query("select public.create_student_contract($1,$2,$3,'Pagador','payer@example.test',(date_trunc('month',now() at time zone 'Europe/Dublin')-interval '2 months')::date,'Condiciones válidas aceptadas','manual')",[contract,plan,s]);
  await assert.rejects(db.query('select public.claim_billing_cycle()'),/permission denied/);
  const cycle=async()=>{await db.exec('reset role;set role service_role');const id=(await db.query<{id:string}>('select public.claim_billing_cycle() id')).rows[0].id;assert.ok(id);assert.equal((await db.query<{id:string|null}>('select public.claim_billing_cycle() id')).rows[0].id,null);await db.query('select public.prepare_billing_cycle($1)',[id]);await db.query('select public.finish_billing_cycle($1)',[id]);return id;};
  const lease=await cycle();await assert.rejects(db.query('select public.prepare_billing_cycle($1)',[lease]),/stale_job/);
  await db.exec('reset role');assert.equal((await db.query('select * from public.dues where contract_id=$1',[contract])).rows.length,3);
  await cycle();await cycle();await db.exec('reset role');assert.equal((await db.query('select * from public.dues where contract_id=$1',[contract])).rows.length,3);assert.equal((await db.query("select * from public.email_outbox where template='billing_digest'")).rows.length,1);
  await asUser(db,owner);await db.query("select public.communicate_cancellation($1,$2,'end_of_period',null,'')",[contract,randomUUID()]);
  const health=(await db.query<{h:{delayed:boolean;failed:boolean}}>('select public.billing_worker_health($1) h',[org])).rows[0].h;assert.equal(health.delayed,false);assert.equal(health.failed,false);
  await db.exec('reset role');await db.query("update public.student_contracts set cancellation_effective_on=date_trunc('month',now() at time zone 'Europe/Dublin')::date where id=$1",[contract]);
  // Preserve existing paid/unpaid history; no new obligations after notice's effective boundary.
  await cycle();await cycle();await db.exec('reset role');assert.equal((await db.query('select * from public.dues where contract_id=$1',[contract])).rows.length,3);
  await db.exec('set role service_role');const failed=(await db.query<{id:string}>('select public.claim_billing_cycle() id')).rows[0].id;await db.query("select public.finish_billing_cycle($1,'provider_unavailable')",[failed]);
  await asUser(db,owner);assert.equal((await db.query<{h:{failed:boolean}}>('select public.billing_worker_health($1) h',[org])).rows[0].h.failed,true);
  await db.exec("reset role;update public.billing_worker_state set last_error=null,last_succeeded_at=now();insert into public.provider_events(environment,account_id,event_id,event_type,object_id,created_at) values('sandbox','acct_synthetic','evt_backlog','invoice.paid','in_synthetic',now()-interval '16 minutes')");
  await asUser(db,owner);assert.equal((await db.query<{h:{delayed:boolean}}>('select public.billing_worker_health($1) h',[org])).rows[0].h.delayed,true);
 }finally{await db.close();}
});
