import test from 'node:test';
import assert from 'node:assert/strict';
import {freePeriod} from '../src/lib/payments/saas-trial.ts';
import {billingTemplate} from '../src/lib/mail/template.ts';
import {reconcileEvent} from '../src/lib/payments/reconcile.ts';
import type {SaasTerms} from '../src/lib/payments/stripe.ts';
import type Stripe from 'stripe';
import type {SupabaseClient} from '@supabase/supabase-js';
import type {Database} from '../src/lib/db/database.types.ts';

test('Own-account profile updates do not create billing failures or alter a connected account',async()=>{
 const db={from:()=>{const query={select:()=>query,eq:()=>query,single:async()=>({data:{status:'processing',attempts:1,locked_at:new Date().toISOString()}})};return query;}} as unknown as SupabaseClient<Database>;
 const job={id:'event',environment:'sandbox',account_id:'platform',event_type:'account.updated',object_id:'platform',attempts:1,checkpoint:{}} as Database['public']['Tables']['provider_events']['Row'];
 assert.equal(await reconcileEvent(db,{} as Stripe,'platform',job),true);
 await assert.rejects(reconcileEvent(db,{} as Stripe,'platform',{...job,object_id:'another_account'}),/invalid_account_event/);
});

test('Billing anchor preserves exact remaining time, including less than 48 hours, without prorated charges',()=>{
 for(const hours of [168,48,24,1]){const end=Math.ceil(Date.now()/1000)+hours*3600;assert.deepEqual(freePeriod(end),{billing_cycle_anchor:end,proration_behavior:'none'});}
 assert.deepEqual(freePeriod(undefined),{});assert.throws(()=>freePeriod(-1));
 // Old retries retain identical provider parameters for idempotency recovery.
 assert.equal(freePeriod(1000).billing_cycle_anchor,1000);
});

test('Reconciliation accepts a free initial period without an invoice, but never hides a charge or an unpaid renewal',async(t)=>{
 const keys=['STRIPE_PRICE_MONTH_BASE','STRIPE_PRICE_MONTH_EXTRA'] as const;
 const original=keys.map(key=>process.env[key]);keys.forEach((key,i)=>{process.env[key]=i?'price_extra':'price_base';});
 t.after(()=>keys.forEach((key,i)=>{if(original[i]===undefined)delete process.env[key];else process.env[key]=original[i];}));
 const now=Math.floor(Date.now()/1000),end=now+3600,applied:string[]=[];
 const operation={id:'operation',kind:'saas_checkout',organization_id:'organization',request:{interval:'month',seats:1,free_until:end},saas_terms:null as SaasTerms|null,saas_terms_required:false};
 const sub={id:'sub_test',customer:'cus_test',livemode:false,status:'active',metadata:{gymindex_operation:operation.id},billing_cycle_anchor:end,latest_invoice:null as null|{amount_due:number;status:string},items:{has_more:false,data:[{price:{id:'price_base'},quantity:1,current_period_start:now,current_period_end:end}]}};
 const db={from:(table:string)=>{const query={select:()=>query,eq:()=>query,single:async()=>({error:null,data:table==='provider_events'?{status:'processing',attempts:1,locked_at:new Date().toISOString()}:operation})};return query;},rpc:async(_name:string,args:{p_status:string})=>{applied.push(args.p_status);return{error:null};}} as unknown as SupabaseClient<Database>;
 const stripe={subscriptions:{retrieve:async()=>sub},prices:{retrieve:async(id:string)=>({livemode:false,active:true,currency:'eur',unit_amount:id==='price_base'?4900:2900,recurring:{interval:'month',interval_count:1}})}} as unknown as Stripe;
 const job={id:'event',environment:'sandbox',account_id:'platform',event_type:'customer.subscription.updated',object_id:sub.id,attempts:1,checkpoint:{}} as Database['public']['Tables']['provider_events']['Row'];
 await reconcileEvent(db,stripe,'platform',job);assert.equal(applied.pop(),'trialing');
 sub.billing_cycle_anchor++;await assert.rejects(reconcileEvent(db,stripe,'platform',job),/invalid_trial_invoice/);sub.billing_cycle_anchor=end;
 sub.latest_invoice={amount_due:4900,status:'paid'};await assert.rejects(reconcileEvent(db,stripe,'platform',job),/invalid_trial_invoice/);
 sub.items.data[0].current_period_start=end;sub.items.data[0].current_period_end=end+30*86400;
 await reconcileEvent(db,stripe,'platform',job);assert.equal(applied.pop(),'active');
 sub.latest_invoice.status='open';await reconcileEvent(db,stripe,'platform',job);assert.equal(applied.pop(),'past_due');
 operation.saas_terms_required=true;
 operation.saas_terms={base:'price_base',additional:'price_extra',baseAmount:4900,additionalAmount:2900,version:'launch-eur-2026',interval:'month',currency:'eur',seats:1,automaticTax:false,locationLimit:10,studentsPerLocation:500,protectedUntil:null};
 process.env.STRIPE_PRICE_MONTH_BASE='price_new_base';process.env.STRIPE_PRICE_MONTH_EXTRA='price_new_extra';
 sub.latest_invoice.status='paid';await reconcileEvent(db,stripe,'platform',job);assert.equal(applied.pop(),'active');
 sub.items.data[0].price.id='price_new_base';await assert.rejects(reconcileEvent(db,stripe,'platform',job),/invalid_subscription_price/);
});
test('Retention notices have real dates, settings link, logo and safely escaped names in all languages',()=>{
 for(const locale of ['es','en','pt']){
  const mail=billingTemplate('trial_notice',{locale,academy:'<script>Academy</script>',slug:'0123456789abcdef',stage:'final',timezone:'Europe/Madrid',trial_ends_at:'2026-10-20T10:00:00Z',delete_after:'2026-11-03T10:00:00Z'},'https://staging.gymindex.app');
  assert.match(mail.text,/14/);assert.match(mail.text,/2026/);assert.match(mail.html,/email-signature.png/);assert.ok(!mail.html.includes('<script>'));assert.ok(mail.text.includes('/'+locale+'/app/o/0123456789abcdef/settings#data-export'));
 }
});
