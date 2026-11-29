import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {database,identity,asUser,createOrg,location} from './harness.ts';
import {bjjBelts} from '../../src/lib/belts.ts';

test('catalogue aliases, real aggregation, authoritative degrees, custom colours and compatibility',async()=>{
 const db=await database();try{
  const owner=await identity(db,'belts-owner@example.test');await asUser(db,owner);const org=await createOrg(db,'Synthetic belts'),loc=await location(db,org,'Synthetic location');
  for(const b of bjjBelts)for(const alias of b.aliases.flatMap(a=>[a,a.toUpperCase()]))assert.equal((await db.query<{k:string}>('select public.belt_key($1) k',[alias])).rows[0].k,b.key,alias);
  const students:string[]=[];for(const grade of ['Blanco','branco','White','balnco']){const id=randomUUID();students.push(id);await db.query("select public.save_student($1,$2,$3,'Synthetic pupil','BJJ',$4,true)",[org,loc,id,grade]);}
  type Row={discipline:string;grade:string;color:string|null;students:number};const belts=async()=>(await db.query<{x:{belts:Row[]}}>('select public.academy_insights($1) x',[org])).rows[0].x.belts;
  assert.equal((await belts()).find(r=>r.grade==='white')?.students,3);assert.equal((await belts()).find(r=>r.grade==='balnco')?.students,1);
  assert.equal((await db.query<{grade:string}>('select grade from public.students where id=$1',[students[1]])).rows[0].grade,'branco','reading charts never rewrites historical data');
  const save=async(grade:string,degrees:number,color:string|null=null,federation:string|null=null)=>{const row=(await db.query<{revision:number}>('select revision from public.student_disciplines where student_id=$1',[students[0]])).rows[0];return db.query("select public.save_student_discipline($1,'BJJ',$2,$3,null,true,$4,$5,$6)",[students[0],grade,degrees,row.revision,color,federation]);};
  for(const grade of ['Blanco','branco','White','Azul','Roxo','Marrón'])await assert.rejects(save(grade,5),/invalid_belt_degrees/);
  await save('White',4);await save('Black',6);await assert.rejects(save('Black',7),/invalid_belt_degrees/);
  await save('Red / Black',7);await save('Red / White',8);await save('Red',9);
  await assert.rejects(save('Red',10),/bjj_tenth_federation_required/);
  await assert.rejects(save('Rojo',10,null,' \t '),/bjj_tenth_federation_required/);
  await assert.rejects(save('Red',10,null,'X'.repeat(121)),/invalid_belt_federation/);
  await save('Red',10,null,' Federación ficticia ');
  await save('Red',10,null,'Federación ficticia');
  assert.deepEqual((await db.query('select grade,degrees,grade_federation from public.student_disciplines where student_id=$1',[students[0]])).rows,[{grade:'Red',degrees:10,grade_federation:'Federación ficticia'}]);
  assert.deepEqual((await db.query('select h.grade_federation from public.student_grade_history h join public.student_disciplines d on d.id=h.discipline_id where d.student_id=$1 and h.degrees=10',[students[0]])).rows,[{grade_federation:'Federación ficticia'}]);
  await save('Red',9,null,'Federación ficticia');
  assert.equal((await db.query<{grade_federation:string|null}>('select grade_federation from public.student_disciplines where student_id=$1',[students[0]])).rows[0].grade_federation,null);
  await assert.rejects(save('Red',11),/invalid_belt_degrees/);await assert.rejects(save('Red',0),/invalid_belt_degrees/);
  assert.equal((await db.query<{bjj:boolean}>("select public.is_bjj('BJJ Gi') bjj")).rows[0].bjj,true);
  await save('Grey / White',11);await assert.rejects(save('Grey / White',12),/invalid_belt_degrees/);
  await save('Custom academy',5,'#ca4099');assert.equal((await belts()).find(r=>r.grade==='custom academy')?.color,'#ca4099');
  await assert.rejects(save('Custom academy',5,'url(unsafe)'),/check constraint/);
  const history=(await db.query<{grade_color:string}>('select grade_color from public.student_grade_history where discipline_id=(select id from public.student_disciplines where student_id=$1) order by id desc limit 1',[students[0]])).rows[0];assert.equal(history.grade_color,'#ca4099');
  const exported=(await db.query<{x:{grade_color:string}[]}>('select public.export_organization_page($1,\'student_disciplines\') x',[org])).rows[0].x;assert.ok(exported.some(r=>r.grade_color==='#ca4099'));
  const exportedHistory=(await db.query<{x:{grade_federation:string|null}[]}>("select public.export_organization_page($1,'student_grade_history') x",[org])).rows[0].x;assert.ok(exportedHistory.some(r=>r.grade_federation==='Federación ficticia'));
  const senior=randomUUID();await db.query("select public.save_student_details($1,$2,$3,'Legacy caller','BJJ','Red / Black',true,null,'')",[org,loc,senior]);assert.equal((await db.query<{degrees:number}>('select degrees from public.student_disciplines where student_id=$1',[senior])).rows[0].degrees,7);
  const fresh=randomUUID();await db.query("select public.save_student_details($1,$2,$3,'Synthetic custom','BJJ','Custom badge',true,null,'','#ab1234',3)",[org,loc,fresh]);
  assert.equal((await db.query<{grade_color:string}>('select grade_color from public.student_disciplines where student_id=$1',[fresh])).rows[0].grade_color,'#ab1234');
  await assert.rejects(db.query("select public.save_student_details($1,$2,$3,'Rejected','BJJ','white',true,null,'',null,5)",[org,loc,randomUUID()]),/invalid_belt_degrees/);
  for(const grade of ['Black','Red / White','Red'])await db.query("select public.save_student_details($1,$2,$3,'Synthetic black category','BJJ',$4,true,null,'')",[org,loc,randomUUID(),grade]);
  assert.equal((await belts()).find(r=>r.grade==='black')?.students,4);assert.equal((await belts()).some(r=>['red-black','red-white','red'].includes(r.grade)),false);
  assert.equal((await db.query<{grade:string}>('select grade from public.students where id=$1',[senior])).rows[0].grade,'Red / Black');
  const manual=randomUUID(),addTenth=(federation:string|null)=>db.query("select public.create_student_with_invitation($1,$2,$3,'Synthetic tenth','BJJ','Red',p_degrees=>10,p_federation=>$4)",[org,loc,manual,federation]);
  await assert.rejects(addTenth(null),/bjj_tenth_federation_required/);
  assert.equal((await db.query('select id from public.students where id=$1',[manual])).rows.length,0);
  await addTenth('Federación ficticia');await addTenth('Federación ficticia');
  assert.deepEqual((await db.query('select h.grade_federation from public.student_grade_history h join public.student_disciplines d on d.id=h.discipline_id where d.student_id=$1',[manual])).rows,[{grade_federation:'Federación ficticia'}]);
  const judo=(await db.query<{id:string}>("select public.create_organization('Synthetic Judo','ES','Europe/Madrid','es',array['Judo']) id")).rows[0].id,judoLoc=await location(db,judo,'Synthetic Judo location');await db.query("select public.save_student($1,$2,$3,'Synthetic judoka','Judo','Red',true)",[judo,judoLoc,randomUUID()]);
  assert.equal((await db.query<{x:{belts:Row[]}}>('select public.academy_insights($1) x',[judo])).rows[0].x.belts.find(r=>r.discipline==='Judo')?.grade,'red');
 }finally{await db.close();}
});

test('migration keeps legacy tenth degrees and requires a federation when correcting one',async()=>{
 const db=await database('202611120111');try{
  const owner=await identity(db,'legacy-belt-owner@example.test');await asUser(db,owner);
  const org=await createOrg(db,'Synthetic legacy belts'),loc=await location(db,org,'Synthetic mat'),student=randomUUID();
  await db.query("select public.save_student_details($1,$2,$3,'Synthetic legacy red','BJJ','Red',true,null,'',null,10)",[org,loc,student]);
  await db.exec('reset role');
  await db.exec(await readFile('supabase/migrations/202611290112_bjj_tenth_degree_federation.sql','utf8'));
  await asUser(db,owner);
  await db.query("select public.save_student_details($1,$2,$3,'Synthetic corrected name','BJJ','Red',true,null,'')",[org,loc,student]);
  const current=async()=>(await db.query<{revision:number;degrees:number;grade_federation:string|null}>('select revision,degrees,grade_federation from public.student_disciplines where student_id=$1',[student])).rows[0];
  const {revision,degrees,grade_federation}=await current();assert.equal(degrees,10);assert.equal(grade_federation,null);
  const correct=(federation:string|null)=>db.query("select public.save_student_discipline($1,'BJJ','Red',10,'2026-01-01',true,$2,null,$3)",[student,revision,federation]);
  await assert.rejects(correct(null),/bjj_tenth_federation_required/);
  await correct('Synthetic federation');
  assert.equal((await current()).grade_federation,'Synthetic federation');
 }finally{await db.close();}
});
