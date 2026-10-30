import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {readFile,readdir} from 'node:fs/promises';
import {database,identity,asUser,createOrg,location} from './harness.ts';

test('V3 upgrade preserves existing accounting and supports previous RPC arguments',async()=>{
 const db=await database('202610160026');try{
  // Report date boundaries follow the organization, independently of server timezone.
  await db.exec("set timezone='UTC'");
  const owner=await identity(db,'upgrade@example.test');await asUser(db,owner);
  const org=await createOrg(db,'Equipo sintético'),loc=await location(db,org,'Sede sintética');
  const student=randomUUID(),due=randomUUID(),payment=randomUUID();
  await db.query("select public.save_student($1,$2,$3,'Alumno sintético','BJJ','Blanco',true)",[org,loc,student]);
  await db.query("select public.save_billing_entity($1,$2,$3,'Titular sintético','ES')",[org,loc,randomUUID()]);
  await db.query("select public.create_due($1,$2,$3,$4,'Cuota sintética',4900,(now() at time zone 'Europe/Madrid')::date)",[org,loc,due,student]);
  await db.query("select public.record_payment($1,$2,4900,'cash',now(),'Pago sintético')",[due,payment]);
  await db.query("select public.refund_manual_payment($1,$2,900,'Devolución sintética')",[payment,randomUUID()]);
  const snapshot=async()=>Object.fromEntries(await Promise.all(['organizations','locations','students','dues','payments','refunds'].map(async table=>[table,(await db.query(`select * from public.${table} order by id`)).rows])));
  const before=await snapshot();await db.exec('reset role');
  for(const file of (await readdir('supabase/migrations')).filter(f=>f.endsWith('.sql')&&f.split('_')[0]>'202610160026').sort())await db.exec(await readFile(`supabase/migrations/${file}`,'utf8'));
  await asUser(db,owner);const after=await snapshot();
  for(const row of after.organizations as Record<string,unknown>[])delete row.logo_id;
  for(const row of after.locations as Record<string,unknown>[]){assert.equal(row.responsible_name,'');delete row.responsible_name;}
  for(const row of after.students as Record<string,unknown>[]){assert.equal(row.photo_id,null);delete row.photo_id;}
  for(const row of after.dues as Record<string,unknown>[]){assert.equal(row.enrolment_fee,0);delete row.enrolment_fee;}
  assert.deepEqual(after,before);
  assert.equal(Number((await db.query<{outstanding:number}>('select * from public.fee_balances($1,50,0)',[org])).rows[0].outstanding),900);
  assert.equal((await db.query('select * from public.payment_history($1,50,0)',[org])).rows.length,1);
  assert.equal((await db.query("select * from public.export_payments($1,(now() at time zone 'Europe/Madrid')::date,(now() at time zone 'Europe/Madrid')::date)",[org])).rows.length,1);
  assert.equal(Number((await db.query<{paid:number}>("select * from public.report_summary($1,(now() at time zone 'Europe/Madrid')::date,(now() at time zone 'Europe/Madrid')::date)",[org])).rows[0].paid),4900);
  assert.equal((await db.query('select * from public.fee_balances($1,50,0,$2)',[org,randomUUID()])).rows.length,0);
 }finally{await db.close();}
});
