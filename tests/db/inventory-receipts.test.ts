import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {database,identity,asUser,createOrg,location} from './harness.ts';
test('external card receipt records an existing transaction, prevents duplicates and keeps refunds and stock separate',async()=>{
 const db=await database();try{
 const owner=await identity(db,'receipt@example.test'),other=await identity(db,'receipt-other@example.test');await asUser(db,owner);
 const org=await createOrg(db,'Venta ficticia'),loc=await location(db,org,'Norte'),variant=randomUUID(),order=randomUUID();
 await db.query("select public.create_stock_product($1,$2,'Kimono','Standard','',5000,$3,1)",[org,variant,loc]);await db.query('select public.reserve_stock($1,$2,$3,$4,null,1)',[order,org,loc,variant]);
 const pay=randomUUID(),args=[pay,order,'payment',2000,'external_card','Justificante ficticio','SYN-RECEIPT-1'];
 await assert.rejects(db.query('select public.stock_payment($1,$2,$3,$4,$5,$6)',args.slice(0,6)),/external_reference_required/);
 for(let i=0;i<2;i++)await db.query('select public.stock_payment($1,$2,$3,$4,$5,$6,$7)',args);
 await assert.rejects(db.query('select public.stock_payment($1,$2,$3,$4,$5,$6,$7)',[randomUUID(),...args.slice(1)]),/external_receipt_already_recorded/);
 await assert.rejects(db.query('select public.stock_payment($1,$2,$3,$4,$5,$6,$7)',[...args.slice(0,6),'OTHER']),/idempotency_conflict/);
 await assert.rejects(db.query("select public.fulfill_stock($1,'delivered')",[order]),/payment_required/);
 await db.query("select public.stock_payment($1,$2,'payment',3000,'cash','Resto ficticio')",[randomUUID(),order]);await db.query("select public.fulfill_stock($1,'delivered')",[order]);
 await db.query("select public.return_stock($1,$2,1,'Devolución ficticia')",[randomUUID(),order]);
 const before=(await db.query<{paid:number}>('select paid from public.stock_order_balances($1) where id=$2',[org,order])).rows[0].paid;assert.equal(Number(before),5000);
 await db.query("select public.stock_payment($1,$2,'refund',2000,'external_card','Reembolso realizado fuera','SYN-REFUND-1')",[randomUUID(),order]);
 assert.equal(Number((await db.query<{paid:number}>('select paid from public.stock_order_balances($1) where id=$2',[org,order])).rows[0].paid),3000);
 assert.equal((await db.query('select * from public.stock_transactions where order_id=$1',[order])).rows.length,3);
 const exported=(await db.query<{v:unknown}>("select public.export_organization_page($1,'stock_transactions',0) v",[org])).rows[0].v;
 assert.match(JSON.stringify(exported),/SYN-RECEIPT-1/);
 await db.exec('reset role');assert.equal((await db.query('select * from public.provider_events')).rows.length,0);assert.equal((await db.query('select * from public.payments')).rows.length,0);
 await asUser(db,other);assert.equal((await db.query('select * from public.stock_transactions')).rows.length,0);await assert.rejects(db.query('select public.stock_payment($1,$2,$3,$4,$5,$6,$7)',[randomUUID(),...args.slice(1)]),/access_denied/);
 }finally{await db.close();}
});
