import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {database,identity,asUser,createOrg,location} from './harness.ts';
test('PostgreSQL: optional SKU and atomic initial stock preserve permissions and retry integrity',async()=>{
 const db=await database('202610190075');try{
 const user=await identity(db,'product-entry@example.test'),other=await identity(db,'product-other@example.test');await asUser(db,user);
 const org=await createOrg(db,'Material ficticio'),loc=await location(db,org,'Norte'),old=randomUUID();
 await db.query("select public.create_variant($1,$2,'Kimono','A2','OLD',5000)",[org,old]);
 await db.exec('reset role');await db.exec(await readFile('supabase/migrations/202610190076_inventory_product_entry.sql','utf8'));await asUser(db,user);
 assert.equal((await db.query<{sku:string}>('select sku from public.product_variants where id=$1',[old])).rows[0].sku,'OLD');
 const id=randomUUID(),args=[org,id,'Cinturón','Standard','',1500,loc,3];
 for(let i=0;i<2;i++)await db.query('select public.create_stock_product($1,$2,$3,$4,$5,$6,$7,$8)',args);
 assert.deepEqual((await db.query('select on_hand,reserved from public.stock_levels where variant_id=$1',[id])).rows[0],{on_hand:3,reserved:0});
 assert.equal((await db.query<{sku:string|null}>('select sku from public.product_variants where id=$1',[id])).rows[0].sku,null);
 assert.equal((await db.query('select * from public.stock_movements where variant_id=$1',[id])).rows.length,1);
 await assert.rejects(db.query('select public.create_stock_product($1,$2,$3,$4,$5,$6,$7,$8)',[...args.slice(0,7),4]),/idempotency_conflict/);
 await assert.rejects(db.query('select public.create_stock_product($1,$2,$3,$4,$5,$6,$7,$8)',[...args.slice(0,7),0]),/idempotency_conflict/);
 await db.query("select public.create_stock_product($1,$2,'Otro producto','Standard',null,500,null,0)",[org,randomUUID()]);
 await assert.rejects(db.query("select public.create_stock_product($1,$2,'Duplicado','A1','OLD',500,$3,2)",[org,randomUUID(),loc]),/unique/);
 const bad=randomUUID();await assert.rejects(db.query("select public.create_stock_product($1,$2,'Sin sede','Standard','',500,$3,2)",[org,bad,randomUUID()]));
 assert.equal((await db.query('select * from public.product_variants where id=$1',[bad])).rows.length,0);
 await asUser(db,other);assert.equal((await db.query('select * from public.product_variants')).rows.length,0);
 await assert.rejects(db.query("select public.create_stock_product($1,$2,'Ajeno','Standard','',500,$3,2)",[org,randomUUID(),loc]),/access_denied/);
 await db.exec('reset role;set role anon');await assert.rejects(db.query("select public.create_stock_product($1,$2,'Anonimo','Standard','',500,$3,0)",[org,randomUUID(),loc]),/permission denied/);
 }finally{await db.close();}
});
