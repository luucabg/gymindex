import {test} from 'node:test';
import assert from 'node:assert/strict';
import {database,identity,asUser,createOrg,location} from './harness.ts';

test('PostgreSQL: mail lease, retries, delivery order, suppression and tenant isolation',async()=>{
 const db=await database();try{
  const owner=await identity(db,'mail-owner@example.com'),other=await identity(db,'mail-other@example.com');
  await asUser(db,owner);const org=await createOrg(db,'Correo sintético'),loc=await location(db,org,'Sede');
  const id=(await db.query<{id:string}>("select public.invite_member($1,'receiver@example.com','instructor',$2) id",[org,[loc]])).rows[0].id;
  await assert.rejects(db.query('select * from public.claim_email()'),/permission denied/);
  await assert.rejects(db.query('select * from public.email_suppressions'),/permission denied/);
  await asUser(db,other);await assert.rejects(db.query('select * from public.invitation_delivery($1)',[org]),/access_denied/);
  await db.exec('reset role;set role service_role');
  assert.equal((await db.query("select * from public.claim_email(null,array['not-allowed@example.com'])")).rows.length,0);
  const first=(await db.query<{id:string;attempts:number;payload:{academy:string}}>('select * from public.claim_email()')).rows[0];
  assert.equal(first.payload.academy,'Correo sintético');
  assert.equal((await db.query('select * from public.claim_email()')).rows.length,0);
  await assert.rejects(db.query('select public.finish_email($1,99,true,\'fake\')',[first.id]),/stale_job/);
  await db.query("select public.finish_email($1,$2,false,null,'delivery_failed')",[first.id,first.attempts]);
  assert.equal((await db.query('select * from public.claim_email()')).rows.length,0);
  await db.exec('reset role');await db.query("update public.email_outbox set available_at=now()-interval '1 minute' where id=$1",[first.id]);await db.exec('set role service_role');
  const second=(await db.query<{id:string;attempts:number}>('select * from public.claim_email()')).rows[0];assert.equal(second.attempts,2);
  // A provider event can arrive before API acknowledgement is persisted.
  await db.query("select public.record_email_event('event-1','provider-1','delivered','receiver@example.com',now())");
  await db.query("select public.finish_email($1,$2,true,'provider-1')",[second.id,second.attempts]);
  assert.deepEqual((await db.query<{payload:object}>('select payload from public.email_outbox where id=$1',[first.id])).rows[0].payload,{});
  await db.query("select public.record_email_event('event-1','provider-1','delivered','receiver@example.com',now())");
  await db.query("select public.record_email_event('event-2','provider-1','sent','receiver@example.com',now())");
  await asUser(db,owner);assert.equal((await db.query<{delivery:string}>('select * from public.invitation_delivery($1)',[org])).rows[0].delivery,'delivered');
  await assert.rejects(db.query('select public.resend_invitation($1)',[id]),/rate_limited/);
  await db.exec('reset role');await db.query("update public.organization_invitations set created_at=now()-interval '2 minutes' where id=$1",[id]);
  await asUser(db,owner);const replacement=(await db.query<{id:string}>('select public.resend_invitation($1) id',[id])).rows[0].id;
  assert.notEqual(replacement,id);
  await db.exec('reset role;set role service_role');
  await db.query("select public.record_email_event('event-3','provider-1','bounced','receiver@example.com',now())");
  assert.equal((await db.query('select * from public.claim_email()')).rows.length,0);
  await asUser(db,owner);assert.equal((await db.query<{delivery:string}>('select * from public.invitation_delivery($1)',[org])).rows[0].delivery,'suppressed');
 }finally{await db.close();}
});

test('Mail reserves twenty external sends for access and keeps local file deliveries out of provider quotas',async()=>{
 const db=await database();try{
  const owner=await identity(db,'priority@example.test');await asUser(db,owner);
  const org=await createOrg(db,'Priority fixture'),loc=await location(db,org,'Sede');
  await db.exec('reset role');
  await db.query("insert into public.email_outbox(organization_id,recipient,template,payload,dedupe_key,status,attempts,first_attempt_at,delivery_provider) select $1,'priority@example.test','billing_digest','{}','sent-'||n,'sent',1,now(),'resend' from generate_series(1,60) n",[org]);
  await db.query("insert into public.email_outbox(organization_id,recipient,template,payload,dedupe_key) values($1,'priority@example.test','billing_digest','{}','waiting-digest')",[org]);
  await asUser(db,owner);await db.query("select public.invite_member($1,'new-member@example.com','instructor',$2)",[org,[loc]]);
  await db.exec('reset role;set role service_role');
  const urgent=(await db.query<{template:string}>("select * from public.claim_email() ")).rows[0];assert.equal(urgent.template,'invitation');
  assert.equal((await db.query('select * from public.claim_email()')).rows.length,0);
  const local=(await db.query<{template:string;delivery_provider:string}>("select * from public.claim_email(p_provider=>'local')")).rows[0];assert.equal(local.template,'billing_digest');assert.equal(local.delivery_provider,'local');
  const used=(await db.query<{n:number}>("select count(*)::int n from public.email_outbox where first_attempt_at>now()-interval '24 hours' and delivery_provider='resend'")).rows[0].n;assert.equal(used,61);
  await db.exec('reset role');await db.query("update public.email_outbox set first_attempt_at=now()-interval '2 days' where delivery_provider='resend'");await db.query("insert into public.email_outbox(organization_id,recipient,template,payload,dedupe_key) values($1,'synthetic@example.test','billing_digest','{}','isolated-test')",[org]);await db.exec('set role service_role');
  assert.equal((await db.query('select * from public.claim_email()')).rows.length,0,'Synthetic mail must not consume an available external slot');
  assert.equal((await db.query("select * from public.claim_email(p_provider=>'local')")).rows.length,1);
 }finally{await db.close();}
});

test('PostgreSQL: uncertain delivery cannot retry beyond provider idempotency window',async()=>{
 const db=await database();try{
  const owner=await identity(db,'uncertain@example.com');await asUser(db,owner);
  const org=await createOrg(db,'Incierta'),loc=await location(db,org,'Sede');
  await db.query("select public.invite_member($1,'receiver@example.com','instructor',$2)",[org,[loc]]);
  await db.exec('reset role;set role service_role');const first=(await db.query<{id:string}>('select * from public.claim_email()')).rows[0];
  await db.exec('reset role');await db.query("update public.email_outbox set first_attempt_at=now()-interval '23 hours',locked_at=now()-interval '10 minutes' where id=$1",[first.id]);await db.exec('set role service_role');
  assert.equal((await db.query('select * from public.claim_email()')).rows.length,0);
  const job=(await db.query<{status:string;payload:object;error_code:string}>('select status,payload,error_code from public.email_outbox where id=$1',[first.id])).rows[0];
  assert.deepEqual(job,{status:'cancelled',payload:{},error_code:'delivery_uncertain'});
 }finally{await db.close();}
});

test('PostgreSQL: billing notices cannot consume invitation capacity; sending and invitation limits remain enforced',async()=>{
 const db=await database();try{
  const owner=await identity(db,'budget-owner@example.com');await asUser(db,owner);
  const org=await createOrg(db,'Presupuesto sintético'),loc=await location(db,org,'Sede');
  await db.exec('reset role');
  await db.query("insert into public.email_outbox(organization_id,recipient,template,payload,dedupe_key) select $1,'budget-owner@example.com','billing_digest','{}', 'digest-test-'||n from generate_series(1,80) n",[org]);
  await asUser(db,owner);
  const first=(await db.query<{id:string}>("select public.invite_member($1,'teacher@example.com','instructor',$2) id",[org,[loc]])).rows[0].id;
  await db.exec('reset role');await db.query("update public.organization_invitations set created_at=now()-interval '2 minutes' where id=$1",[first]);
  await asUser(db,owner);await db.query('select public.resend_invitation($1)',[first]);
  for(let i=0;i<8;i++)await db.query("select public.invite_member($1,$2,'instructor',$3)",[org,`teacher-${i}@example.com`,[loc]]);
  await assert.rejects(db.query("select public.invite_member($1,'extra@example.com','instructor',$2)",[org,[loc]]),/rate_limited/);
  const otherOrg=await createOrg(db,'Otro equipo'),otherLoc=await location(db,otherOrg,'Sede');
  // Fill the daily invitation queue with synthetic snapshots; unrelated billing mail stays separate.
  await db.exec('reset role');
  await db.query("insert into public.email_outbox(organization_id,recipient,template,payload,dedupe_key) select e.organization_id,e.recipient,e.template,e.payload,'budget-invite-'||n from (select * from public.email_outbox where template='invitation' order by created_at limit 1) e cross join generate_series(1,70) n");
  await asUser(db,owner);
  await assert.rejects(db.query("select public.invite_member($1,'other@example.com','instructor',$2)",[otherOrg,[otherLoc]]),/rate_limited/);
  await db.exec('reset role;set role service_role');
  for(let i=0;i<80;i++)assert.equal((await db.query('select * from public.claim_email()')).rows.length,1);
  assert.equal((await db.query('select * from public.claim_email()')).rows.length,0);
 }finally{await db.close();}
});
