// Run with: node scripts/local-v3.mjs script --experimental-strip-types --test tests/integration/recognition-concurrency.test.ts
// Uses real local Supabase Auth/PostgreSQL and synthetic metadata, never a facial engine.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {spawn,execFileSync} from 'node:child_process';
import {setTimeout as wait} from 'node:timers/promises';
import {academy,maintenance} from './fixtures.ts';

test('Local PostgreSQL serializes consent withdrawal with human attendance review',async()=>{
 assert.equal(process.env.APP_ENV,'development');
 assert.equal(process.env.NEXT_PUBLIC_SUPABASE_URL,'http://127.0.0.1:54321');
 const a=await academy(),student=randomUUID(),session=randomUUID();
 const sessionId=JSON.parse(Buffer.from((await a.db.auth.getSession()).data.session!.access_token.split('.')[1],'base64url').toString()).session_id;
 assert.match(sessionId,/^[a-f0-9-]{36}$/);
 const claims=JSON.stringify({sub:a.id,session_id:sessionId,aal:'aal1'});
 assert.equal((await a.db.rpc('save_student',{p_org:a.org.id,p_location:a.location,p_id:student,p_name:'Alumno sintético',p_discipline:'Judo',p_grade:'Blanco',p_active:true})).error,null);
 assert.equal((await a.db.rpc('save_session',{p_org:a.org.id,p_location:a.location,p_id:session,p_title:'Clase sintética',p_discipline:'Judo',p_local_start:'2026-10-17T18:00',p_duration:60,p_status:'scheduled'})).error,null);
 maintenance(`insert into public.recognition_settings values('${a.org.id}',true,'fixture',now());`);
 const args=['exec','-i','supabase_db_gymindex-local','psql','-X','-v','ON_ERROR_STOP=1','-U','postgres','-d','postgres','-At'];
 let transaction:ReturnType<typeof spawn>|undefined;
 try{
  for(const first of ['withdraw','review']){
   const object=randomUUID();
   maintenance(`insert into public.stored_objects(id,organization_id,location_id,session_id,uploaded_by,purpose,staging_key,final_key,status,expected_bytes,expires_at)
    values('${object}','${a.org.id}','${a.location}','${session}','${a.id}','class_photo','staging/${a.org.id}/${randomUUID()}','private/${a.org.id}/${randomUUID()}','ready',100,now()+interval '1 day');`);
   assert.equal((await a.db.rpc('set_recognition_permission',{p_student:student,p_state:'granted',p_evidence:'Autorización sintética'})).error,null);
   const queued=await a.db.rpc('queue_recognition',{p_object:object});assert.equal(queued.error,null);const job=queued.data;
   assert.match(job,/^[a-f0-9-]{36}$/);
   // Scope setup to this fixture; do not claim another test's queue entry.
   maintenance(`update public.recognition_jobs set status='processing',attempts=1,locked_at=now() where id='${job}' and organization_id='${a.org.id}';`);
   assert.equal((await a.admin.rpc('finish_recognition',{p_job:job,p_attempt:1,p_candidates:[{face_index:0,student_id:student}]})).error,null);
   transaction=spawn('docker',args,{stdio:['pipe','pipe','pipe']});
   const child=transaction;let errors='';child.stderr!.on('data',bytes=>{errors+=bytes.toString();});
   const exited=new Promise<number|null>((resolve,reject)=>{child.on('error',reject);child.on('close',code=>resolve(code));});
   const ready=new Promise<void>((resolve,reject)=>{
    let output='';const timeout=setTimeout(()=>reject(new Error('Transaction setup timed out')),10000);
    child.stdout!.on('data',bytes=>{output+=bytes.toString();if(output.includes('transaction_ready')){clearTimeout(timeout);resolve();}});
    child.on('close',()=>{clearTimeout(timeout);reject(new Error('Transaction ended before synchronization'));});
   });
   const withdraw=`select public.set_recognition_permission('${student}','revoked','Retirada sintética');`;
   const review=`select public.review_recognition('${job}',array['${student}'::uuid]);`;
   child.stdin!.write(`begin;set local statement_timeout='15s';select length(set_config('request.jwt.claims','${claims}',true));set local role authenticated;${first==='withdraw'?withdraw:review}select 'transaction_ready';\n`);
   await ready;
   const second=first==='withdraw'
    ?a.db.rpc('review_recognition',{p_job:job,p_students:[student]})
    :a.db.rpc('set_recognition_permission',{p_student:student,p_state:'revoked',p_evidence:'Retirada sintética'});
   const result=Promise.resolve(second);let blocked=false;
   for(let attempt=0;attempt<30&&!blocked;attempt++){
    const count=execFileSync('docker',args,{input:"select count(*) from pg_stat_activity where wait_event_type='Lock' and (query like '%review_recognition%' or query like '%set_recognition_permission%');",encoding:'utf8',timeout:10000});
    blocked=Number(count.trim())>0;if(!blocked)await wait(100);
   }
   assert.equal(blocked,true,'Second operation must wait for the first transaction');
   child.stdin!.end('commit;\n');assert.equal(await exited,0,errors);transaction=undefined;
   const response=await result;
   if(first==='withdraw')assert.match(response.error?.message||'',/review_unavailable/);
   else assert.equal(response.error,null);
   const attendance=await a.db.from('attendance_records').select('student_id').eq('session_id',session);
   assert.equal(attendance.error,null);assert.equal(attendance.data?.length,first==='withdraw'?0:1);
   const candidates=await a.db.from('recognition_candidates').select('face_index').eq('job_id',job);
   assert.equal(candidates.error,null);assert.equal(candidates.data?.length,0);
  }
 }finally{
  if(transaction){
   const child=transaction,closed=new Promise<void>(resolve=>child.once('close',()=>resolve()));
   child.stdin!.end('rollback;\n');await closed;
  }
  maintenance(`begin;
   update public.recognition_settings set enabled=false,provider='disabled',reviewed_at=null where organization_id='${a.org.id}';
   update public.recognition_jobs set status='cancelled',locked_at=null where organization_id='${a.org.id}' and status in ('queued','processing','needs_review');
   update public.stored_objects set status='deleted' where organization_id='${a.org.id}' and purpose='class_photo';
   commit;`);
  await a.db.auth.signOut();
 }
});
