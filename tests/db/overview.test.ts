import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {database,identity,asUser,createOrg,location} from './harness.ts';

test('overview totals agree with reports, count distinct debtors and respect locations, dates and RLS',async()=>{
 const db=await database();try{
  const owner=await identity(db,'overview-owner@example.test'),manager=await identity(db,'overview-manager@example.test'),teacher=await identity(db,'overview-teacher@example.test'),outsider=await identity(db,'overview-outsider@example.test');
  await asUser(db,owner);const org=await createOrg(db,'Synthetic overview'),a=await location(db,org,'Location A'),b=await location(db,org,'Location B','Europe/Dublin');
  const students=[randomUUID(),randomUUID(),randomUUID()];
  for(const [i,loc] of [a,a,b].entries()){
   await db.query("select public.save_student($1,$2,$3,$4,'BJJ','White',true)",[org,loc,students[i],`Synthetic pupil ${i}`]);
   if(i!==1)await db.query("select public.save_billing_entity($1,$2,$3,'Synthetic recipient','ES')",[org,loc,randomUUID()]);
  }
  const due=async(student:string,loc:string,amount:number,offset=-1)=>{const id=randomUUID();await db.query("select public.create_due($1,$2,$3,$4,'Synthetic fee',$5,(now() at time zone 'Europe/Madrid')::date+$6::integer)",[org,loc,id,student,amount,offset]);return id;};
  const partial=await due(students[0],a,6000);await due(students[0],a,4000);await due(students[0],a,1000,0);await due(students[0],a,1000,1);
  await db.query("select public.record_payment($1,$2,2000,'cash',now(),'Partial')",[partial,randomUUID()]);
  const refunded=await due(students[1],a,2000),payment=randomUUID();
  await db.query("select public.record_payment($1,$2,2000,'transfer',now(),'Paid')",[refunded,payment]);
  await db.query("select public.refund_manual_payment($1,$2,500,'Synthetic refund')",[payment,randomUUID()]);
  const paid=await due(students[2],b,7000);await db.query("select public.record_payment($1,$2,7000,'cash',now(),'Paid')",[paid,randomUUID()]);
  const voided=await due(students[0],a,9000);
  await db.exec('reset role');
  await db.query('update public.dues set voided=true where id=$1',[voided]);
  await db.query('update public.students set active=false where id=$1',[students[1]]);
  await db.query("insert into public.payment_disputes(organization_id,location_id,payment_id,provider,account_id,external_id,amount,status) values($1,$2,$3,'stripe','acct_synthetic','dp_overview',300,'open')",[org,a,payment]);
  for(const [actor,role] of [[manager,'manager'],[teacher,'instructor']] as const){
   await db.query('insert into public.organization_memberships(organization_id,user_id,role) values($1,$2,$3)',[org,actor.id,role]);
   await db.query('insert into public.staff_location_scopes values($1,$2,$3)',[org,actor.id,a]);
  }
  await asUser(db,owner);
  const session=randomUUID(),cancelled=randomUUID(),yesterday=randomUUID();
  for(const [id,offset] of [[session,0],[cancelled,0],[yesterday,-1]] as const){
   await db.query("select public.save_session($1,$2,$3,'Synthetic class','BJJ',to_char((now() at time zone 'Europe/Madrid')+make_interval(days=>$4),'YYYY-MM-DD\"T\"HH24:MI'),60,'scheduled')",[org,a,id,offset]);
   await db.query('select public.record_attendance($1,$2,true)',[id,students[0]]);
  }
  await db.exec('reset role');await db.query("update public.class_sessions set status='cancelled' where id=$1",[cancelled]);await asUser(db,owner);
  const variant=randomUUID(),order=randomUUID();
  await db.query("select public.create_variant($1,$2,'Synthetic belt','White','SYN-OVERVIEW',1000)",[org,variant]);
  await db.query("select public.adjust_stock($1,$2,$3,$4,1,'Synthetic stock')",[randomUUID(),org,a,variant]);
  await db.query('select public.reserve_stock($1,$2,$3,$4,null,1)',[order,org,a,variant]);
  await db.query("select public.stock_payment($1,$2,'payment',1000,'cash','Synthetic sale')",[randomUUID(),order]);
  const totals=async(loc:string|null=null)=>Object.fromEntries(Object.entries((await db.query<Record<string,number|null>>('select * from public.academy_overview($1,$2)',[org,loc])).rows[0]).map(([key,value])=>[key,value===null?null:Number(value)]));
  const all=await totals();assert.equal(all.active_students,2);assert.equal(all.overdue_students,2);assert.equal(all.overdue_amount,8800);assert.equal(all.attendances_today,1);assert.equal(all.classes_today,1);assert.equal(all.classes_total,2);
  assert.equal(all.month_received,12000);assert.equal(all.month_refunded,500);
  const report=(await db.query<Record<string,number>>("select * from public.report_summary($1,date_trunc('month',now() at time zone 'Europe/Madrid')::date,(now() at time zone 'Europe/Madrid')::date)",[org])).rows[0];
  assert.equal(all.month_received,Number(report.paid)+Number(report.stock_paid));assert.equal(all.month_refunded,Number(report.refunded)+Number(report.stock_refunded));
  assert.equal((await totals(a)).active_students,1);assert.equal((await totals(b)).overdue_students,0);assert.equal((await totals(b)).month_received,7000);
  const late=(await db.query<{student_id:string;outstanding:number}>('select * from public.fee_balances($1,50,0,null,true)',[org])).rows;
  assert.equal(late.length,3);assert.equal(new Set(late.map(x=>x.student_id)).size,all.overdue_students);assert.equal(late.reduce((sum,x)=>sum+Number(x.outstanding),0),all.overdue_amount);
  assert.equal((await db.query('select * from public.fee_balances($1)',[org])).rows.length,6,'existing calls still include paid, today and future fees');
  await asUser(db,manager);assert.equal((await totals()).month_received,5000);assert.equal((await totals(b)).active_students,0);assert.equal((await totals(b)).month_received,null);
  assert.equal((await db.query('select * from public.fee_balances($1,50,0,$2,true)',[org,b])).rows.length,0);
  await asUser(db,teacher);assert.equal((await totals()).active_students,1);assert.equal((await totals()).month_received,null);assert.equal((await totals()).overdue_amount,null);assert.equal((await totals()).overdue_students,null);
  await asUser(db,outsider);assert.equal((await totals()).active_students,0);assert.equal((await totals()).month_received,null);
  await db.exec('reset role; set role anon');await assert.rejects(db.query('select * from public.academy_overview($1)',[org]),/permission denied/);
 }finally{await db.close();}
});

test('overdue pagination filters before the limit and uses each location day without truncating totals',async()=>{
 const db=await database();try{
  const user=await identity(db,'overview-pages@example.test');await asUser(db,user);const org=await createOrg(db,'Synthetic overdue pages'),loc=await location(db,org,'Synthetic location','Pacific/Honolulu'),student=randomUUID();
  await db.query("select public.save_student($1,$2,$3,'Synthetic pupil','BJJ','White',true)",[org,loc,student]);
  await db.query("select public.save_billing_entity($1,$2,$3,'Synthetic recipient','ES')",[org,loc,randomUUID()]);
  for(let i=0;i<55;i++)await db.query("select public.create_due($1,$2,$3,$4,'Synthetic late fee',100,(now() at time zone 'Pacific/Honolulu')::date-1)",[org,loc,randomUUID(),student]);
  for(let i=0;i<55;i++)await db.query("select public.create_due($1,$2,$3,$4,'Synthetic upcoming fee',100,(now() at time zone 'Pacific/Honolulu')::date+1)",[org,loc,randomUUID(),student]);
  const all=(await db.query<{overdue_students:number;overdue_amount:number}>('select * from public.academy_overview($1)',[org])).rows[0];assert.equal(Number(all.overdue_students),1);assert.equal(Number(all.overdue_amount),5500);
  assert.equal((await db.query('select * from public.fee_balances($1,50,0,$2,true)',[org,loc])).rows.length,50);assert.equal((await db.query('select * from public.fee_balances($1,50,50,$2,true)',[org,loc])).rows.length,5);
 }finally{await db.close();}
});
