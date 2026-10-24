import {test} from 'node:test';
import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
import {database,identity,asUser,createOrg} from './harness.ts';

test('sustained billing claims rotate 22 accounts, preserve checkpoints and recover expired leases without accepting stale completions',async()=>{
 const db=await database();try{
  for(const provider of ['stripe','square']){
   await db.query("insert into public.provider_events(provider,environment,account_id,event_id,event_type,object_id) select $1,'sandbox',$1||'-large','load-'||$1||'-'||n,'synthetic','synthetic' from generate_series(1,160) n",[provider]);
   for(let i=0;i<10;i++)await db.query("insert into public.provider_events(provider,environment,account_id,event_id,event_type,object_id) values($1,'sandbox',$2,$2,'synthetic','synthetic')",[provider,`${provider}-small-${i}`]);
  }
  await db.exec('set role service_role');
  const next=async()=>(await db.query<{id:string;provider:string;account_id:string;attempts:number}>("select * from public.claim_next_billing_event(array['stripe','square'])")).rows[0];
  const seen=new Set<string>(),jobs=new Set<string>(),firstTurns:string[]=[],started=performance.now();
  for(let i=0;i<340;i++){
   const job=await next();assert.ok(job);assert.ok(!jobs.has(job.id));jobs.add(job.id);seen.add(job.account_id);if(i<22)firstTurns.push(job.account_id);
   if(i===0){await db.query("select public.checkpoint_provider_event($1,$2,array['invoice-synthetic'],false)",[job.id,job.attempts]);await db.exec('reset role');await db.query("update public.provider_events set locked_at=now()-interval '6 minutes' where id=$1",[job.id]);await db.exec('set role service_role');await assert.rejects(db.query('select public.finish_provider_event($1,$2)',[job.id,job.attempts]),/stale/);jobs.delete(job.id);continue;}
   await db.query('select public.finish_provider_event($1,$2)',[job.id,job.attempts]);
  }
  const last=await next();assert.ok(last);await db.query('select public.finish_provider_event($1,$2)',[last.id,last.attempts]);
  assert.equal(seen.size,22);assert.equal(new Set(firstTurns).size,22,'Small accounts receive a turn before a large account repeats');assert.equal(await next(),undefined);
  await db.exec('reset role');assert.equal((await db.query<{n:number}>("select count(*)::int n from public.provider_events where status='completed'")).rows[0].n,340);
  assert.equal((await db.query<{n:number}>("select count(*)::int n from public.provider_events where checkpoint->'invoices' ? 'invoice-synthetic'")).rows[0].n,1);
  console.log(JSON.stringify({syntheticBillingJobs:340,accounts:22,claimAndFinishMs:Math.round(performance.now()-started),providerCalls:0}));
 }finally{await db.close();}
});

test('two academy mail backlogs drain beyond one worker batch and a restarted lease fences the abandoned worker',async()=>{
 const db=await database();try{
  const owner=await identity(db,'queue-owner@example.test'),other=await identity(db,'queue-other@example.test');await asUser(db,owner);const a=await createOrg(db,'Cola Norte');await asUser(db,other);const b=await createOrg(db,'Cola Río');assert.notEqual(a,b);await db.exec('reset role');
  for(const org of [a,b])await db.query("insert into public.email_outbox(organization_id,recipient,template,payload,dedupe_key) select $1::uuid,'queue-'||n||'@example.test','billing_digest','{}',($1::uuid)::text||'-'||n from generate_series(1,80)n",[org]);
  await db.exec('set role service_role');
  const claim=async(key?:string)=>(await db.query<{id:string;attempts:number;organization_id:string;dedupe_key:string}>("select * from public.claim_email(p_provider=>'local',p_message=>$1)",[key||null])).rows[0];
  const abandoned=await claim();assert.ok(abandoned);await db.exec('reset role');await db.query("update public.email_outbox set locked_at=now()-interval '6 minutes' where id=$1",[abandoned.id]);await db.exec('set role service_role');
  const retried=await claim(abandoned.dedupe_key);assert.equal(retried.id,abandoned.id);assert.equal(retried.attempts,abandoned.attempts+1);
  await db.query("select public.finish_email($1,$2,true,$3)",[retried.id,retried.attempts,`local:${retried.id}`]);
  await assert.rejects(db.query("select public.finish_email($1,$2,true,'stale')",[abandoned.id,abandoned.attempts]),/stale/);
  const byOrg=new Map<string,number>(),seen=new Set<string>(),started=performance.now();if(retried){seen.add(retried.id);byOrg.set(retried.organization_id,1);}
  let job;while((job=await claim())){assert.ok(!seen.has(job.id));seen.add(job.id);byOrg.set(job.organization_id,(byOrg.get(job.organization_id)||0)+1);await db.query('select public.finish_email($1,$2,true,$3)',[job.id,job.attempts,`local:${job.id}`]);}
  assert.equal(seen.size,160);assert.equal(byOrg.get(a),80);assert.equal(byOrg.get(b),80);
  console.log(JSON.stringify({syntheticMailJobs:160,academies:2,claimAndFinishMs:Math.round(performance.now()-started),externalMailSent:0}));
 }finally{await db.close();}
});
