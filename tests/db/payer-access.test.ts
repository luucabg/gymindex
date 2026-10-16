import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID,createHash} from 'node:crypto';
import {database,identity,asUser,createOrg,location} from './harness.ts';
const hash=(v:string)=>createHash('sha256').update(v).digest('hex');
test('Payer capabilities: scope, revocation, code attempt limits, notice receipts and no administrative access',async()=>{
 const db=await database();try{
  const owner=await identity(db,'payer-owner@example.test');await asUser(db,owner);const org=await createOrg(db,'Academia sintética QR'),loc=await location(db,org,'Cork','Europe/Dublin');
  const student=randomUUID(),plan=randomUUID(),contract=randomUUID();
  await db.query("select public.save_student($1,$2,$3,'Alumno privado','BJJ','Blanco',true)",[org,loc,student]);
  await db.query("select public.save_billing_entity($1,$2,$3,'Entidad sintética','IE')",[org,loc,randomUUID()]);
  await db.query("select public.create_plan($1,$2,$3,'BJJ mensual',12000)",[org,loc,plan]);
  await db.query("select public.create_student_contract($1,$2,$3,'Pagador privado','payer@example.test',current_date,'Condiciones aceptadas por el pagador','manual')",[contract,plan,student]);
  const first=hash('first-capability'),second=hash('replacement');await db.query('select public.issue_payer_link($1,$2)',[contract,first]);
  await assert.rejects(db.query('select public.payer_offer($1)',[first]),/permission denied/);
  await db.exec('reset role;set role service_role');
  const offer=(await db.query<{offer:Record<string,unknown>}>('select public.payer_offer($1) offer',[first])).rows[0].offer;
  assert.equal(offer.amount,12000);assert.equal(offer.can_pay,false);assert.equal(offer.location,'Cork');assert.equal(JSON.stringify(offer).includes('Alumno privado'),false);assert.equal(JSON.stringify(offer).includes('payer@example'),false);
  const challenge=randomUUID();await db.query("select public.request_payer_code($1,$2,'123456','es')",[first,challenge]);
  for(let i=0;i<5;i++)assert.equal((await db.query<{ok:boolean}>("select public.verify_payer_code($1,$2,'000000') ok",[first,challenge])).rows[0].ok,false);
  assert.equal((await db.query<{ok:boolean}>("select public.verify_payer_code($1,$2,'123456') ok",[first,challenge])).rows[0].ok,false);
  await assert.rejects(db.query('select public.payer_management_context($1,$2)',[first,challenge]),/verification_required/);
  await asUser(db,owner);await db.query('select public.issue_payer_link($1,$2)',[contract,second]);await db.exec('reset role;set role service_role');
  await assert.rejects(db.query('select public.payer_offer($1)',[first]),/invalid_payer_link/);
  const good=randomUUID();await db.query("select public.request_payer_code($1,$2,'654321','pt')",[second,good]);
  assert.equal((await db.query<{ok:boolean}>("select public.verify_payer_code($1,$2,'654321') ok",[second,good])).rows[0].ok,true);
  assert.equal((await db.query<{ok:boolean}>("select public.verify_payer_code($1,$2,'654321') ok",[second,good])).rows[0].ok,false,'code cannot be replayed');
  await assert.rejects(db.query('select public.payer_management_context($1,$2)',[second,challenge]),/verification_required/);
  const notice=randomUUID();for(let i=0;i<2;i++)await db.query("select public.payer_cancellation($1,$2,$3,'end_of_period','')",[second,good,notice]);
  await db.exec('reset role');
  assert.equal((await db.query("select * from public.email_outbox where template='cancellation_receipt'")).rows.length,1);
  assert.equal((await db.query<{renews:boolean}>('select renews from public.student_contracts where id=$1',[contract])).rows[0].renews,false);
  await db.exec('set role anon');await assert.rejects(db.query('select public.payer_offer($1)',[second]),/permission denied/);await assert.rejects(db.query('select * from public.payer_links'),/permission denied/);
 }finally{await db.close();}
});
