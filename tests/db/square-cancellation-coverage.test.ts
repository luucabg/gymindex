import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID,createHash} from 'node:crypto';
import {database,identity,asUser,createOrg,location} from './harness.ts';

test('Square early cancellation preserves the entire paid period, without renewal or duplicate payments',async()=>{
 const db=await database();try{
  const owner=await identity(db,'square-boundary@example.test');await asUser(db,owner);
  const org=await createOrg(db,'Synthetic boundary');
  for(const zone of ['Europe/Madrid','Europe/Dublin']){
   await asUser(db,owner);
   const loc=await location(db,org,'Synthetic '+zone,zone),entity=randomUUID(),plan=randomUUID(),student=randomUUID(),contract=randomUUID();
   const hash=createHash('sha256').update(contract).digest('hex'),merchant='merchant-'+contract;
   await db.query("select public.save_billing_entity($1,$2,$3,'Synthetic merchant','ES')",[org,loc,entity]);
   await db.query("select public.start_square_oauth($1,$2,'es')",[entity,hash]);
   const state=(await db.query<{data:{id:string}}>('select public.consume_square_oauth($1) data',[hash])).rows[0].data;
   await db.exec('reset role;set role service_role');
   await db.query("select public.complete_square_oauth($1,$2,'ES',$3,'v1.synthetic',now()+interval '30 days')",[state.id,merchant,JSON.stringify([{id:loc,name:'Synthetic',status:'ACTIVE',currency:'EUR'}])]);
   await asUser(db,owner);await db.query('select public.assign_square_location($1,$2)',[loc,loc]);
   await db.query("select public.create_membership_plan($1,$2,$3,'Synthetic monthly',7500,'month',3000)",[org,loc,plan]);
   await db.query("select public.save_student($1,$2,$3,'Synthetic student','BJJ','White',true)",[org,loc,student]);
   await db.query("select public.create_student_contract($1,$2,$3,'Synthetic payer','payer@example.test',(now() at time zone $4)::date,'Synthetic terms','square','charge')",[contract,plan,student,zone]);
   await db.query('select public.issue_payer_link($1,$2)',[contract,hash]);
   await db.exec('reset role;set role service_role');
   const operation=(await db.query<{data:{operation:string}}>('select public.prepare_square_checkout($1,$2,true) data',[hash,contract])).rows[0].data.operation;
   const lease=(await db.query<{data:{lease:string}}>("select public.claim_square_checkout($1,$2,'v1.synthetic') data",[hash,operation])).rows[0].data.lease;
   await db.query("select public.bind_square_checkout_step($1,$2,'subscription',$3)",[operation,lease,'sub-'+contract]);
   await db.query('select public.finish_square_checkout($1,$2,true)',[operation,lease]);
   const event=(await db.query<{id:string}>('select public.ingest_square_event($1,$2,$3,$4) id',[merchant,'test-'+contract,'subscription.updated','sub-'+contract])).rows[0].id;
   const job=(await db.query<{id:string;attempts:number}>('select * from public.claim_provider_event_by_id($1)',[event])).rows[0];
   const invoice='invoice-'+contract,payment='payment-'+contract;
   await db.query("select public.bind_square_resource($1,$2,$3,'invoice',$4)",[job.id,job.attempts,contract,invoice]);
   await db.query("select public.bind_square_resource($1,$2,$3,'payment',$4)",[job.id,job.attempts,contract,payment]);
   const {start,end,providerDate}=(await db.query<{start:string;end:string;providerDate:string}>("select starts_on::text start,(starts_on+interval '1 month')::date::text as end,((starts_on+interval '1 month')::date-1)::text as \"providerDate\" from public.student_contracts where id=$1",[contract])).rows[0];
   const receipt=JSON.stringify([{id:payment,amount:10500,paid_at:new Date().toISOString()}]);
   const apply=()=>db.query("select public.apply_square_period($1,$2,$3,$4,10500,$5,$5,$6,'confirmed',false,$7)",[job.id,job.attempts,contract,invoice,start,end,receipt]);
   await apply();await apply();
   await asUser(db,owner);await db.query("select public.communicate_cancellation($1,$2,'end_of_period')",[contract,randomUUID()]);
   for(const status of ['ACTIVE','CANCELED']){
    await db.exec('reset role;set role service_role');
    await db.query('select public.apply_square_sync($1,$2,$3,$4,$5,$6)',[job.id,job.attempts,contract,status,end,providerDate]);
    const offer=(await db.query<{data:{state:string;coverage_end:string;cancellation_on:string;can_pay:boolean;renews:boolean}}>('select public.payer_offer($1) data',[hash])).rows[0].data;
    assert.equal(offer.state,'cancellation');assert.equal(offer.coverage_end,end);assert.equal(offer.cancellation_on,end);
    assert.equal(offer.renews,false);assert.equal(offer.can_pay,false);
    await asUser(db,owner);
    const position=async(offset:string)=>(await db.query<{data:{decision:string}}>("select public.student_financial_position($1,($2::date+($3::interval)) at time zone $4) data",[student,end,offset,zone])).rows[0].data;
    assert.equal((await position('-1 minute')).decision,'allowed');
    assert.notEqual((await position('0 seconds')).decision,'allowed');
    assert.equal((await db.query('select id from public.payments where due_id in(select id from public.dues where contract_id=$1)',[contract])).rows.length,1);
   }
   await db.exec('reset role;set role service_role');await db.query('select public.finish_provider_event($1,$2)',[job.id,job.attempts]);
  }
 }finally{await db.close();}
});
