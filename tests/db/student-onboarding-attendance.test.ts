import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {database,identity,asUser,createOrg,location} from './harness.ts';

test('student creation and invitation are atomic, scoped and safe after a lost reply',async()=>{
 const db=await database();
 try{
  const owner=await identity(db,'enrollment-owner@example.test'),outsider=await identity(db,'enrollment-other@example.test');
  await asUser(db,owner);
  const org=await createOrg(db,'Escuela ficticia Norte'),loc=await location(db,org,'Tatami Norte');
  const id=randomUUID();
  const create=async(email:string,birth:string|null='2000-01-01',name='Alumno ficticio')=>(await db.query<{v:{student_id:string;invitation_id:string|null;invitation_sent:boolean}}>("select create_student_with_invitation($1,$2,$3,$4,'BJJ','Blue',$5,'',null,2,$6,'es') v",[org,loc,id,name,birth,email])).rows[0].v;
  for(const birth of [null,'2020-01-01'])await assert.rejects(create('pupil@example.test',birth),/adult_birth_date_required/);
  await assert.rejects(create('invalid-email'),/invalid_email/);
  assert.equal((await db.query('select id from students where id=$1',[id])).rows.length,0);
  const first=await create(' PUPIL@example.test ');
  assert.equal(first.student_id,id);assert.ok(first.invitation_id);assert.equal(first.invitation_sent,false);
  const retry=await create('pupil@example.test','2001-02-03','Nombre cambiado en un reintento');
  assert.equal(retry.invitation_id,first.invitation_id);
  assert.equal((await db.query<{name:string}>('select name from students where id=$1',[id])).rows[0].name,'Alumno ficticio');
  await db.exec('reset role');
  assert.equal((await db.query('select id from email_outbox where recipient=$1',['pupil@example.test'])).rows.length,1);
  assert.equal((await db.query('select id from student_grade_history where discipline_id in(select id from student_disciplines where student_id=$1)',[id])).rows.length,1);
  await db.query("update email_outbox set status='sent' where dedupe_key=$1",[first.invitation_id]);
  await asUser(db,owner);assert.equal((await create('pupil@example.test')).invitation_sent,true);
  await assert.rejects(create('different@example.test'),/student_creation_conflict/);
  await asUser(db,outsider);await assert.rejects(create('pupil@example.test'),/access_denied/);
  await asUser(db,owner);
  const blank=randomUUID();
  await db.query("select create_student_with_invitation($1,$2,$3,'Alumno sin correo','BJJ','White')",[org,loc,blank]);
  await db.exec('reset role');
  assert.equal((await db.query('select id from student_account_invitations where student_id=$1',[blank])).rows.length,0);
  const teacher=await identity(db,'enrollment-teacher@example.test');
  await db.query("insert into organization_memberships(organization_id,user_id,role) values($1,$2,'instructor')",[org,teacher.id]);
  await db.query('insert into staff_location_scopes values($1,$2,$3)',[org,teacher.id,loc]);
  await asUser(db,teacher);await assert.rejects(create('pupil@example.test'),/access_denied/);
  await db.exec('reset role');
  await db.exec('set role anon');
  await assert.rejects(db.query('select create_student_with_invitation($1,$2,$3,$4,$5,$6)',[org,loc,randomUUID(),'Intruso','BJJ','White']),/permission denied/);
 }finally{await db.close();}
});

test('personal attendance shows only verified links across two academies with correct totals and pagination',async()=>{
 const db=await database();
 try{
  const owner=await identity(db,'attendance-owner@example.test'),other=await identity(db,'attendance-other@example.test'),pupil=await identity(db,'attendance-pupil@example.test'),stranger=await identity(db,'attendance-stranger@example.test'),unverified=await identity(db,'attendance-unverified@example.test',false);
  await asUser(db,owner);const org=await createOrg(db,'Escuela ficticia Norte'),loc=await location(db,org,'Tatami Madrid');
  await asUser(db,other);const org2=await createOrg(db,'Escuela ficticia Sur'),loc2=await location(db,org2,'Tatami Dublín','Europe/Dublin');
  const pupils=[randomUUID(),randomUUID()],invitations:string[]=[];
  for(const [index,actor,school,site] of [[0,owner,org,loc],[1,other,org2,loc2]] as const){
   await asUser(db,actor);
   const saved=(await db.query<{v:{invitation_id:string}}>("select create_student_with_invitation($1,$2,$3,'Alumno ficticio','BJJ','Blue','2000-01-01','PRIVATE-ID',null,2,'attendance-pupil@example.test') v",[school,site,pupils[index]])).rows[0].v;
   await db.exec('reset role');invitations.push((await db.query<{token:string}>("select payload->>'token' token from email_outbox where dedupe_key=$1",[saved.invitation_id])).rows[0].token);
   for(let n=0;n<(index===0?34:2);n++){
    const session=randomUUID();
    await asUser(db,actor);
    await db.query("select save_session($1,$2,$3,$4,'BJJ','2026-03-29T09:30',60,'completed')",[school,site,session,'Clase ficticia '+n]);
    await db.query('select record_attendance($1,$2,$3)',[session,pupils[index],n!==1]);
   }
  }
  type Attendance={total:number;present:number;absent:number;cancelled:number;academies:{id:string}[];items:Record<string,unknown>[]};
  const history=async(academy:string|null=null,page=0)=>(await db.query<{v:Attendance}>('select student_attendance($1,$2) v',[academy,page])).rows[0].v;
  await asUser(db,pupil);assert.equal((await history()).total,0);
  for(const token of invitations)await db.query("select accept_student_account($1,'2026-10-19.2','es')",[token]);
  const first=await history(),second=await history(null,1);
  assert.equal(first.total,36);assert.equal(first.present,34);assert.equal(first.absent,2);assert.equal(first.academies.length,2);
  assert.equal(first.items.length,30);assert.equal(second.items.length,6);
  assert.equal(new Set([...first.items,...second.items].map(r=>String(r.session_id))).size,36);
  assert.equal((await history(org2)).total,2);assert.equal((await history(org2)).items[0].timezone,'Europe/Dublin');
  assert.equal((await history(org)).items[0].timezone,'Europe/Madrid');
  assert.deepEqual(Object.keys(first.items[0]).sort(),['student_id','session_id','title','discipline','starts_at','duration_minutes','session_status','present','academy','location','timezone'].sort());
  assert.equal(JSON.stringify(first).includes('PRIVATE-ID'),false);
  assert.equal((await history(randomUUID())).total,0);
  await db.exec("reset role");
  await db.query("update public.class_sessions set status='cancelled' where organization_id=$1 and title in ('Clase ficticia 0','Clase ficticia 1')",[org2]);
  await asUser(db,pupil);
  const cancelled=await history(org2);
  assert.deepEqual([cancelled.total,cancelled.present,cancelled.absent,cancelled.cancelled],[2,0,0,2]);
  assert.ok(cancelled.items.every(r=>r.session_status==='cancelled'));
  assert.equal((await history(org)).cancelled,0);
  await db.query('select share_student_history($1,$2)',pupils);
  for(const actor of [owner,other,stranger]){await asUser(db,actor);assert.equal((await history()).total,0);}
  await asUser(db,pupil);await db.query('select disconnect_student_account($1)',[pupils[0]]);assert.equal((await history()).total,2);
  await asUser(db,other);await db.query("select save_student_details($1,$2,$3,'Alumno ficticio','BJJ','Blue',true,'2020-01-01','')",[org2,loc2,pupils[1]]);
  await asUser(db,pupil);assert.equal((await history()).total,0);
  await asUser(db,unverified);await assert.rejects(history(),/access_denied/);
  await db.exec('reset role');await db.query('delete from auth.sessions where id=$1',[pupil.session]);
  await asUser(db,pupil);await assert.rejects(history(),/access_denied/);
  await db.exec('set role anon');await assert.rejects(history(),/permission denied/);
 }finally{await db.close();}
});
