import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {database,identity,asUser,createOrg,location} from './harness.ts';

test('PostgreSQL: exact fee balances, idempotent payments, bounded refunds and tenant isolation',async()=>{
 const db=await database();try{
 const owner=await identity(db,'finance+owner@example.test'),other=await identity(db,'finance+other@example.test');
 await asUser(db,owner);const org=await createOrg(db,'Academia financiera ficticia'),loc=await location(db,org,'Sede');
 const student=randomUUID(),entity=randomUUID(),due=randomUUID(),payment=randomUUID(),refund=randomUUID();
 await db.query("select public.save_student($1,$2,$3,'Alumno ficticio','BJJ','Blanco',true)",[org,loc,student]);
 await db.query("select public.save_billing_entity($1,$2,$3,'Entidad ficticia','ES')",[org,loc,entity]);
 await db.query("select public.create_due($1,$2,$3,$4,'Mensualidad',4900,current_date)",[org,loc,due,student]);
 for(let i=0;i<2;i++)await db.query("select public.record_payment($1,$2,4900,'cash',now(),'Registro sintético')",[due,payment]);
 assert.equal((await db.query('select * from public.payments')).rows.length,1);
 await assert.rejects(db.query("select public.record_payment($1,$2,4901,'cash',now(),'')",[due,payment]),/idempotency_conflict/);
 await assert.rejects(db.query("select public.record_payment($1,$2,1,'cash',now(),'')",[due,randomUUID()]),/overpayment/);
 for(let i=0;i<2;i++)await db.query("select public.refund_manual_payment($1,$2,900,'Devolución sintética')",[payment,refund]);
 await assert.rejects(db.query("select public.refund_manual_payment($1,$2,4001,'Exceso')",[payment,randomUUID()]),/over_refund/);
 const balance=(await db.query<{outstanding:number}>('select * from public.fee_balances($1)',[org])).rows[0];assert.equal(Number(balance.outstanding),900);
 await db.query("select public.record_payment($1,$2,900,'transfer',now(),'Completar')",[due,randomUUID()]);
 assert.equal(Number((await db.query<{outstanding:number}>('select * from public.fee_balances($1)',[org])).rows[0].outstanding),0);
 await assert.rejects(db.query("select public.void_manual_due($1,'Corrección sintética')",[due]),/refund_required/);
 const correction=randomUUID();await db.query("select public.create_due($1,$2,$3,$4,'Cuota a corregir',1000,current_date)",[org,loc,correction,student]);
 for(let i=0;i<2;i++)await db.query("select public.void_manual_due($1,'Registro incorrecto')",[correction]);
 assert.equal((await db.query('select * from public.fee_balances($1) where id=$2',[org,correction])).rows.length,0);
 const plan=randomUUID();await db.query("select public.create_plan($1,$2,$3,'Plan sintético',4900)",[org,loc,plan]);await db.query('select public.archive_plan($1)',[plan]);
 assert.equal((await db.query<{active:boolean}>('select active from public.membership_plans where id=$1',[plan])).rows[0].active,false);
 await asUser(db,other);assert.equal((await db.query('select * from public.fee_balances($1)',[org])).rows.length,0);
 await assert.rejects(db.query("select public.refund_manual_payment($1,$2,1,'Ajeno')",[payment,randomUUID()]),/access_denied/);
 }finally{await db.close();}
});
