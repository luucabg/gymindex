import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {database,identity,asUser,createOrg,location} from './harness.ts';
test('PostgreSQL: last unit, idempotent reservation, cancellation, payment, partial return and transfer conservation',async()=>{
 const db=await database();try{
 const user=await identity(db,'stock@example.test'),other=await identity(db,'stock+other@example.test');await asUser(db,user);
 const org=await createOrg(db,'Inventario ficticio'),a=await location(db,org,'Sede A'),b=await location(db,org,'Sede B'),variant=randomUUID(),order=randomUUID();
 await db.query("select public.create_variant($1,$2,'Kimono ficticio','Azul A2','SYN-A2',5000)",[org,variant]);
 await db.query("select public.adjust_stock($1,$2,$3,$4,1,'Carga sintética')",[randomUUID(),org,a,variant]);
 for(let i=0;i<2;i++)await db.query('select public.reserve_stock($1,$2,$3,$4,null,1)',[order,org,a,variant]);
 await assert.rejects(db.query('select public.reserve_stock($1,$2,$3,$4,null,1)',[randomUUID(),org,a,variant]),/insufficient_stock/);
 await assert.rejects(db.query("select public.fulfill_stock($1,'delivered')",[order]),/payment_required/);
 await db.query("select public.fulfill_stock($1,'cancelled')",[order]);
 const sale=randomUUID();await db.query('select public.reserve_stock($1,$2,$3,$4,null,1)',[sale,org,a,variant]);
 const pay=randomUUID();for(let i=0;i<2;i++)await db.query("select public.stock_payment($1,$2,'payment',5000,'cash','Pago sintético')",[pay,sale]);
 for(let i=0;i<2;i++)await db.query("select public.fulfill_stock($1,'delivered')",[sale]);
 assert.equal((await db.query<{on_hand:number}>('select on_hand from public.stock_levels where location_id=$1',[a])).rows[0].on_hand,0);
 const ret=randomUUID();for(let i=0;i<2;i++)await db.query("select public.return_stock($1,$2,1,'Devolución de material')",[ret,sale]);
 await assert.rejects(db.query("select public.return_stock($1,$2,1,'Duplicada')",[randomUUID(),sale]),/invalid_return/);
 await db.query("select public.stock_payment($1,$2,'refund',2000,'cash','Devolución parcial')",[randomUUID(),sale]);
 assert.equal(Number((await db.query<{paid:number}>('select paid from public.stock_order_balances($1) where id=$2',[org,sale])).rows[0].paid),3000);
 await assert.rejects(db.query("select public.stock_payment($1,$2,'refund',3001,'cash','Exceso')",[randomUUID(),sale]),/over_refund/);
 const transfer=randomUUID();for(let i=0;i<2;i++)await db.query('select public.transfer_stock($1,$2,$3,$4,$5,1)',[transfer,org,a,b,variant]);
 assert.equal(Number((await db.query<{total:number}>('select sum(on_hand) total from public.stock_levels')).rows[0].total),1);
 await asUser(db,other);assert.equal((await db.query('select * from public.stock_levels')).rows.length,0);
 await assert.rejects(db.query('select public.transfer_stock($1,$2,$3,$4,$5,1)',[randomUUID(),org,b,a,variant]),/access_denied/);
 }finally{await db.close();}
});
