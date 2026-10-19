import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {database,identity,asUser,createOrg,location} from './harness.ts';

test('Trial retention only enrolls new opted-in trials; expiry denies writes but permits a complete owner export',async()=>{
 const db=await database();try{
  const owner=await identity(db,'retention@example.test');await asUser(db,owner);
  const old=await createOrg(db,'Existing academy');await location(db,old,'Existing location');await db.exec('reset role');
  await db.query("update public.saas_accounts set trial_ends_at=now()-interval '30 days' where organization_id=$1",[old]);
  const oldAccount=(await db.query('select * from public.saas_accounts where organization_id=$1',[old])).rows;
  await db.exec(readFileSync('scripts/activate-new-trial-retention.sql','utf8'));
  await assert.rejects(db.exec(readFileSync('scripts/activate-new-trial-retention.sql','utf8')),/trial_policy_already_enabled/);
  await db.exec('rollback');
  await db.exec('select public.advance_trial_retention();select public.purge_closed_trials()');
  assert.equal((await db.query('select * from public.trial_retention where organization_id=$1',[old])).rows.length,0);
  assert.equal((await db.query('select * from public.email_outbox where organization_id=$1',[old])).rows.length,0);
  assert.deepEqual((await db.query('select * from public.saas_accounts where organization_id=$1',[old])).rows,oldAccount);
  assert.equal((await db.query('select id from public.locations where organization_id=$1',[old])).rows.length,1);
  const fresh=await identity(db,'fresh@example.test');await asUser(db,fresh);const org=await createOrg(db,'Trial academy'),loc=await location(db,org,'Location');
  await db.exec('reset role');
  await db.query("insert into public.students(organization_id,location_id,name,discipline) select $1,$2,'Student '||g,'BJJ' from generate_series(1,501) g",[org,loc]);
  assert.equal((await db.query<{days:number}>("select (extract(epoch from(delete_after-trial_ends_at))/86400)::integer as days from public.trial_retention where organization_id=$1",[org])).rows[0].days,30);
  await db.query("update public.saas_accounts set trial_ends_at=now()-interval '1 hour' where organization_id=$1",[org]);
  await asUser(db,fresh);
  await assert.rejects(location(db,org,'Forbidden'),/trial_expired/);
  const manifest=(await db.query<{data:{tables:string[]}}>('select public.export_organization_page($1) data',[org])).rows[0].data;
  assert.ok(manifest.tables.includes('students'));assert.ok(!manifest.tables.includes('email_outbox'));
  const page=async(offset:number)=>(await db.query<{data:{name:string;id:string}[]}>('select public.export_organization_page($1,$2,$3) data',[org,'students',offset])).rows[0].data;
  const a=await page(0),b=await page(500);assert.equal(a.length,500);assert.equal(b.length,1);assert.equal(new Set([...a,...b].map(r=>r.id)).size,501);
  for(const table of ['email_outbox','square_connections','billing_operations','auth.users'])await assert.rejects(db.query('select public.export_organization_page($1,$2)',[org,table]),/invalid_export/);
  await assert.rejects(db.query('select public.configure_trial_policy(false)'),/permission denied/);
  await assert.rejects(db.query('select public.purge_closed_trials()'),/permission denied/);
  await asUser(db,owner);await assert.rejects(db.query('select public.export_organization_page($1)',[org]),/access_denied/);
 }finally{await db.close();}
});

test('Trial notices deduplicate, revalidate the current owner and stop after subscription confirmation',async()=>{
 const db=await database();try{
  await db.exec('select public.configure_trial_policy(true)');const owner=await identity(db,'notice@example.test');await asUser(db,owner);const org=await createOrg(db,'Notice academy');await db.exec('reset role');
  await db.query("update public.trial_retention set trial_ends_at=now()+interval '1 day',delete_after=now()+interval '15 days' where organization_id=$1",[org]);
  await db.exec('select public.advance_trial_retention();select public.advance_trial_retention()');
  assert.equal((await db.query('select id from public.email_outbox where organization_id=$1',[org])).rows.length,1);
  const claimed=await db.query<{id:string;attempts:number}>('select * from public.claim_email($1,null,null,$2)',[org,'local']);assert.equal(claimed.rows.length,1);
  const e=claimed.rows[0];assert.equal((await db.query<{valid:boolean}>('select * from public.email_job_context($1,$2)',[e.id,e.attempts])).rows[0].valid,true);
  await db.query("update public.saas_accounts set stripe_subscription_id='sub_synthetic',status='active',current_period_end=now()+interval '30 days' where organization_id=$1",[org]);
  assert.equal((await db.query<{valid:boolean}>('select * from public.email_job_context($1,$2)',[e.id,e.attempts])).rows[0].valid,false);
  await db.exec('select public.advance_trial_retention()');
  assert.equal((await db.query<{state:string}>('select state from public.trial_retention where organization_id=$1',[org])).rows[0].state,'converted');
 }finally{await db.close();}
});

test('Deletion waits for the final notice and storage, then removes only the eligible academy',async()=>{
 const db=await database();try{
  await db.exec('select public.configure_trial_policy(true)');const owner=await identity(db,'purge@example.test');await asUser(db,owner);const org=await createOrg(db,'Purge academy'),loc=await location(db,org,'Location'),student=randomUUID();
  await db.query("select public.save_student($1,$2,$3,'Synthetic Student','BJJ','White',true)",[org,loc,student]);
  await db.query("select public.save_class_schedule($1,$2,$3,'Synthetic class','BJJ',array[1],'19:00',60,10)",[org,loc,randomUUID()]);
  assert.equal((await db.query('select id from public.class_programs where organization_id=$1',[org])).rows.length,1);
  await db.exec('reset role');
  const other=await identity(db,'other@example.test');await asUser(db,other);const survivor=await createOrg(db,'Survives');await db.exec('reset role');
  await db.query("update public.saas_accounts set trial_ends_at=now()-interval '15 days' where organization_id=$1",[org]);
  await db.query("update public.trial_retention set trial_ends_at=now()-interval '15 days',delete_after=now()-interval '1 day' where organization_id=$1",[org]);
  const file=randomUUID();await db.query("insert into public.stored_objects(id,organization_id,location_id,uploaded_by,purpose,staging_key,expected_bytes,expires_at,status) values($1,$2,$3,$4,'logo','synthetic-file',100,now()+interval '30 days','ready')",[file,org,loc,owner.id]);
  await db.exec('select public.advance_trial_retention()');
  assert.equal((await db.query<{state:string}>('select state from public.trial_retention where organization_id=$1',[org])).rows[0].state,'held');
  const notice=(await db.query<{dedupe_key:string}>("select dedupe_key from public.email_outbox where organization_id=$1 and template='trial_notice'",[org])).rows[0];
  const mail=(await db.query<{id:string;attempts:number}>("select * from public.claim_email(p_org=>$1,p_provider=>'local',p_message=>$2)",[org,notice.dedupe_key])).rows[0];
  await db.query("select public.finish_email($1,$2,true,'synthetic-final-notice')",[mail.id,mail.attempts]);
  assert.deepEqual((await db.query<{payload:object}>('select payload from public.email_outbox where id=$1',[mail.id])).rows[0].payload,{});
  await db.exec('select public.advance_trial_retention()');
  assert.equal((await db.query<{state:string}>('select state from public.trial_retention where organization_id=$1',[org])).rows[0].state,'held');
  // Only the clock is artificial; the production mail completion/redaction function runs.
  await db.query("update public.email_outbox set sent_at=now()-interval '4 days' where id=$1",[mail.id]);
  await db.query("update public.trial_retention set delete_after=delete_after+interval '1 second' where organization_id=$1",[org]);
  await db.exec('select public.advance_trial_retention()');
  assert.equal((await db.query<{state:string}>('select state from public.trial_retention where organization_id=$1',[org])).rows[0].state,'held');
  await db.query("update public.trial_retention set delete_after=delete_after-interval '1 second' where organization_id=$1",[org]);
  await db.exec('select public.advance_trial_retention();select public.purge_closed_trials()');
  assert.equal((await db.query<{state:string}>('select state from public.trial_retention where organization_id=$1',[org])).rows[0].state,'purging');
  assert.equal((await db.query('select id from public.organizations where id=$1',[org])).rows.length,1);
  await asUser(db,owner);await assert.rejects(db.query("select public.prepare_billing_operation($1,'saas_checkout',$1)",[org]),/account_closed/);await db.exec('reset role');
  // Advance only the synthetic file beyond the physical-deletion safety window.
  await db.query("update public.stored_objects set created_at=now()-interval '2 days',expires_at=now()-interval '2 minutes' where id=$1",[file]);
  const claimed=(await db.query<{id:string;lease:string}>('select * from public.claim_expired_files()')).rows.find(r=>r.id===file)!;
  await db.query('select public.finish_expired_file($1,$2,true)',[file,claimed.lease]);
  assert.equal((await db.query<{n:number}>('select public.purge_closed_trials() n')).rows[0].n,1);
  assert.equal((await db.query('select id from public.students where organization_id=$1',[org])).rows.length,0);
  assert.equal((await db.query('select id from public.class_programs where organization_id=$1',[org])).rows.length,0);
  assert.equal((await db.query('select id from public.class_schedules where organization_id=$1',[org])).rows.length,0);
  assert.equal((await db.query('select id from public.organizations where id=$1',[survivor])).rows.length,1);
  assert.equal((await db.query('select id from auth.users where id=$1',[owner.id])).rows.length,1);
  assert.equal((await db.query<{n:number}>('select public.purge_closed_trials() n')).rows[0].n,0);
 }finally{await db.close();}
});

test('An external checkout suspends deletion and free-period requests keep the original boundary',async()=>{
 const db=await database();try{
  await db.exec('select public.configure_trial_policy(true)');const owner=await identity(db,'checkout-trial@example.test');await asUser(db,owner);const org=await createOrg(db,'Checkout trial');await location(db,org,'Location');
  const query=()=>db.query<{request:{free_until:number};id:string}>("select * from public.prepare_billing_operation($1,'saas_checkout',$1)",[org]);const a=(await query()).rows[0],b=(await query()).rows[0];assert.equal(a.id,b.id);assert.equal(a.request.free_until,b.request.free_until);assert.ok(a.request.free_until>Date.now()/1000+6*86400);
  await db.exec('reset role');await db.query("update public.saas_accounts set trial_ends_at=now()-interval '15 days' where organization_id=$1",[org]);await db.query("update public.trial_retention set trial_ends_at=now()-interval '15 days',delete_after=now()-interval '1 day' where organization_id=$1",[org]);
  await db.exec('select public.advance_trial_retention();select public.purge_closed_trials()');
  assert.equal((await db.query<{hold_reason:string}>('select hold_reason from public.trial_retention where organization_id=$1',[org])).rows[0].hold_reason,'records_require_review');
 }finally{await db.close();}
});
