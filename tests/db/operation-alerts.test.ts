import {test} from 'node:test';
import assert from 'node:assert/strict';
import {database,identity,asUser,createOrg} from './harness.ts';
import {readFile} from 'node:fs/promises';
import {randomUUID} from 'node:crypto';

test('retention review stays open across different batches and recovers only when the held account is resolved',async()=>{
 const db=await database();try{
  await db.exec('select public.configure_trial_policy(true)');
  const accounts:string[]=[];
  for(let i=0;i<51;i++){
   await db.exec('reset role');
   const owner=await identity(db,`retention-batch-${i}@example.test`);await asUser(db,owner);
   accounts.push(await createOrg(db,'Retention batch '+i));
  }
  await db.exec(`reset role;
   update public.trial_retention set trial_ends_at=now()-interval '1 day',delete_after=now()+interval '29 days',checked_at='2001-01-01';
   update private.operation_monitor_config set enabled=true,environment='staging',origin='https://staging.gymindex.app',recipient='operator@example.org',allowed_recipients=array['operator@example.org'];`);
  const heldAccount=accounts[0];
  await db.query("update public.trial_retention set trial_ends_at=now()-interval '31 days',delete_after=now()-interval '1 day',checked_at='2000-01-01' where organization_id=$1",[heldAccount]);
  await db.query("update public.saas_accounts set stripe_customer_id='cus_synthetic_retention_hold' where organization_id=$1",[heldAccount]);
  const cycle=async()=>{
   const result=(await db.query<{v:{processed:number;held:number}}>('select public.advance_trial_retention() v')).rows[0].v;
   // The billing worker uses this RPC result for its operational status.
   const error=result.held>0?'trial_retention_requires_review':null;
   await db.query("select public.record_operation('billing',0,0,$1)",[error]);
   await db.query("insert into private.operation_dispatches(task,status_code) values('billing',$1) on conflict(task) do update set status_code=excluded.status_code",[error?503:200]);
   await db.exec('select private.sync_operation_alerts()');
   return result;
  };
  assert.deepEqual(await cycle(),{processed:25,held:1});
  assert.equal((await cycle()).held,1,'A batch without the held account must not claim that the incident recovered');
  const message=(await db.query<{v:{subject:string;text:string}}>("select private.operation_notice_message(id) v from private.operation_notices where task='billing'")).rows[0].v;
  assert.match(message.subject,/conservaci.n de datos/i);
  assert.match(message.text,/datos se conservan/i);
  assert.ok(!message.text.includes(heldAccount),'The operational email does not expose account identifiers');
  for(let i=0;i<4;i++)assert.equal((await cycle()).held,1);
  assert.deepEqual((await db.query("select kind,count(*)::int total from private.operation_notices where task='billing' group by kind")).rows,[{kind:'opened',total:1}]);
  assert.equal((await db.query<{total:number}>('select count(*)::int total from public.organizations')).rows[0].total,51,'No academy is deleted to silence the warning');
  assert.equal((await db.query<{state:string;reason:string}>('select state,hold_reason reason from public.trial_retention where organization_id=$1',[heldAccount])).rows[0].reason,'records_require_review');
  // A confirmed subscription resolves the synthetic retention hold. All other
  // accounts have a later checkpoint so the next batch processes that change.
  await db.query("update public.saas_accounts set status='active',stripe_subscription_id='sub_synthetic_retention_hold' where organization_id=$1",[heldAccount]);
  await db.query("update public.trial_retention set checked_at='1999-01-01' where organization_id=$1",[heldAccount]);
  assert.equal((await cycle()).held,0);
  assert.equal((await cycle()).held,0);
  assert.deepEqual((await db.query("select kind,count(*)::int total from private.operation_notices where task='billing' group by kind order by kind")).rows,[{kind:'opened',total:1},{kind:'recovered',total:1}]);
  const recovery=(await db.query<{v:{subject:string}}>("select private.operation_notice_message(id) v from private.operation_notices where task='billing' and kind='recovered'")).rows[0].v;
  assert.match(recovery.subject,/Recuperado: Conservaci.n de datos/);
  assert.equal((await db.query<{state:string}>('select state from public.trial_retention where organization_id=$1',[heldAccount])).rows[0].state,'converted');
 }finally{await db.close();}
});

test('conditional mail workers tolerate fresh work after idle while stale work and continuous billing remain monitored',async()=>{
 const db=await database();try{
  const health=async()=>(await db.query<{v:Array<{task:string;attention:boolean;reasons:string[]}>}>('select public.operation_health() v')).rows[0].v;
  await db.exec("select public.record_operation('mail',0,0);update public.operation_runs set finished_at=now()-interval '1 day' where task='mail';insert into public.email_outbox(recipient,template,payload,dedupe_key) values('operator@example.org','saas_notice','{}','fresh-after-idle');");
  assert.equal((await health()).find(r=>r.task==='mail')!.attention,false,'A fresh message after idle is not a stalled worker');
  await db.exec('select private.sync_operation_alerts()');
  assert.equal((await db.query<{n:number}>('select count(*)::int n from private.operation_notices')).rows[0].n,0,'No warning or recovery email is created for normal startup');
  await db.exec("update public.email_outbox set created_at=now()-interval '16 minutes';");
  assert.deepEqual((await health()).find(r=>r.task==='mail')!.reasons,['overdue_jobs']);
  await db.exec("update public.email_outbox set created_at=now()-interval '21 minutes';");
  assert.deepEqual((await health()).find(r=>r.task==='mail')!.reasons,['overdue_jobs','heartbeat_missing']);
  await db.exec("update public.email_outbox set created_at=now();select public.record_operation('mail',0,1,'synthetic_failure');");
  assert.ok((await health()).find(r=>r.task==='mail')!.reasons.includes('worker_error'),'An explicit failure is immediate even for fresh work');
  const owner=await identity(db,'billing-heartbeat@example.test');await asUser(db,owner);await createOrg(db,'Billing heartbeat test');
  await db.exec("reset role;update private.operation_monitor_config set enabled=true,environment='staging',origin='https://staging.gymindex.app',recipient='operator@example.org',allowed_recipients=array['operator@example.org'];");
  assert.ok((await health()).find(r=>r.task==='billing')!.reasons.includes('heartbeat_missing'),'Continuous billing still needs a heartbeat without pending events');
 }finally{await db.close();}
});

test('operational health excludes synthetic and held mail, detects failure and deduplicates recovery episodes',async()=>{
 const db=await database();try{
  await db.exec(`insert into public.email_outbox(recipient,template,payload,dedupe_key,created_at) values
   ('ignored@example.test','saas_notice','{"email":"not exposed"}','synthetic',now()-interval '1 day'),
   ('held@example.org','saas_notice','{}','held',now()-interval '1 day');
   update public.email_outbox set available_at='infinity' where dedupe_key='held';`);
  const health=async()=>(await db.query<{v:Array<{task:string;attention:boolean;reasons:string[];backlog:{pending:number;held:number}}>}>('select public.operation_health() v')).rows[0].v;
  const initial=(await health()).find(r=>r.task==='mail')!;assert.equal(initial.attention,false);assert.equal(initial.backlog.pending,0);assert.equal(initial.backlog.held,1);
  await db.exec("select public.record_operation('mail',0,0);insert into public.email_outbox(recipient,template,payload,dedupe_key,created_at) values('operator@example.org','saas_notice','{}','late',now()-interval '20 minutes');");
  const mail=(await health()).find(r=>r.task==='mail')!;assert.equal(mail.attention,true);assert.ok(mail.reasons.includes('overdue_jobs'));
  for(let i=0;i<3;i++)await db.exec('select private.sync_operation_alerts()');
  assert.equal((await db.query<{n:number}>('select count(*)::int n from private.operation_notices')).rows[0].n,1);
  await db.exec("update private.operation_monitor_config set environment='staging',origin='https://staging.gymindex.app',recipient='operator@example.org',allowed_recipients=array['operator@example.org'];");
  const message=(await db.query<{v:{text:string;subject:string}}>('select private.operation_notice_message(id) v from private.operation_notices')).rows[0].v;
  assert.match(message.subject,/gymindex staging/);assert.ok(!message.text.includes('not exposed'));assert.ok(!message.text.includes('operator@example.org'));
  await db.exec("update public.email_outbox set status='sent' where dedupe_key='late';select private.sync_operation_alerts();select private.sync_operation_alerts();");
  assert.equal((await db.query<{n:number}>('select count(*)::int n from private.operation_notices')).rows[0].n,2);
  await db.exec("select public.record_operation('mail',0,1,'synthetic_failure');select private.sync_operation_alerts();");
  assert.equal((await db.query<{n:number}>('select count(*)::int n from private.operation_notices')).rows[0].n,3);
  await db.exec("insert into private.operation_dispatches(task,status_code) values('files',401)");
  assert.ok((await health()).find(r=>r.task==='files')!.reasons.includes('dispatch_failed'));
  const user=await identity(db,'unauthorized@example.test');await asUser(db,user);
  await assert.rejects(db.query('select public.operation_health()'),/permission denied/);
  await assert.rejects(db.query('select * from private.operation_notices'),/permission denied/);
  await assert.rejects(db.query('select private.sync_operation_alerts()'),/permission denied/);
  await db.exec('reset role;set role service_role');
  await assert.rejects(db.query('update private.operation_monitor_config set enabled=true'),/permission denied/);
 }finally{await db.close();}
});

test('native monitor retries immutable notices, consumes verified delivery and retains unknown acknowledgements after 22h',async()=>{
 const db=await database();try{
  await db.exec(`create schema vault;create schema net;create schema cron;
   create table vault.secrets(name text);insert into vault.secrets values('gymindex_operations_resend');
   create view vault.decrypted_secrets as select name,'synthetic-only'::text decrypted_secret from vault.secrets;
   create table cron.job(jobid bigint,jobname text,command text,schedule text,active boolean);
   create function cron.schedule(jobname text,schedule text,command text) returns bigint language sql as $$select 1::bigint$$;
   create function cron.alter_job(job_id bigint,command text) returns void language sql as $$update cron.job set command=$2 where jobid=$1$$;
   insert into cron.job values(7,'gymindex-file-expiry','select private.dispatch_expired_files();','3-59/5 * * * *',true);
   create function private.dispatch_expired_files() returns bigint language sql as $$select null::bigint$$;
   create table net._http_response(id bigint,status_code integer,content text,timed_out boolean,error_msg text);
   create table private.test_requests(id bigint generated always as identity,url text,headers jsonb,body jsonb);
   create function net.http_post(url text,headers jsonb,body jsonb,timeout_milliseconds integer) returns bigint language plpgsql as $$declare n bigint;begin insert into private.test_requests(url,headers,body) values(url,headers,body) returning id into n;return n;end$$;
   update private.operation_monitor_config set environment='staging',origin='https://staging.gymindex.app',recipient='operator@example.org',allowed_recipients=array['operator@example.org'];`);
  await db.exec(await readFile('scripts/provision-operations-monitor.sql','utf8'));
  assert.deepEqual((await db.query('select command,schedule,active from cron.job where jobid=7')).rows,[{command:"select private.dispatch_monitored_operation('files');",schedule:'3-59/5 * * * *',active:true}]);
  assert.equal((await db.query<{v:number|null}>("select private.dispatch_monitored_operation('files') v")).rows[0].v,null);
  await db.exec("select public.record_operation('files',0,1,'synthetic_failure');select private.check_operations();");
  const requests=async()=>(await db.query<{id:number;headers:Record<string,string>;body:unknown}>('select * from private.test_requests order by id')).rows;
  assert.equal((await requests()).length,0,'Disabled is not configured as verified');
  await db.exec('update private.operation_monitor_config set enabled=true;select private.check_operations();select private.check_operations();');
  assert.equal((await requests()).length,1);
  const first=(await requests())[0],provider=randomUUID();
  await db.query('insert into net._http_response values($1,200,$2,false,null)',[first.id,JSON.stringify({id:provider})]);
  await db.exec('select private.check_operations()');
  assert.equal((await db.query<{id:string}>('select provider_id id from private.operation_notices')).rows[0].id,provider);
  await db.query("select public.record_email_event('verified-synthetic-event',$1,'delivered','operator@example.org',now())",[provider]);
  await db.exec('select private.check_operations()');
  assert.equal((await db.query<{v:string}>('select delivery v from private.operation_notices')).rows[0].v,'delivered');
  await db.exec("select public.record_operation('files',1,0);select private.check_operations();");
  const recovery=(await requests())[1];assert.ok(recovery);
  await db.query('insert into net._http_response values($1,429,$2,false,null)',[recovery.id,'{}']);await db.exec('select private.check_operations()');
  await db.exec("update private.operation_notices set next_attempt_at=now()-interval '1 second' where kind='recovered';select private.check_operations();");
  const retried=(await requests())[2];assert.deepEqual(retried.body,recovery.body);assert.equal(retried.headers['Idempotency-Key'],recovery.headers['Idempotency-Key']);
  await db.exec("update private.operation_notices set created_at=now()-interval '23 hours' where kind='recovered';select private.check_operations();");
  assert.equal((await requests()).length,3);
  assert.equal((await db.query<{v:string}>("select error_code v from private.operation_notices where kind='recovered'")).rows[0].v,'alert_delivery_uncertain');
  // pg_net removes old responses. A recorded result must survive that cleanup.
  await db.exec("insert into private.operation_dispatches(task,request_id,requested_at) values('mail',900,now()-interval '8 hours');insert into net._http_response values(900,200,'{}',false,null);select private.check_operations();delete from net._http_response where id=900;select private.check_operations();");
  const dispatch=async()=>(await db.query<{status_code:number|null;error_code:string|null}>("select status_code,error_code from private.operation_dispatches where task='mail'")).rows[0];
  assert.deepEqual(await dispatch(),{status_code:200,error_code:null});
  await db.exec("update private.operation_dispatches set error_code='dispatch_unconfirmed' where task='mail';select private.check_operations();");
  assert.deepEqual(await dispatch(),{status_code:200,error_code:null},'Previously confirmed responses recover without another request');
  await db.exec("update private.operation_dispatches set status_code=500 where task='mail';select private.check_operations();");
  assert.deepEqual(await dispatch(),{status_code:500,error_code:null});
  const failedHealth=(await db.query<{v:Array<{task:string;reasons:string[]}>}>('select public.operation_health() v')).rows[0].v;
  assert.ok(failedHealth.find(r=>r.task==='mail')!.reasons.includes('dispatch_failed'));
  for(const error of ['dispatch_timeout','dispatch_network_error']){
   await db.query("update private.operation_dispatches set status_code=null,error_code=$1 where task='mail'",[error]);await db.exec('select private.check_operations()');
   assert.equal((await dispatch()).error_code,error,'Confirmed transport failure keeps its diagnosis');
  }
  await db.exec("update private.operation_dispatches set request_id=901,status_code=null,error_code=null where task='mail';select private.check_operations();");
  assert.equal((await dispatch()).error_code,'dispatch_unconfirmed','A new request with no response remains an alert');
  await db.exec('set role service_role');await assert.rejects(db.exec('select private.check_operations()'),/permission denied/);
 }finally{await db.close();}
});
