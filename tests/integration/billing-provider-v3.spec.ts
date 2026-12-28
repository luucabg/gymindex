import {test,expect} from '@playwright/test';
import {randomUUID,createHash} from 'node:crypto';
import type Stripe from 'stripe';
import {academy} from './fixtures';
import {reconcileEvent} from '../../src/lib/payments/reconcile';

// Real local PostgreSQL/Auth with explicitly synthetic Stripe responses. No provider HTTP calls.
test('Synthetic Stripe contract with real DB: historical arrears, duplicate/reordered events, lost webhook, disputes and external cancellation',async()=>{
 const a=await academy(),student=randomUUID(),entity=randomUUID(),plan=randomUUID(),contract=randomUUID(),account=`acct_synthetic${student.replaceAll('-','')}`;
 const rpc=async(name:string,args:Record<string,unknown>,system=false)=>{const r=await(system?a.admin:a.db).rpc(name,args);expect(r.error).toBeNull();return r.data;};
 await rpc('save_student',{p_org:a.org.id,p_location:a.location,p_id:student,p_name:'Proveedor sintético',p_discipline:'BJJ',p_grade:'Blanco',p_active:true});
 await rpc('save_billing_entity',{p_org:a.org.id,p_location:a.location,p_id:entity,p_name:'Entidad sintética proveedor',p_country:'ES'});
 await rpc('create_plan',{p_org:a.org.id,p_location:a.location,p_id:plan,p_name:'Mensualidad proveedor',p_amount:12000});await rpc('bind_payment_connection',{p_entity:entity,p_account:account,p_enabled:true,p_submitted:true},true);
 await rpc('create_student_contract',{p_id:contract,p_plan:plan,p_student:student,p_payer_name:'Tutor sintético',p_payer_email:'payer@example.test',p_start:'2026-01-01',p_terms:'Condiciones sintéticas aceptadas',p_provider:'stripe'});
 const hash=createHash('sha256').update(randomUUID()).digest('hex');await rpc('issue_payer_link',{p_contract:contract,p_hash:hash});
 const op=await rpc('claim_payer_checkout',{p_hash:hash,p_terms_version:contract,p_recurring:true},true);expect((await rpc('claim_payer_checkout',{p_hash:hash,p_terms_version:contract,p_recurring:true},true)).operation_id).toBe(op.operation_id);
 await rpc('bind_contract_customer',{p_contract:contract,p_account:account,p_customer:'cus_synthetic'},true);
 const now=new Date(),boundary=(offset:number)=>Math.floor(Date.UTC(now.getUTCFullYear(),now.getUTCMonth()+offset,1)/1000);
 const invoices=Array.from({length:4},(_,i)=>({id:`in_synthetic_${i}`,livemode:false,currency:'eur',status:i===3?'paid':'open',attempted:i!==3,amount_due:12000,created:boundary(i-3),due_date:boundary(i-3),lines:{has_more:false,data:[{amount:12000,period:{start:boundary(i-3),end:boundary(i-2)},parent:{subscription_item_details:{proration:false}}}]}}));
 let canceled=false,disputed=false;
 const stripe={subscriptions:{retrieve:async()=>({id:`sub_${contract}`,livemode:false,metadata:{gymindex_operation:op.operation_id},status:canceled?'canceled':'active',customer:'cus_synthetic',latest_invoice:{status:'paid'},cancel_at:null,cancel_at_period_end:false,ended_at:canceled?boundary(1):null,items:{has_more:false,data:[{quantity:1,current_period_end:boundary(1),price:{unit_amount:12000,currency:'eur',recurring:{interval:'month',interval_count:1}}}]}})},invoices:{list:()=>({autoPagingToArray:async()=>invoices})},invoicePayments:{list:async({invoice,status}:{invoice:string;status:string})=>({has_more:false,data:status==='paid'&&invoice==='in_synthetic_3'?[{payment:{payment_intent:`pi_${contract}`},amount_paid:12000,currency:'eur',livemode:false,created:boundary(0),status_transitions:{paid_at:boundary(0)}}]:[]})},refunds:{list:async()=>({data:[],has_more:false})},disputes:{list:async()=>({data:disputed?[{id:`dp_${contract}`,payment_intent:`pi_${contract}`,amount:12000,currency:'eur',livemode:false,status:'needs_response'}]:[],has_more:false})}} as unknown as Stripe;
 const run=async(id:string)=>{
  const event=await rpc('ingest_stripe_event',{p_account:account,p_platform:'acct_platform',p_event:id,p_type:'customer.subscription.updated',p_object:`sub_${contract}`},true);
  expect(await rpc('ingest_stripe_event',{p_account:account,p_platform:'acct_platform',p_event:id,p_type:'customer.subscription.updated',p_object:`sub_${contract}`},true)).toBe(event);
  const jobs=await rpc('claim_provider_event_by_id',{p_id:event},true);let job=jobs.find((j:{id:string})=>j.id===event);expect(job).toBeTruthy();
  if(id.startsWith('evt_initial_')){
   expect(await reconcileEvent(a.admin,stripe,'acct_platform',job,Date.now()-1)).toBe(false);
   expect((await a.admin.from('provider_events').select('status,failure_count').eq('id',event).single()).data).toEqual({status:'pending',failure_count:0});
   await new Promise(resolve=>setTimeout(resolve,5100));job=(await rpc('claim_provider_event_by_id',{p_id:event},true)).find((j:{id:string})=>j.id===event);expect(job).toBeTruthy();
  }
  await reconcileEvent(a.admin,stripe,'acct_platform',job);await rpc('finish_provider_event',{p_id:event,p_attempt:job.attempts},true);
 };
 await run(`evt_initial_${contract}`);let position=await rpc('student_financial_position',{p_student:student});expect(position.overdue_amount).toBe(36000);expect(position.decision).toBe('allowed');expect(position.sync_stale).toBe(false);
 disputed=true;await run(`evt_periodic_recovery_${contract}`);position=await rpc('student_financial_position',{p_student:student});expect(position.overdue_amount).toBe(48000);expect(position.financial_state).toBe('disputed');expect(position.decision).not.toBe('allowed');
 disputed=false;canceled=true;await run(`evt_external_cancel_${contract}`);
 const snapshot=await a.db.from('student_contracts').select('renews,cancellation_received_at,cancellation_effective_on').eq('id',contract).single();expect(snapshot.data?.renews).toBe(false);expect(snapshot.data?.cancellation_received_at).toBeTruthy();
 await run(`evt_older_delivered_late_${contract}`);expect((await a.db.from('dues').select('id').eq('contract_id',contract)).data).toHaveLength(4);expect((await a.db.from('payments').select('id').eq('account_id',account)).data).toHaveLength(1);
});

test('Synthetic Stripe response: cancellation expires an open checkout before confirming contract closure',async()=>{
 const a=await academy(),student=randomUUID(),plan=randomUUID(),contract=randomUUID(),entity=randomUUID(),account=`acct_synthetic${student.replaceAll('-','')}`;
 const rpc=async(name:string,args:Record<string,unknown>,system=false)=>{const r=await(system?a.admin:a.db).rpc(name,args);expect(r.error).toBeNull();return r.data;};
 await rpc('save_student',{p_org:a.org.id,p_location:a.location,p_id:student,p_name:'Baja antes de contratar',p_discipline:'BJJ',p_grade:'Blanco',p_active:true});
 await rpc('save_billing_entity',{p_org:a.org.id,p_location:a.location,p_id:entity,p_name:'Entidad sintética',p_country:'ES'});
 await rpc('create_plan',{p_org:a.org.id,p_location:a.location,p_id:plan,p_name:'Mensualidad',p_amount:12000});
 await rpc('bind_payment_connection',{p_entity:entity,p_account:account,p_enabled:true,p_submitted:true},true);
 const create=async(id:string)=>rpc('create_student_contract',{p_id:id,p_plan:plan,p_student:student,p_payer_name:'Pagador sintético',p_payer_email:'payer@example.test',p_start:'2026-01-01',p_terms:'Condiciones sintéticas aceptadas',p_provider:'stripe'});
 const unused=randomUUID();await create(unused);await rpc('communicate_cancellation',{p_contract:unused,p_id:randomUUID(),p_kind:'immediate'});
 expect((await a.db.from('student_contracts').select('status,cancellation_sync_pending').eq('id',unused).single()).data).toEqual({status:'cancelled',cancellation_sync_pending:false});
 await create(contract);
 const hash=createHash('sha256').update(randomUUID()).digest('hex');await rpc('issue_payer_link',{p_contract:contract,p_hash:hash});
 const op=await rpc('claim_payer_checkout',{p_hash:hash,p_terms_version:contract,p_recurring:true},true),session=`cs_test_${contract}`;
 await rpc('finish_payer_checkout',{p_operation:op.operation_id,p_external:session,p_status:'open'},true);
 await rpc('communicate_cancellation',{p_contract:contract,p_id:randomUUID(),p_kind:'immediate'});
 expect((await a.db.from('student_contracts').select('cancellation_sync_pending').eq('id',contract).single()).data?.cancellation_sync_pending).toBe(true);
 const refused=await a.admin.rpc('claim_payer_checkout',{p_hash:hash,p_terms_version:contract,p_recurring:true});expect(refused.error).toBeTruthy();
 let expired=0;
 const stripe={checkout:{sessions:{retrieve:async()=>({id:session,livemode:false,status:'open',metadata:{gymindex_operation:op.operation_id}}),expire:async(id:string,_args:unknown,options:{stripeAccount:string})=>{expect(id).toBe(session);expect(options.stripeAccount).toBe(account);expired++;return{id:session,livemode:false,status:'expired',metadata:{gymindex_operation:op.operation_id}};}}}} as unknown as Stripe;
 const event=await rpc('ingest_stripe_event',{p_account:account,p_platform:'acct_platform',p_event:`evt_cancel_${contract}`,p_type:'checkout.session.expired',p_object:session},true);
 const jobs=await rpc('claim_provider_event_by_id',{p_id:event},true),job=jobs.find((j:{id:string})=>j.id===event);expect(job).toBeTruthy();
 expect(await reconcileEvent(a.admin,stripe,'acct_platform',job)).toBe(true);await rpc('finish_provider_event',{p_id:event,p_attempt:job.attempts},true);
 expect(expired).toBe(1);expect((await a.db.from('student_contracts').select('status,cancellation_sync_pending').eq('id',contract).single()).data).toEqual({status:'cancelled',cancellation_sync_pending:false});
 expect((await a.db.from('dues').select('id').eq('contract_id',contract)).data).toEqual([]);
});
