import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {database,identity,asUser,createOrg,location} from './harness.ts';

const row=(id:string,name='Alex Ejemplo')=>({line:2,external_id:id,name,discipline:'bjj',grade:'',active:'true'});
test('student import previews, imports valid rows, retries safely and never changes money or prior edits',async()=>{
 const db=await database();try{
  const actor=await identity(db,'import@example.test');await asUser(db,actor);const org=await createOrg(db,'Importación sintética'),loc=await location(db,org,'Uno');
  const run=async(rows:unknown[],confirm=false,reviewed=false)=>(await db.query<{result:{ready:number;invalid:number;existing:number;created:number;warnings:number;items:{status:string}[];blocked_reason:string|null}}>('select public.import_students($1,$2,$3,$4::jsonb,$5,$6) result',[org,loc,'Lista inicial',JSON.stringify(rows),confirm,reviewed])).rows[0].result;
  const input=[row('001'),row('002'),{...row('003','Error corregible'),discipline:'Unknown'}];
  const preview=await run(input);assert.equal(preview.ready,2);assert.equal(preview.invalid,1);assert.equal(preview.warnings,2);
  assert.equal((await db.query('select * from public.students')).rows.length,0);
  assert.equal((await run(input,true)).blocked_reason,'review_names');
  assert.equal((await run(input,true,true)).created,2);
  assert.equal((await run(input,true,true)).created,0);
  assert.equal((await run(input,true,true)).existing,2);
  const id=(await db.query<{id:string}>('select id from public.students order by id limit 1')).rows[0].id;
  await db.query("select public.save_student($1,$2,$3,'Nombre editado','BJJ','Azul',true)",[org,loc,id]);
  assert.equal((await run([row('001'),row('002'),row('003','Error corregible')],true,true)).created,1);
  assert.equal((await db.query("select * from public.students where name='Nombre editado'")).rows.length,1);
  assert.equal((await run([{...row('001'),grade:'Negro'}],true,true)).items[0].status,'conflict');
  assert.equal((await run([row('004'),row('004')],true,true)).invalid,2);
  await db.exec('reset role');
  for(const table of ['student_contracts','dues','payments','email_outbox'])assert.equal((await db.query(`select * from public.${table}`)).rows.length,0);
  assert.equal((await db.query("select * from public.audit_events where action='students.imported'")).rows.length,2);
  await asUser(db,actor);
  const fullBatch=Array.from({length:250},(_,i)=>row('bulk-'+i,'Alumno volumen '+i));
  assert.equal((await run(fullBatch,true)).created,250);
  assert.equal((await run(fullBatch,true)).existing,250);
  assert.equal((await run(fullBatch,true)).created,0);
  await assert.rejects(run([...fullBatch,row('too-many')],true),/invalid_import/);
 }finally{await db.close();}
});

test('student import checks tenant/location/role, subscription, capacity and malformed direct RPC input',async()=>{
 const db=await database();try{
  const owner=await identity(db,'owner-import@example.test'),manager=await identity(db,'manager-import@example.test'),teacher=await identity(db,'teacher-import@example.test'),outsider=await identity(db,'other-import@example.test');
  await asUser(db,owner);const org=await createOrg(db,'Scope sintético'),loc=await location(db,org,'Uno'),other=await location(db,org,'Dos');
  const run=(l=loc,rows:unknown=[row('001')],confirm=true)=>db.query('select public.import_students($1,$2,$3,$4::jsonb,$5,true)',[org,l,'Lista',JSON.stringify(rows),confirm]);
  await assert.rejects(run(loc,{}),/invalid_import/);await assert.rejects(run(loc,[{...row('001'),amount:100}]),/invalid_import/);
  await db.exec('reset role');
  for(const [actor,role] of [[manager,'manager'],[teacher,'instructor']] as const){await db.query("insert into public.organization_memberships(organization_id,user_id,role,status) values($1,$2,$3,'active')",[org,actor.id,role]);await db.query('insert into public.staff_location_scopes(organization_id,user_id,location_id) values($1,$2,$3)',[org,actor.id,loc]);}
  await asUser(db,manager);await run();await assert.rejects(run(other),/access_denied/);assert.equal((await db.query('select * from public.student_import_rows')).rows.length,1);
  await asUser(db,teacher);await assert.rejects(run(),/access_denied/);assert.equal((await db.query('select * from public.student_import_rows')).rows.length,0);
  await asUser(db,outsider);await assert.rejects(run(),/access_denied/);assert.equal((await db.query('select * from public.student_import_rows')).rows.length,0);
  await db.exec('reset role');await db.query("insert into public.students(organization_id,location_id,name,discipline) select $1,$2,'Synthetic '||i,'BJJ' from generate_series(1,499) i",[org,loc]);
  await asUser(db,owner);
  const full=await db.query<{result:{blocked_reason:string;created:number}}>('select public.import_students($1,$2,$3,$4::jsonb,true,true) result',[org,loc,'Lista',JSON.stringify([row('002','New')])]);assert.equal(full.rows[0].result.blocked_reason,'student_limit');assert.equal(full.rows[0].result.created,0);
  await db.exec('reset role');await db.query("update public.saas_accounts set status='past_due' where organization_id=$1",[org]);
  await asUser(db,owner);await assert.rejects(run(),/trial_expired/);await run(loc,[row('001')],false);
  await assert.rejects(db.query("insert into public.student_import_rows values($1,$2,'fake','x',$3,'x',$4,now())",[org,loc,randomUUID(),randomUUID()]),/permission denied/);
 }finally{await db.close();}
});
