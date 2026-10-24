import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID,createHash} from 'node:crypto';
import {database,identity,asUser,createOrg,location} from './harness.ts';
const digest=(s:string)=>createHash('sha256').update(s).digest('hex');
test('Square contracts isolate siblings and merchants; leases, idempotency, arrears and cancellations preserve the ledger',async()=>{
 const db=await database();try{
  // Keep the server in UTC; fixture calendar dates belong to the Madrid academy.
  await db.exec("set timezone='UTC'");
  const owner=await identity(db,'square-ledger@example.test');await asUser(db,owner);
  const org=await createOrg(db,'Square ledger team'),loc=await location(db,org,'Square Madrid'),entity=randomUUID(),plan=randomUUID();
  await db.query("select public.save_billing_entity($1,$2,$3,'Synthetic owner','ES')",[org,loc,entity]);
  await db.query("select public.start_square_oauth($1,$2,'es')",[entity,digest('ledger-oauth')]);
  const state=(await db.query<{data:{id:string}}>('select public.consume_square_oauth($1) data',[digest('ledger-oauth')])).rows[0].data;
  await db.exec('reset role;set role service_role');
  await db.query("select public.complete_square_oauth($1,'ledger-merchant','ES',$2,'v1.synthetic',now()+interval '30 days')",[state.id,JSON.stringify([{id:'ledger-location',name:'Test',status:'ACTIVE',currency:'EUR'}])]);
  await asUser(db,owner);await db.query("select public.assign_square_location($1,'ledger-location')",[loc]);
  await db.query("select public.create_membership_plan($1,$2,$3,'Monthly',12000,'month')",[org,loc,plan]);
  const contracts=[] as {id:string;student:string;hash:string;operation:string}[];
  for(let i=0;i<2;i++){
   const student=randomUUID(),id=randomUUID(),hash=digest(id);
   await db.query("select public.save_student($1,$2,$3,$4,'BJJ','White',true)",[org,loc,student,'Synthetic child '+i]);
   await db.query("select public.create_student_contract($1,$2,$3,'Same parent','parent@example.test',(now() at time zone 'Europe/Madrid')::date,'Same monthly terms','square')",[id,plan,student]);
   await db.query('select public.issue_payer_link($1,$2)',[id,hash]);
   await db.exec('reset role;set role service_role');
   const prepare=async()=> (await db.query<{data:{operation:string}}>('select public.prepare_square_checkout($1,$2,true) data',[hash,id])).rows[0].data;
   const first=await prepare();assert.equal((await prepare()).operation,first.operation);
   contracts.push({id,student,hash,operation:first.operation});await asUser(db,owner);
  }
  const [a,b]=contracts;assert.notEqual(a.operation,b.operation);
  // A previous local day must stop before accepting terms or creating an attempt.
  await asUser(db,owner);
  const pastStudent=randomUUID(),pastContract=randomUUID(),pastHash=digest(pastContract);
  await db.query("select public.save_student($1,$2,$3,'Synthetic previous local day','BJJ','White',true)",[org,loc,pastStudent]);
  await db.query("select public.create_student_contract($1,$2,$3,'Synthetic payer','past@example.test',(now() at time zone 'Europe/Madrid')::date-1,'Previous local day test','square')",[pastContract,plan,pastStudent]);
  await db.query('select public.issue_payer_link($1,$2)',[pastContract,pastHash]);
  await db.exec('reset role;set role service_role');
  const pastBinding=(await db.query('select * from public.square_contracts where contract_id=$1',[pastContract])).rows;
  await assert.rejects(db.query('select public.prepare_square_checkout($1,$2,true)',[pastHash,pastContract]),/contract_start_expired/);
  assert.equal((await db.query('select id from public.payer_checkout_attempts where contract_id=$1',[pastContract])).rows.length,0);
  assert.deepEqual((await db.query('select * from public.square_contracts where contract_id=$1',[pastContract])).rows,pastBinding);
  assert.equal((await db.query<{terms_accepted_at:null}>('select terms_accepted_at from public.student_contracts where id=$1',[pastContract])).rows[0].terms_accepted_at,null);
  // Preflight failure is atomic: no operation, attempt or accepted terms remain.
  await db.exec('reset role');
  const preflightStudent=randomUUID(),preflightContract=randomUUID(),preflightHash=digest(preflightContract);
  await asUser(db,owner);
  await db.query("select public.save_student($1,$2,$3,'Synthetic inbox test','BJJ','White',true)",[org,loc,preflightStudent]);
  await db.query("select public.create_student_contract($1,$2,$3,'Synthetic payer','owner@example.org',(now() at time zone 'Europe/Madrid')::date,'Sandbox inbox contract','square')",[preflightContract,plan,preflightStudent]);
  await db.query('select public.issue_payer_link($1,$2)',[preflightContract,preflightHash]);
  await assert.rejects(db.query('select public.prepare_square_checkout($1,$2,true,$3)',[preflightHash,preflightContract,['owner@example.org']]),/permission denied/);
  await db.exec('reset role;set role service_role');
  await assert.rejects(db.query('select public.prepare_square_checkout($1,$2,true)',[preflightHash,preflightContract]),/synthetic_payer_required/);
  assert.equal((await db.query('select id from public.payer_checkout_attempts where contract_id=$1',[preflightContract])).rows.length,0);
  await db.query('select public.prepare_square_checkout($1,$2,true,$3)',[preflightHash,preflightContract,['owner@example.org']]);
  await db.exec('reset role;set role service_role');
  await assert.rejects(db.query("select public.claim_square_checkout($1,$2,'v1.source')",[b.hash,a.operation]),/checkout_not_allowed/);
  const claim=(await db.query<{data:{lease:string}}>("select public.claim_square_checkout($1,$2,'v1.source') data",[a.hash,a.operation])).rows[0].data;
  await assert.rejects(db.query("select public.claim_square_checkout($1,$2,'v1.other')",[a.hash,a.operation]),/confirmation_pending/);
  await assert.rejects(db.query("select public.bind_square_checkout_step($1,$2,'subscription','wrong')",[a.operation,randomUUID()]),/stale_checkout/);
  await db.query("select public.bind_square_checkout_step($1,$2,'subscription','sub-a')",[a.operation,claim.lease]);
  await db.query('select public.finish_square_checkout($1,$2,true)',[a.operation,claim.lease]);
  const other=(await db.query<{data:{lease:string}}>("select public.claim_square_checkout($1,$2,'v1.source') data",[b.hash,b.operation])).rows[0].data;
  await assert.rejects(db.query("select public.bind_square_checkout_step($1,$2,'subscription','sub-a')",[b.operation,other.lease]),/square_resource_conflict/);
  await db.query("select public.bind_square_checkout_step($1,$2,'subscription','sub-b')",[b.operation,other.lease]);
  await db.query('select public.finish_square_checkout($1,$2,true)',[b.operation,other.lease]);
  const job=(await db.query<{id:string;attempts:number}>('select * from public.claim_provider_event_for(\'square\')')).rows[0];assert.ok(job);
  // Historical ledger fixture, intentionally bypassing normal user writes in this isolated DB.
  await db.exec('reset role');await db.query("update public.student_contracts set starts_on=(date_trunc('month',(now() at time zone 'Europe/Madrid')::date)-interval '3 months')::date where id=$1",[a.id]);await db.exec('set role service_role');
  for(let i=0;i<4;i++){
   const invoice='invoice-'+i;await db.query("select public.bind_square_resource($1,$2,$3,'invoice',$4)",[job.id,job.attempts,a.id,invoice]);
   if(i===3)await db.query("select public.bind_square_resource($1,$2,$3,'payment','payment-current')",[job.id,job.attempts,a.id]);
   const apply=()=>db.query("select public.apply_square_period($1,$2,$3,$4,12000,(date_trunc('month',(now() at time zone 'Europe/Madrid')::date)+($5-3)*interval '1 month')::date,(date_trunc('month',(now() at time zone 'Europe/Madrid')::date)+($5-3)*interval '1 month')::date,(date_trunc('month',(now() at time zone 'Europe/Madrid')::date)+($5-2)*interval '1 month')::date,$6,false,$7)",[job.id,job.attempts,a.id,invoice,i,i===3?'confirmed':'failed',JSON.stringify(i===3?[{id:'payment-current',amount:12000,paid_at:new Date().toISOString()}]:[])]);
   await apply();await apply();
  }
  await db.query("select public.apply_square_sync($1,$2,$3,'ACTIVE',null)",[job.id,job.attempts,a.id]);
  await asUser(db,owner);let position=(await db.query<{data:{overdue_amount:number;decision:string}}>('select public.student_financial_position($1) data',[a.student])).rows[0].data;
  assert.equal(position.overdue_amount,36000);assert.equal(position.decision,'allowed');
  const another=randomUUID(),anotherHash=digest(another);
  // A previous cancelled contract can retain paid coverage while a replacement is unpaid.
  await db.exec('reset role');await db.query("update public.student_contracts set status='cancelled' where id=$1",[a.id]);await asUser(db,owner);
  await db.query("select public.create_student_contract($1,$2,$3,'Same parent','parent@example.test',(now() at time zone 'Europe/Madrid')::date,'Additional contract terms','square')",[another,plan,a.student]);
  await db.query('select public.issue_payer_link($1,$2)',[another,anotherHash]);
  await db.exec('reset role;set role service_role');
  const offer=async(hash:string)=>(await db.query<{data:{state:string;can_pay:boolean}}>('select public.payer_offer($1) data',[hash])).rows[0].data;
  assert.equal((await offer(a.hash)).state,'covered');
  assert.equal((await offer(anotherHash)).state,'unconfirmed');assert.equal((await offer(anotherHash)).can_pay,true);
  await asUser(db,owner);
  await db.query("select public.communicate_cancellation($1,$2,'end_of_period')",[a.id,randomUUID()]);
  position=(await db.query<{data:{overdue_amount:number;decision:string}}>('select public.student_financial_position($1) data',[a.student])).rows[0].data;assert.equal(position.overdue_amount,36000);
  await db.exec('reset role;set role service_role');
  await db.query("select public.apply_square_adjustment($1,$2,'ledger-merchant','payment-current','dispute-current',12000,'dispute','open')",[job.id,job.attempts]);
  await asUser(db,owner);position=(await db.query<{data:{overdue_amount:number;decision:string}}>('select public.student_financial_position($1) data',[a.student])).rows[0].data;
  assert.equal(position.overdue_amount,48000);assert.notEqual(position.decision,'allowed');
  assert.equal((await db.query('select id from public.payments')).rows.length,1);
  const once=randomUUID(),oneContract=randomUUID(),oneHash=digest(oneContract),oneStudent=randomUUID();
  await db.query("select public.save_student($1,$2,$3,'Synthetic decline','BJJ','White',true)",[org,loc,oneStudent]);
  await db.query("select public.create_membership_plan($1,$2,$3,'One month',12000,'once')",[org,loc,once]);
  await db.query("select public.create_student_contract($1,$2,$3,'Same parent','parent@example.test',(now() at time zone 'Europe/Madrid')::date,'One month contract terms','square')",[oneContract,once,oneStudent]);
  await db.query('select public.issue_payer_link($1,$2)',[oneContract,oneHash]);
  await db.exec('reset role;set role service_role');
  const prepareOne=async()=>(await db.query<{data:{operation:string}}>('select public.prepare_square_checkout($1,$2,false) data',[oneHash,oneContract])).rows[0].data;
  const attempt=await prepareOne();
  const lease=(await db.query<{data:{lease:string}}>("select public.claim_square_checkout($1,$2,'v1.synthetic') data",[oneHash,attempt.operation])).rows[0].data.lease;
  await db.query("select public.bind_square_checkout_step($1,$2,'order','declined-order')",[attempt.operation,lease]);
  await db.query("select public.finish_square_checkout($1,$2,false,'square_card_declined')",[attempt.operation,lease]);
  const retry=await prepareOne();assert.notEqual(retry.operation,attempt.operation);
  assert.equal((await db.query<{order_id:string|null}>('select order_id from public.square_contracts where contract_id=$1',[oneContract])).rows[0].order_id,null);
  assert.equal((await db.query("select external_id from public.square_resource_links where external_id='declined-order'")).rows.length,1);
  await db.query('select public.finish_provider_event($1,$2)',[job.id,job.attempts]);
  const foreignEvent=(await db.query<{id:string}>("select public.ingest_square_event('ledger-merchant','external-test','subscription.updated','external-sub') id")).rows[0].id;
  const foreign=(await db.query<{id:string;attempts:number}>('select * from public.claim_provider_event_by_id($1)',[foreignEvent])).rows[0];
  const classify=async(contract:string,customer='external-customer',resource='external-sub')=>(await db.query<{v:boolean}>("select public.record_square_external_event($1,$2,$3,$4,'subscription',$5) v",[foreign.id,foreign.attempts,contract,customer,resource])).rows[0].v;
  assert.equal(await classify(a.id),false,'known contract with late binding must retry');
  assert.equal(await classify(randomUUID(),'external-customer','sub-a'),false,'known resource must not be discarded');
  await db.exec('reset role');await db.query("update public.square_contracts set customer_id='known-customer' where contract_id=$1",[a.id]);await db.exec('set role service_role');
  assert.equal(await classify(randomUUID(),'known-customer'),false);
  const externalContract=randomUUID();assert.equal(await classify(externalContract),true);
  await db.query('select public.finish_provider_event($1,$2)',[foreign.id,foreign.attempts]);
  const evidence=(await db.query<{status:string;checkpoint:{disposition:string;contract:string}}>('select status,checkpoint from public.provider_events where id=$1',[foreign.id])).rows[0];
  assert.equal(evidence.status,'completed');assert.deepEqual(evidence.checkpoint.contract,externalContract);assert.equal(evidence.checkpoint.disposition,'external_contract');
  await assert.rejects(classify(randomUUID()),/stale/);
  await asUser(db,owner);await assert.rejects(classify(randomUUID()),/permission denied/);
 }finally{await db.close();}
});
