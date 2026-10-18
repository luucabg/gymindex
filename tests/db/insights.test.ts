import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {database,identity,asUser,createOrg,location} from './harness.ts';
type Insights={income:{month:string;fee_paid:number;stock_paid:number;refunded:number;net:number}[]|null;movements:{student_name:string;kind:string;amount:number;occurred_at:string}[]|null;belts:{discipline:string;grade:string;students:number}[]};
test('six month income matches reports, movements retain refunds and belt groups count each active discipline, all with RLS',async()=>{
 const db=await database();try{
  const owner=await identity(db,'insights-owner@example.test'),teacher=await identity(db,'insights-teacher@example.test'),manager=await identity(db,'insights-manager@example.test'),outsider=await identity(db,'insights-other@example.test');await asUser(db,owner);
  const org=await createOrg(db,'Synthetic insights'),a=await location(db,org,'Location A'),b=await location(db,org,'Location B');
  await db.exec('reset role');await db.query("update public.organizations set disciplines=array['BJJ','Judo'] where id=$1",[org]);await asUser(db,owner);
  const students=[randomUUID(),randomUUID()];for(const [i,loc] of [a,b].entries()){
   await db.query("select public.save_student($1,$2,$3,$4,'BJJ','White',true)",[org,loc,students[i],`Synthetic pupil ${i}`]);
   await db.query("select public.save_billing_entity($1,$2,$3,'Synthetic recipient','ES')",[org,loc,randomUUID()]);
  }
  await db.query("select public.save_student_discipline($1,'Judo','Yellow',0,null,true,0)",[students[0]]);
  const pay=async(student:string,loc:string,amount:number,offset:number)=>{const due=randomUUID(),id=randomUUID();await db.query("select public.create_due($1,$2,$3,$4,'Synthetic fee',$5,now()::date)",[org,loc,due,student,amount]);await db.query("select public.record_payment($1,$2,$3,'cash',now()-make_interval(days=>$4),'Synthetic')",[due,id,amount,offset]);return id;};
  for(let i=0;i<12;i++)await pay(students[0],a,100,0);
  const old=await pay(students[0],a,5000,40);await pay(students[1],b,9900,0);
  await db.query("select public.refund_manual_payment($1,$2,2000,'Synthetic refund')",[old,randomUUID()]);
  const data=async(loc:string|null=null)=>(await db.query<{x:Insights}>('select public.academy_insights($1,$2) x',[org,loc])).rows[0].x;
  const all=await data();assert.equal(all.income!.length,6);assert.equal(all.movements!.length,10);assert.equal(all.movements![0].kind,'fee_refund');assert.equal(all.movements![0].amount,-2000);assert.equal(all.belts.reduce((n,r)=>n+r.students,0),3);
  for(const month of all.income!){const to=(await db.query<{d:string}>('select least(($1::date+interval \'1 month\'-interval \'1 day\')::date,(now() at time zone \'Europe/Madrid\')::date)::text d',[month.month])).rows[0].d;const report=(await db.query<{paid:number;stock_paid:number;refunded:number;stock_refunded:number}>('select * from public.report_summary($1,$2,$3)',[org,month.month,to])).rows[0];assert.equal(month.net,Number(report.paid)+Number(report.stock_paid)-Number(report.refunded)-Number(report.stock_refunded));}
  const scoped=await data(a);assert.equal(scoped.income!.at(-1)!.net,-800);assert.ok(scoped.movements!.every(m=>m.student_name==='Synthetic pupil 0'));
  await db.exec('reset role');for(const [user,role] of [[teacher,'instructor'],[manager,'manager']] as const){await db.query('insert into public.organization_memberships(organization_id,user_id,role) values($1,$2,$3)',[org,user.id,role]);await db.query('insert into public.staff_location_scopes values($1,$2,$3)',[org,user.id,a]);}
  await asUser(db,teacher);const hidden=await data();assert.equal(hidden.income,null);assert.equal(hidden.movements,null);assert.equal(hidden.belts.reduce((n,r)=>n+r.students,0),2);
  await asUser(db,manager);assert.deepEqual((await data()).income,scoped.income);assert.deepEqual((await data(b)).belts,[]);assert.equal((await data(b)).income,null);
  await asUser(db,owner);for(let i=0;i<12;i++)await db.query("select public.save_student($1,$2,$3,$4,'BJJ',$5,true)",[org,a,randomUUID(),`Synthetic belt pupil ${i}`,`Custom level ${i}`]);
  const grouped=(await data()).belts.filter(row=>row.discipline==='BJJ');assert.equal(grouped.length,8,'seven labels plus a complete other group');assert.equal(grouped.reduce((n,r)=>n+r.students,0),14);
  await asUser(db,outsider);assert.deepEqual(await data(),{income:null,movements:null,belts:[]});
  await db.exec('reset role;set role anon');await assert.rejects(db.query('select public.academy_insights($1)',[org]),/permission denied/);
 }finally{await db.close();}
});
