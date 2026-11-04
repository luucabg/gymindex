import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {database,identity,asUser,createOrg,location} from './harness.ts';

async function fixture(){
 const db=await database(),owner=await identity(db,'coverage-owner@example.test'),teacher=await identity(db,'coverage-teacher@example.test');
 await asUser(db,owner);const org=await createOrg(db,'Equipo de prueba V3'),loc=await location(db,org,'Cork','Europe/Dublin'),otherLocation=await location(db,org,'Mislata');
 const plan=randomUUID();await db.query("select public.save_billing_entity($1,$2,$3,'Entidad sintética','IE')",[org,loc,randomUUID()]);
 await db.query("select public.create_plan($1,$2,$3,'Mensualidad BJJ',12000)",[org,loc,plan]);
 await db.exec('reset role');await db.query("insert into public.organization_memberships values($1,$2,'instructor','active')",[org,teacher.id]);
 await db.query('insert into public.staff_location_scopes values($1,$2,$3)',[org,teacher.id,loc]);await asUser(db,owner);
 const student=async(name='Alumno sintético')=>{const id=randomUUID();await db.query("select public.save_student($1,$2,$3,$4,'BJJ','Blanco',true)",[org,loc,id,name]);return id;};
 const contract=async(id:string)=>{const cid=randomUUID();await db.query("select public.create_student_contract($1,$2,$3,'Pagador sintético','payer@example.test','2026-01-01','Condiciones sintéticas aceptadas por el pagador','manual')",[cid,plan,id]);return cid;};
 const due=async(cid:string,start:string,end:string)=>{const id=randomUUID();await db.query('select public.create_service_due($1,$2,$3,$4,$3)',[id,cid,start,end]);return id;};
 const position=async(id:string,at='2026-10-16T12:00:00Z')=>(await db.query<{p:{decision:string;reason:string;financial_state:string;overdue_amount:number;valid_until:string;sync_stale:boolean}}>('select public.student_financial_position($1,$2) p',[id,at])).rows[0].p;
 return{db,owner,teacher,org,loc,otherLocation,plan,student,contract,due,position};
}
test('V3: eight valid contracts and four unpaid periods retain EUR 3840; latest payment cannot erase arrears',async()=>{
 const f=await fixture();try{
 let debt=0;for(let i=0;i<8;i++){
  const student=await f.student(`Alumno sintético ${i}`),cid=await f.contract(student);
  for(let m=1;m<=4;m++)await f.due(cid,`2026-0${m}-01`,`2026-0${m+1}-01`);
  debt+=Number((await f.position(student)).overdue_amount);
 }
 assert.equal(debt,384000);
 const s=await f.student('Último mes pagado'),c=await f.contract(s);
 for(let m=6;m<=8;m++)await f.due(c,`2026-0${m}-01`,`2026-0${m+1}-01`);
 const current=await f.due(c,'2026-10-01','2026-11-01');await f.db.query("select public.record_payment($1,$2,12000,'cash','2026-10-01T12:00:00Z','')",[current,randomUUID()]);
 const p=await f.position(s);assert.equal(Number(p.overdue_amount),36000);assert.equal(p.financial_state,'overdue');assert.equal(p.decision,'allowed');assert.equal(p.valid_until,'2026-11-01');
 await f.db.query('select public.refresh_billing_attention($1,$2)',[f.org,f.loc]);
 const incidents=await f.db.query<{id:string}>('select id from public.billing_incidents where student_id=$1 and kind=\'overdue\' and resolved_at is null',[s]);assert.equal(incidents.rows.length,1);
 await f.db.query("select public.acknowledge_billing_incident($1,'Contactado, todavía no pagado')",[incidents.rows[0].id]);
 await f.db.query('select public.refresh_billing_attention($1,$2)',[f.org,f.loc]);
 assert.equal((await f.db.query('select id from public.billing_incidents where student_id=$1 and kind=\'overdue\' and resolved_at is null',[s])).rows.length,1);
 }finally{await f.db.close();}
});
test('V3: coverage respects gaps, service periods, partial payments, refunds, disciplines and disputes',async()=>{
 const f=await fixture();try{
 const s=await f.student(),c=await f.contract(s),sept=await f.due(c,'2026-09-01','2026-10-01');
 await f.db.query("select public.record_payment($1,$2,12000,'cash','2026-10-10T12:00:00Z','Pago tardío septiembre')",[sept,randomUUID()]);
 assert.equal((await f.position(s)).decision,'review');
 const october=await f.due(c,'2026-10-01','2026-11-01'),payment=randomUUID();
 await f.db.query("select public.record_payment($1,$2,6000,'cash','2026-10-10T12:00:00Z','Parcial')",[october,payment]);
 assert.equal((await f.position(s)).decision,'blocked');
 await f.db.query("select public.record_payment($1,$2,6000,'transfer','2026-10-10T12:00:00Z','Resto')",[october,randomUUID()]);
 assert.equal((await f.position(s)).decision,'allowed');
 const wrong=await f.db.query<{decision:string}>('select * from public.student_access_status($1,$2,$3,\'Judo\')',[f.org,[s],'2026-10-16T12:00:00Z']);
 assert.notEqual(wrong.rows[0].decision,'allowed');
 await f.db.query("select public.refund_manual_payment($1,$2,1000,'Devolución sintética')",[payment,randomUUID()]);
 assert.equal((await f.position(s)).decision,'blocked');assert.equal(Number((await f.position(s)).overdue_amount),1000);
 await f.db.exec('reset role');await f.db.query("insert into public.payment_disputes(organization_id,location_id,payment_id,provider,account_id,external_id,amount,status) values($1,$2,$3,'stripe','acct_test','dp_synthetic',3000,'open')",[f.org,f.loc,payment]);await asUser(f.db,f.owner);
 assert.equal((await f.position(s)).financial_state,'disputed');assert.equal(Number((await f.position(s)).overdue_amount),4000,'independent refund and disputed funds reduce confirmed funds; outstanding never exceeds the original fee');assert.equal((await f.position(s)).decision,'review');
 await f.db.exec('reset role');await f.db.query('update public.payment_disputes set amount=6000 where payment_id=$1',[payment]);await asUser(f.db,f.owner);assert.equal(Number((await f.position(s)).overdue_amount),6000,'a dispute for the whole payment plus a partial refund cannot inflate the original fee');
 }finally{await f.db.close();}
});
test('V3: scheduled cancellation persists through SaaS suspension and preserves paid service and old debt',async()=>{
 const f=await fixture();try{
 // The cancellation is received now, so its paid period must still be current.
 const dates=(await f.db.query<{first:string;end:string;following:string}>("select to_char(date_trunc('month',now() at time zone 'Europe/Dublin'),'YYYY-MM-DD') first,to_char(date_trunc('month',now() at time zone 'Europe/Dublin')+interval '1 month','YYYY-MM-DD') as end,to_char(date_trunc('month',now() at time zone 'Europe/Dublin')+interval '2 months','YYYY-MM-DD') following")).rows[0];
 const s=await f.student(),c=await f.contract(s),current=await f.due(c,dates.first,dates.end);
 await f.db.query("select public.record_payment($1,$2,12000,'cash',$3,'')",[current,randomUUID(),dates.first+'T12:00:00Z']);
 await f.db.exec('reset role');await f.db.query("update public.saas_accounts set trial_ends_at=now()-interval '1 day' where organization_id=$1",[f.org]);await asUser(f.db,f.owner);
 const id=randomUUID();for(let i=0;i<2;i++)await f.db.query("select public.communicate_cancellation($1,$2,'end_of_period',null,'')",[c,id]);
 const notice=(await f.db.query<{effective_on:string}>('select effective_on::text from public.contract_notices where id=$1',[id])).rows[0];assert.equal(notice.effective_on,dates.end);
 assert.equal((await f.position(s,dates.first+'T12:00:00Z')).decision,'allowed');assert.equal((await f.position(s,dates.end+'T00:01:00Z')).decision,'blocked');
 assert.equal((await f.db.query('select * from public.contract_notices where contract_id=$1',[c])).rows.length,1);
 await f.db.exec('reset role');await f.db.query("update public.saas_accounts set trial_ends_at=now()+interval '1 day' where organization_id=$1",[f.org]);await asUser(f.db,f.owner);
 await assert.rejects(f.due(c,dates.end,dates.following),/contract_ended/);
 assert.equal((await f.db.query('select * from public.dues where contract_id=$1',[c])).rows.length,1);
 }finally{await f.db.close();}
});
test('V3: actual attendance survives missing coverage, access exception never marks paid, teacher sees no debt',async()=>{
 const f=await fixture();try{
 const s=await f.student(),c=await f.contract(s);await f.due(c,'2026-10-01','2026-11-01');const session=randomUUID();
 await f.db.query("select public.save_session($1,$2,$3,'BJJ','BJJ','2026-10-16T12:00',60)",[f.org,f.loc,session]);
 await asUser(f.db,f.teacher);for(let i=0;i<2;i++)await f.db.query('select public.record_attendance($1,$2,true)',[session,s]);
 assert.equal((await f.db.query('select * from public.attendance_records where student_id=$1 and present',[s])).rows.length,1);
 assert.equal((await f.db.query('select * from public.billing_incidents')).rows.length,0);
 assert.equal((await f.db.query('select * from public.dues')).rows.length,0);
 await assert.rejects(f.position(s),/access_denied/);
 await assert.rejects(f.db.query("select public.grant_access_exception($1,$2,'2026-10-16','2026-10-17','exception','Promesa')",[randomUUID(),s]),/access_denied/);
 const badge=(await f.db.query<{reason:string}>('select * from public.student_access_status($1,$2,$3)',[f.org,[s],'2026-10-16T12:00:00Z'])).rows[0];assert.equal(badge.reason,'reception');
 await asUser(f.db,f.owner);assert.equal((await f.db.query("select * from public.billing_incidents where kind='attendance' and student_id=$1",[s])).rows.length,1);
 const exception=randomUUID();await f.db.query("select public.grant_access_exception($1,$2,'2026-10-16','2026-10-17','exception','Autorizado por recepción')",[exception,s]);
 assert.equal((await f.position(s)).reason,'exception');assert.equal(Number((await f.position(s)).overdue_amount),12000);assert.equal((await f.position(s,'2026-10-17T12:00:00Z')).decision,'blocked');
 await f.db.query('select public.revoke_access_exception($1)',[exception]);assert.equal((await f.position(s)).decision,'blocked');
 const foreign=randomUUID();await f.db.query("select public.save_student($1,$2,$3,'Otra sede','BJJ','',true)",[f.org,f.otherLocation,foreign]);await asUser(f.db,f.teacher);
 assert.equal((await f.db.query('select * from public.student_access_status($1,$2)',[f.org,[foreign]])).rows.length,0);
 }finally{await f.db.close();}
});
test('V3: scholarships, stale data, explicit grace and anchored calendar boundaries',async()=>{
 const f=await fixture();try{
 const s=await f.student();assert.equal((await f.position(s)).reason,'no_plan');
 await f.db.query("select public.grant_access_exception($1,$2,'2026-10-01','2026-11-01','scholarship','Beca sintética autorizada')",[randomUUID(),s]);assert.equal((await f.position(s)).reason,'scholarship');
 const p=await f.student(),c=await f.contract(p);await f.due(c,'2026-10-01','2026-11-01');await f.db.query('select public.set_payment_grace($1,3)',[f.loc]);
 assert.equal((await f.position(p,'2026-10-03T12:00:00Z')).decision,'grace');assert.equal((await f.position(p)).decision,'blocked');
 await f.db.exec('reset role');await f.db.query("update public.student_contracts set provider='stripe',last_synced_at=now()-interval '25 hours' where id=$1",[c]);
 const boundaries=await f.db.query<{d:string}>("select private.period_boundary('2024-01-31',m)::text d from generate_series(1,3) m");assert.deepEqual(boundaries.rows.map(r=>r.d),['2024-02-29','2024-03-31','2024-04-30']);
 await asUser(f.db,f.owner);assert.equal((await f.position(p)).reason,'sync_stale');assert.equal((await f.position(p)).decision,'review');
 }finally{await f.db.close();}
});
