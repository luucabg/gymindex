import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {database,identity,asUser,createOrg,location} from './harness.ts';

type Db=Awaited<ReturnType<typeof database>>;
async function setup(db:Db){
 const owner=await identity(db,'management-owner@example.test');await asUser(db,owner);
 const org=await createOrg(db,'Academia ficticia de gestión'),loc=await location(db,org,'Sede Norte');
 await db.exec('reset role');await db.query("update public.organizations set disciplines=array['BJJ','Judo'] where id=$1",[org]);await asUser(db,owner);
 return {owner,org,loc};
}
async function add(db:Db,org:string,loc:string,name:string,grade='White',degrees=0){
 const id=randomUUID();await db.query("select public.save_student_details($1,$2,$3,$4,'BJJ',$5,true,'2000-01-01','',null,$6)",[org,loc,id,name,grade,degrees]);return id;
}

test('student directory sorts the complete filtered set, paginates consistently and respects scoped roles',async()=>{
 const db=await database();try{
  const {owner,org,loc}=await setup(db),second=await location(db,org,'Sede Sur','Europe/Dublin');
  for(let i=0;i<29;i++)await add(db,org,loc,`Alumno ${String(i).padStart(2,'0')}`);
  const white=await add(db,org,loc,'Nivel Blanco','White',4),blue=await add(db,org,loc,'Nivel Azul','Blue',0),striped=await add(db,org,loc,'Nivel Azul con grados','Blue',2);
  const otherLocationStudent=await add(db,org,second,'Alumno de otra sede');
  type Directory={total:number;students:{id:string;name:string;active:boolean}[]};
  const list=async(sort='name',desc=false,page=0,q='',scope:string|null=null)=>(await db.query<{v:Directory}>('select public.student_directory($1,$2,$3,\'\',\'\',$4,$5,$6) v',[org,scope,q,sort,desc,page])).rows[0].v;
  const first=await list(),last=await list('name',false,1);assert.equal(first.total,33);assert.equal(first.students.length,25);assert.equal(last.students.length,8);
  assert.equal(new Set([...first.students,...last.students].map(s=>s.id)).size,33);
  assert.equal((await list('name',true)).students[0].name,'Nivel Blanco');
  assert.deepEqual((await list('sports',false,0,'Nivel')).students.map(s=>s.id),[white,blue,striped]);
  assert.deepEqual((await list('sports',true,0,'Nivel')).students.map(s=>s.id),[striped,blue,white]);
  assert.equal((await list('location',true)).students[0].name,'Alumno de otra sede');
  await db.query("select public.save_student_details($1,$2,$3,'Nivel Blanco','BJJ','White',false,'2000-01-01','')",[org,loc,white]);
  assert.equal((await list('status',true)).students[0].id,white);
  const active=(await db.query<{v:Directory}>("select public.student_directory($1,null,'','active','BJJ') v",[org])).rows[0].v;assert.equal(active.total,32);
  const empty=(await db.query<{v:Directory}>("select public.student_directory($1,null,'no existe') v",[org])).rows[0].v;assert.deepEqual(empty,{total:0,students:[]});
  await db.exec('reset role');const coach=await identity(db,'management-coach@example.test'),outsider=await identity(db,'management-outsider@example.test');
  await db.query("insert into public.organization_memberships(organization_id,user_id,role) values($1,$2,'instructor')",[org,coach.id]);
  await db.query('insert into public.staff_location_scopes(organization_id,user_id,location_id) values($1,$2,$3)',[org,coach.id,loc]);
  await asUser(db,coach);assert.equal((await list()).total,32);assert.equal((await list('name',false,0,'',second)).total,0);
  await assert.rejects(db.query("select public.delete_student($1,'Nivel Blanco')",[white]),/access_denied/);
  await assert.rejects(db.query("select public.save_location_details($1,$2,'Sede Norte','Europe/Madrid','Otro nombre')",[org,loc]),/access_denied/);
  await asUser(db,outsider);assert.equal((await list()).total,0);
  await assert.rejects(db.query('select public.remove_student_discipline($1,$2,1)',[white,randomUUID()]),/access_denied/);
  await asUser(db,owner);assert.equal((await list()).total,33);
  const removable=await add(db,org,loc,'Alumno del responsable ficticio');
  await db.exec('reset role');const manager=await identity(db,'management-manager@example.test');
  await db.query("insert into public.organization_memberships(organization_id,user_id,role) values($1,$2,'manager')",[org,manager.id]);
  await db.query('insert into public.staff_location_scopes(organization_id,user_id,location_id) values($1,$2,$3)',[org,manager.id,loc]);
  await asUser(db,manager);await assert.rejects(db.query("select public.delete_student($1,'Alumno de otra sede')",[otherLocationStudent]),/access_denied/);
  await db.query("select public.delete_student($1,'Alumno del responsable ficticio')",[removable]);assert.equal((await list()).total,32);
  await db.exec('reset role;set role anon');await assert.rejects(db.query('select public.student_directory($1)',[org]),/permission denied/);
 }finally{await db.close();}
});

test('location contact is optional, validated and changes neither membership nor location limits',async()=>{
 const db=await database();try{
  const {owner,org,loc}=await setup(db),before=(await db.query('select * from public.organization_memberships')).rows;
  await db.query("select public.save_location_details($1,$2,'Sede Norte','Europe/Madrid','  Entrenadora ficticia  ')",[org,loc]);
  assert.equal((await db.query<{responsible_name:string}>('select responsible_name from public.locations where id=$1',[loc])).rows[0].responsible_name,'Entrenadora ficticia');
  assert.deepEqual((await db.query('select * from public.organization_memberships')).rows,before);
  await assert.rejects(db.query("select public.save_location_details($1,$2,'Sede Norte','Europe/Madrid',$3)",[org,loc,'x'.repeat(121)]),/invalid_location_contact/);
  await db.query("select public.save_location_details($1,$2,'Sede Norte','Europe/Madrid','')",[org,loc]);
  assert.equal((await db.query<{responsible_name:string}>('select responsible_name from public.locations where id=$1',[loc])).rows[0].responsible_name,'');
  await db.exec('reset role');await db.query('update public.saas_accounts set seat_limit=1 where organization_id=$1',[org]);
  await asUser(db,owner);
  await assert.rejects(db.query("select public.save_location_details($1,$2,'Sede Extra','Europe/Madrid','Contacto')",[org,randomUUID()]),/location_limit/);
 }finally{await db.close();}
});

test('removing current disciplines is reversible, revision-safe and keeps rank history',async()=>{
 const db=await database();try{
  const {org,loc}=await setup(db),student=await add(db,org,loc,'Deportista ficticio','Blue',3);
  const sport=(await db.query<{id:string;revision:number}>('select id,revision from public.student_disciplines where student_id=$1',[student])).rows[0];
  const before=(await db.query('select * from public.student_grade_history')).rows;
  assert.equal(before.length,1,'initial degrees are a single baseline, not a promotion');
  await assert.rejects(db.query('select public.remove_student_discipline($1,$2,99)',[student,sport.id]),/stale_student_discipline/);
  await db.query('select public.remove_student_discipline($1,$2,$3)',[student,sport.id,sport.revision]);
  await db.query('select public.remove_student_discipline($1,$2,$3)',[student,sport.id,sport.revision]);
  assert.deepEqual((await db.query('select * from public.student_grade_history')).rows,before);
  assert.equal((await db.query('select * from public.student_disciplines where student_id=$1 and active',[student])).rows.length,0);
  await db.query("select public.save_student_discipline($1,'Judo','Yellow',0,null,true,0)",[student]);
  assert.equal((await db.query<{discipline:string}>('select discipline from public.students where id=$1',[student])).rows[0].discipline,'Judo');
  const revision=(await db.query<{revision:number}>('select revision from public.student_disciplines where id=$1',[sport.id])).rows[0].revision;
  await db.query("select public.save_student_discipline($1,'BJJ','Blue',3,null,true,$2)",[student,revision]);
  assert.equal((await db.query('select * from public.student_grade_history')).rows.length,before.length+1,'only the added Judo baseline is new');
 }finally{await db.close();}
});

test('confirmed student deletion removes academy records and expires photos but preserves the independent personal archive',async()=>{
 const db=await database();try{
  const {owner,org,loc}=await setup(db),student=await add(db,org,loc,'Alumno borrable ficticio','Blue',2),session=randomUUID(),photo=randomUUID();
  await db.query("select public.save_session($1,$2,$3,'Clase ficticia','BJJ','2026-10-01T12:00',60,'completed')",[org,loc,session]);await db.query('select public.record_attendance($1,$2,true)',[session,student]);
  await db.exec('reset role');const pupil=await identity(db,'management-pupil@example.test');await asUser(db,owner);
  const invitation=(await db.query<{id:string}>("select public.invite_student_account($1,'management-pupil@example.test','es') id",[student])).rows[0].id;
  await db.exec('reset role');const token=(await db.query<{token:string}>("select payload->>'token' token from public.email_outbox where dedupe_key=$1",[invitation])).rows[0].token;
  await asUser(db,pupil);await db.query("select public.accept_student_account($1,'2026-10-19.2')",[token]);
  await db.exec('reset role');
  await db.query("insert into public.stored_objects(id,organization_id,location_id,student_id,uploaded_by,purpose,staging_key,expected_bytes,expires_at) values($1,$2,$3,$4,$5,'student_photo',$6,100,now()+interval '1 day')",[photo,org,loc,student,owner.id,`staging/${org}/${photo}`]);
  const archive=(await db.query('select * from public.student_sports_records where student_id=$1',[student])).rows;assert.ok(archive.length>0);
  await asUser(db,owner);await assert.rejects(db.query("select public.delete_student($1,'Nombre incorrecto')",[student]),/student_confirmation_required/);
  assert.equal((await db.query('select * from public.students where id=$1',[student])).rows.length,1);
  await db.query("select public.delete_student($1,'Alumno borrable ficticio')",[student]);
  for(const table of ['students','student_disciplines','student_profiles','attendance_records','student_account_links']){
   await db.exec('reset role');assert.equal((await db.query(`select * from public.${table} where ${table==='students'?'id':'student_id'}=$1`,[student])).rows.length,0,table);
  }
  const retained=(await db.query<{frozen:boolean}>('select frozen_at is not null frozen from public.student_sports_archives where student_id=$1',[student])).rows[0];assert.equal(retained.frozen,true);
  assert.deepEqual((await db.query('select * from public.student_sports_records where student_id=$1',[student])).rows,archive);
  const object=(await db.query<{expired:boolean;student_id:string|null}>('select expires_at<=now() expired,student_id from public.stored_objects where id=$1',[photo])).rows[0];assert.deepEqual(object,{expired:true,student_id:null});
  await asUser(db,pupil);assert.ok(Number((await db.query<{v:{total:number}}>('select public.student_sports_history() v')).rows[0].v.total)>0);
 }finally{await db.close();}
});

test('student deletion refuses financial history and signed permissions without mutating those records',async()=>{
 const db=await database();try{
  const {owner,org,loc}=await setup(db),student=await add(db,org,loc,'Alumno con saldo ficticio'),entity=randomUUID(),due=randomUUID();
  await db.query("select public.save_billing_entity($1,$2,$3,'Entidad ficticia','ES')",[org,loc,entity]);
  await db.exec('reset role');await db.query("insert into public.dues(id,organization_id,location_id,student_id,billing_entity_id,concept,amount,due_on) values($1,$2,$3,$4,$5,'Saldo ficticio',7500,current_date)",[due,org,loc,student,entity]);
  const money=(await db.query('select * from public.dues where id=$1',[due])).rows;await asUser(db,owner);
  await assert.rejects(db.query("select public.delete_student($1,'Alumno con saldo ficticio')",[student]),/student_financial_history/);assert.deepEqual((await db.query('select * from public.dues where id=$1',[due])).rows,money);
  const signed=await add(db,org,loc,'Alumno con permiso ficticio'),policy=randomUUID();
  await db.query("select public.publish_biometric_policy($1,$2,'es','Responsable ficticio','Dirección ficticia 10','privacy@example.test',$3,12,true)",[policy,loc,'Condiciones ficticias para esta prueba de base de datos. Reconocimiento opcional, alternativa manual, retirada, conservación y contacto. No es un documento legal aprobado.']);
  await db.query("select public.sign_biometric_consent($1,$2,$3,'Alumno con permiso ficticio','adult','123A','Testigo ficticio',$4,true,true)",[randomUUID(),signed,policy,'data:image/png;base64,'+'A'.repeat(100)]);
  const before=(await db.query('select * from public.biometric_consents where student_id=$1',[signed])).rows;
  await assert.rejects(db.query("select public.delete_student($1,'Alumno con permiso ficticio')",[signed]),/student_consent_history/);
  assert.deepEqual((await db.query('select * from public.biometric_consents where student_id=$1',[signed])).rows,before);
 }finally{await db.close();}
});
