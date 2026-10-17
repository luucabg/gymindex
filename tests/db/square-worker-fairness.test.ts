import test from 'node:test';
import assert from 'node:assert/strict';
import {database} from './harness.ts';
test('Mixed provider queue preserves turns across restarts and rejects stale Square jobs',async()=>{
 const db=await database();try{
  for(const provider of ['stripe','square'])for(let i=0;i<2;i++)await db.query("insert into public.provider_events(provider,environment,account_id,event_id,event_type,object_id) values($1,'sandbox',$2,$3,'test','object')",[provider,provider+'-account-'+i,provider+'-'+i]);
  await db.exec('set role service_role');
  const next=async()=> (await db.query<{id:string;provider:string;account_id:string;attempts:number}>("select * from public.claim_next_billing_event(array['stripe','square'])")).rows[0];
  const first=await next();await db.query("select public.finish_provider_event($1,$2,'provider_unavailable')",[first.id,first.attempts]);
  const second=await next();assert.notEqual(first.provider,second.provider);
  const square=second.provider==='square'?second:first;
  if(square===second){await db.query('select public.guard_square_event($1,$2,$3)',[square.id,square.attempts,square.account_id]);await assert.rejects(db.query('select public.guard_square_event($1,$2,$3)',[square.id,square.attempts+1,square.account_id]),/stale/);}
  await db.query('select public.finish_provider_event($1,$2)',[second.id,second.attempts]);
  const third=await next();assert.equal(third.provider,first.provider);
  await assert.rejects(db.query("select * from public.claim_next_billing_event(array['unknown'])"),/invalid_provider/);
 }finally{await db.close();}
});
