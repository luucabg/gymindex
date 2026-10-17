import {test,expect} from '@playwright/test';
import type Stripe from 'stripe';
import {academy,maintenance} from './fixtures';
import {saasCheckout} from '../../src/lib/payments/saas-checkout';

test('Synthetic Stripe with real Auth/DB: parallel checkout retries, period replacement, 23h30 and a completed-payment race',async()=>{
 const owner=await academy();
 Object.assign(process.env,{STRIPE_PRICE_MONTH_BASE:'price_month_base',STRIPE_PRICE_MONTH_EXTRA:'price_month_extra',STRIPE_PRICE_YEAR_BASE:'price_year_base',STRIPE_PRICE_YEAR_EXTRA:'price_year_extra'});
 const sessions=new Map<string,Stripe.Checkout.Session>();let creations=0;
 const stripe={customers:{create:async()=>({id:'cus_'+owner.id.replaceAll('-','')})},prices:{retrieve:async(id:string)=>({id,active:true,livemode:false,currency:'eur',unit_amount:id.includes('year')?(id.includes('extra')?29000:49000):(id.includes('extra')?2900:4900),recurring:{interval:id.includes('year')?'year':'month',interval_count:1}})},checkout:{sessions:{
  create:async(params:Stripe.Checkout.SessionCreateParams,options:Stripe.RequestOptions)=>{
   const key=options.idempotencyKey!;let session=sessions.get(key);if(!session){creations++;session={id:`cs_test_${creations}`,metadata:params.metadata,customer:params.customer,status:'open',livemode:false,url:`https://checkout.stripe.com/c/pay/${creations}`} as unknown as Stripe.Checkout.Session;sessions.set(key,session);}return session;
  },retrieve:async(id:string)=>[...sessions.values()].find(s=>s.id===id)!,expire:async(id:string)=>{const session=[...sessions.values()].find(s=>s.id===id)!;session.status='expired';session.url=null;return session;},
 }}} as unknown as Stripe;
 const start=(period:string)=>saasCheckout(owner.db,owner.admin,stripe,owner.org.id,period,'http://127.0.0.1:3001');
 const [first,retry]=await Promise.all([start('month'),start('month')]);expect(first).toBe(retry);expect(creations).toBe(1);
 const annual=await start('year');expect(annual).not.toBe(first);expect(creations).toBe(2);expect([...sessions.values()].filter(s=>s.status==='open')).toHaveLength(1);
 maintenance(`update public.billing_operations set created_at=now()-interval '23 hours 30 minutes' where organization_id='${owner.org.id}' and retired_at is null;`);
 expect(await start('year')).toBe(annual);expect(creations).toBe(2);
 [...sessions.values()].find(s=>s.status==='open')!.status='complete';
 await expect(start('month')).rejects.toThrow('confirmation_pending');expect(creations).toBe(2);
});
