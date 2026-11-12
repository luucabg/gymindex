import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes,randomUUID} from 'node:crypto';
import {database,identity,asUser,createOrg,location} from './harness.ts';

test('Academy admins can pause and resume a manual membership without changing paid access or invoicing skipped months',async()=>{
 const db=await database();
 try{
  const owner=await identity(db,'pause-owner@example.test');await asUser(db,owner);
  const org=await createOrg(db,'Academia Pausa Ficticia'),loc=await location(db,org,'Cork ficticia','Europe/Dublin');
  const plan=randomUUID(),student=randomUUID(),otherStudent=randomUUID(),contract=randomUUID(),otherContract=randomUUID();
  await db.query("select public.save_billing_entity($1,$2,$3,'Entidad ficticia','IE')",[org,loc,randomUUID()]);
  await db.query("select public.create_plan($1,$2,$3,'Cuota mensual',7500)",[org,loc,plan]);
  const {today,next,following,older,skipOne,skipTwo,restart}= (await db.query<Record<string,string>>(`
   with d as (select (now() at time zone 'Europe/Dublin')::date a), b as (select a,(a-interval '3 months')::date z from d)
   select a::text today,(a+interval '1 month')::date::text next,(a+interval '2 months')::date::text following,
    z::text older,(z+interval '1 month')::date::text "skipOne",(z+interval '2 months')::date::text "skipTwo",(z+interval '3 months')::date::text restart from b`)).rows[0];
  for(const [id,agreement,start] of [[student,contract,today],[otherStudent,otherContract,older]]){
   await db.query("select public.save_student($1,$2,$3,'Alumno ficticio','BJJ','white',true)",[org,loc,id]);
   await db.query("select public.create_student_contract($1,$2,$3,'Pagador ficticio','payer@example.test',$4,'Condiciones mensuales ficticias','manual')",[agreement,plan,id,start]);
  }
  const due=randomUUID(),payment=randomUUID(),futureDue=randomUUID(),pauseId=randomUUID(),undoId=randomUUID(),link=randomBytes(32).toString('hex');
  await db.query('select public.create_service_due($1,$2,$3,$4,$3)',[due,contract,today,next]);
  await db.query("select public.record_payment($1,$2,7500,'cash',now(),'Recibo ficticio')",[due,payment]);
  await db.query('select public.create_service_due($1,$2,$3,$4,$3)',[futureDue,contract,next,following]);
  await db.query("select public.create_due($1,$2,$3,$4,'Deuda anterior',2500,$5::date-1)",[org,loc,randomUUID(),student,today]);
  await db.query('select public.issue_payer_link($1,$2)',[contract,link]);
  const position=async(id:string,at?:string)=>(await db.query<{v:{pause?:{state:string;date:string;id?:string;resume_on?:string};decision:string;reason:string;overdue_amount:number;valid_until:string}}>('select public.student_financial_position($1,coalesce($2::timestamptz,now())) v',[id,at??null])).rows[0].v;
  const change=(id:string,action:string,on:string,target=contract)=>db.query('select public.change_student_pause($1,$2,$3,$4)',[target,id,action,on]);

  await db.exec('reset role');
  const admin=await identity(db,'pause-admin@example.test'),manager=await identity(db,'pause-manager@example.test'),outsider=await identity(db,'pause-outsider@example.test');
  await db.query("insert into public.organization_memberships(organization_id,user_id,role,status) values($1,$2,'admin','active'),($1,$3,'manager','active')",[org,admin.id,manager.id]);
  await db.query('insert into public.staff_location_scopes(organization_id,user_id,location_id) values($1,$2,$3)',[org,manager.id,loc]);
  await asUser(db,outsider);await assert.rejects(change(pauseId,'pause',following),/access_denied/);
  await asUser(db,manager);await assert.rejects(change(pauseId,'pause',following),/access_denied/);
  await asUser(db,admin);
  assert.deepEqual((await position(student)).pause,{state:'available',date:following});
  await assert.rejects(change(pauseId,'pause',next),/student_pause_changed/);
  await change(undoId,'pause',following);await change(undoId,'undo',following);await change(undoId,'undo',following);
  assert.equal((await position(student)).pause?.state,'available');
  await change(pauseId,'pause',following);await change(pauseId,'pause',following);
  await assert.rejects(change(randomUUID(),'pause',following),/student_pause_changed/);
  await assert.rejects(db.query('select * from public.student_contract_pauses'),/permission denied/);
  const current=await position(student);
  assert.equal(current.pause?.state,'scheduled');assert.equal(current.decision,'allowed');assert.equal(current.valid_until,next);assert.equal(current.overdue_amount,2500);
  assert.equal((await position(student,following+'T12:00:00Z')).reason,'paused');
  assert.equal((await db.query<{reason:string}>('select reason from public.student_access_status($1,array[$2]::uuid[],$3)',[org,student,following+'T12:00:00Z'])).rows[0].reason,'paused');
  await assert.rejects(db.query("select public.create_service_due($1,$2,$3,$3::date+28,$3)",[randomUUID(),contract,following]),/student_pause_period/);
  await assert.rejects(db.query('select public.quote_student_price($1,$2,5000)',[randomUUID(),contract]),/price_change_unavailable/);
  assert.equal((await db.query('select id from public.payments where id=$1',[payment])).rows.length,1);
  assert.equal((await db.query('select id from public.dues where id=$1 and not voided',[futureDue])).rows.length,1);
  assert.equal((await db.query('select id from public.contract_notices where contract_id=$1',[contract])).rows.length,0);

  await db.exec('reset role; set role service_role');
  const offer=(await db.query<{v:{pause:Record<string,unknown>;next_renewal_on:string|null;renews:boolean}}>('select public.payer_offer($1) v',[link])).rows[0].v;
  assert.deepEqual(offer.pause,{state:'scheduled',date:following});assert.equal(offer.next_renewal_on,null);assert.equal(offer.renews,false);

  // In a second synthetic record, two calendar months have already passed.
  const pastPause=randomUUID();await db.exec('reset role');
  await db.query('insert into public.student_contract_pauses(id,organization_id,contract_id,starts_on) values($1,$2,$3,$4)',[pastPause,org,otherContract,skipOne]);
  await asUser(db,admin);const paused=(await position(otherStudent)).pause;
  assert.equal(paused?.state,'paused');assert.ok(paused.resume_on);
  await change(pastPause,'resume',paused.resume_on,otherContract);await change(pastPause,'resume',paused.resume_on,otherContract);
  assert.equal((await position(otherStudent)).pause?.state,'resume_scheduled');
  await db.exec('reset role');
  await db.query('update public.student_contract_pauses set resumes_on=$2 where id=$1',[pastPause,restart]);
  const cycle=async()=>{
   await db.exec('reset role; set role service_role');
   const lease=(await db.query<{id:string}>('select public.claim_billing_cycle() id')).rows[0].id;
   await db.query('select public.prepare_billing_cycle($1)',[lease]);await db.query('select public.finish_billing_cycle($1)',[lease]);
  };
  await cycle();await cycle();await cycle();await db.exec('reset role');
  const generated=(await db.query<{d:string}>('select service_period_start::text d from public.dues where contract_id=$1 order by service_period_start',[otherContract])).rows.map(row=>row.d);
  assert.deepEqual(generated,[older,restart]);assert.ok(!generated.includes(skipTwo));

  await asUser(db,owner,'aal2');
  const exported=(await db.query<{v:{id:string}[]}>("select public.export_organization_page($1,'student_contract_pauses') v",[org])).rows[0].v;
  assert.deepEqual(new Set(exported.map(row=>row.id)),new Set([pauseId,undoId,pastPause]));
  await db.query("select public.communicate_cancellation($1,$2,'end_of_period',null,'')",[contract,randomUUID()]);
  await assert.rejects(change(pauseId,'undo',following),/student_pause_unavailable/);
 }finally{await db.close();}
});
