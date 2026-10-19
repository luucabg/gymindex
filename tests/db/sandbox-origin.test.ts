import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {database,identity,asUser,createOrg,location} from './harness.ts';

test('foreign Sandbox events remain auditable and idempotent, cannot hide local operations or affect live',async()=>{
 const db=await database();try{
 const owner=await identity(db,'sandbox-origin@example.test');await asUser(db,owner);const org=await createOrg(db,'Origen ficticio');await location(db,org,'Sede ficticia');
 await db.exec("reset role;select public.configure_saas_provider('sandbox','acct_1URcU7LTwBWJk28b',true);select public.configure_saas_sandbox_installation('qvwxeownfajlfqtkrdtr')");
 await asUser(db,owner);
 const op=(await db.query<{id:string;request:{installation:string}}>("select * from public.prepare_billing_operation($1,'saas_checkout',$1)",[org])).rows[0];assert.equal(op.request.installation,'qvwxeownfajlfqtkrdtr');
 const args=['acct_1URcU7LTwBWJk28b','evt_synthetic_foreign','invoice.paid','in_synthetic','local',randomUUID()];
 const run=(a=args)=>db.query('select public.record_external_sandbox_event($1,$2,$3,$4,$5,$6)',a);
 await assert.rejects(run(),/permission denied/);await db.exec('reset role;set role service_role');
 await run();await run();
 await db.exec('reset role');const events=(await db.query<{status:string;error_code:string;checkpoint:{operation:string}}>('select status,error_code,checkpoint from public.provider_events')).rows;assert.equal(events.length,1);assert.equal(events[0].status,'completed');assert.equal(events[0].error_code,'other_sandbox_installation');assert.equal(events[0].checkpoint.operation,args[5]);
 await assert.rejects(run([...args.slice(0,5),op.id]),/operation_belongs_here/);
 await assert.rejects(run([...args.slice(0,4),'qvwxeownfajlfqtkrdtr',args[5]]),/sandbox_installation_conflict/);
 await assert.rejects(run([args[0],args[1],args[2],'in_changed',args[4],args[5]]),/event_conflict/);
 await db.query("update public.provider_events set status='failed',error_code='unmapped_operation',failure_count=5,checkpoint='{\"previous_error\":\"unmapped_operation\"}'");await run();await run();
 assert.equal((await db.query<{n:number}>("select count(*)::int n from public.provider_events where status='failed'")).rows[0].n,0);
 assert.equal((await db.query<{checkpoint:{previous_error:string}}>('select checkpoint from public.provider_events')).rows[0].checkpoint.previous_error,'unmapped_operation');
 await db.exec("update private.saas_provider_policy set environment='live',account_id='acct_1URcU0L1q22tuLIq'");await assert.rejects(run(),/sandbox_installation_conflict/);
 assert.equal((await db.query<{n:number}>('select count(*)::int n from public.payments')).rows[0].n,0);
 }finally{await db.close();}
});
