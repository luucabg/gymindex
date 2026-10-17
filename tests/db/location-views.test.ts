import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {database,identity,asUser,createOrg,location} from './harness.ts';

test('location views filter before limits, reports, exports and reminders without widening RLS',async()=>{
 const db=await database();try{
  const owner=await identity(db,'views-owner@example.test'),manager=await identity(db,'views-manager@example.test'),other=await identity(db,'views-other@example.test');
  await asUser(db,owner);const org=await createOrg(db,'Synthetic views'),a=await location(db,org,'Cork'),b=await location(db,org,'Mislata');
  const ids:{due:string;payment:string;session:string;order:string}[]=[];
  const variant=randomUUID();await db.query("select public.create_variant($1,$2,'Synthetic gi','White','TEST-VIEW',1000)",[org,variant]);
  for(const [index,loc] of [a,b].entries()){
   const student=randomUUID(),due=randomUUID(),payment=randomUUID(),session=randomUUID(),order=randomUUID();ids.push({due,payment,session,order});
   await db.query("select public.save_student($1,$2,$3,'Test pupil','BJJ','White',true)",[org,loc,student]);
   await db.query("select public.save_billing_entity($1,$2,$3,'Test recipient','ES')",[org,loc,randomUUID()]);
   await db.query("select public.create_due($1,$2,$3,$4,'Test fee',1000,current_date)",[org,loc,due,student]);
   await db.query("select public.record_payment($1,$2,1000,'cash',now()+make_interval(mins=>$3),'TEST')",[due,payment,index]);
   await db.query("select public.save_session($1,$2,$3,'Test class','BJJ',to_char(now() at time zone 'Europe/Madrid','YYYY-MM-DD\"T\"HH24:MI'),60,'scheduled')",[org,loc,session]);
   await db.query("select public.adjust_stock($1,$2,$3,$4,1,'Synthetic stock')",[randomUUID(),org,loc,variant]);
   await db.query('select public.reserve_stock($1,$2,$3,$4,null,1)',[order,org,loc,variant]);
  }
  for(const [index,loc] of [a,b].entries()){
   assert.equal((await db.query<{id:string}>('select id from public.fee_balances($1,1,0,$2)',[org,loc])).rows[0].id,ids[index].due);
   assert.equal((await db.query<{id:string}>('select id from public.payment_history($1,1,0,$2)',[org,loc])).rows[0].id,ids[index].payment);
   assert.equal((await db.query('select id from public.fee_balances($1,1,1,$2)',[org,loc])).rows.length,0);
   assert.deepEqual((await db.query<{id:string}>('select id from public.stock_order_balances($1,$2)',[org,loc])).rows.map(r=>r.id),[ids[index].order]);
   assert.deepEqual((await db.query<{id:string}>('select id from public.session_photo_tasks($1,$2)',[org,loc])).rows.map(r=>r.id),[ids[index].session]);
   assert.equal((await db.query('select * from public.export_payments($1,current_date-1,current_date+1,$2)',[org,loc])).rows.length,1);
   const summary=(await db.query<{paid:number;sessions:number}>('select * from public.report_summary($1,current_date-1,current_date+1,$2)',[org,loc])).rows[0];
   assert.equal(Number(summary.paid),1000);assert.equal(Number(summary.sessions),1);
  }
  assert.equal((await db.query('select id from public.fee_balances($1)',[org])).rows.length,2);
  await db.exec('reset role');
  await db.query("insert into public.organization_memberships(organization_id,user_id,role) values($1,$2,'manager')",[org,manager.id]);
  await db.query('insert into public.staff_location_scopes values($1,$2,$3)',[org,manager.id,a]);
  for(const actor of [manager,other]){
   await asUser(db,actor);
   assert.equal((await db.query('select id from public.fee_balances($1,50,0,$2)',[org,b])).rows.length,0);
   assert.equal((await db.query('select id from public.session_photo_tasks($1,$2)',[org,b])).rows.length,0);
   assert.equal((await db.query('select * from public.export_payments($1,current_date-1,current_date+1,$2)',[org,b])).rows.length,0);
   assert.equal(Number((await db.query<{paid:number}>('select * from public.report_summary($1,current_date-1,current_date+1,$2)',[org,b])).rows[0].paid),0);
  }
 }finally{await db.close();}
});
