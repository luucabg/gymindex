import {test,expect} from '@playwright/test';
import type Stripe from 'stripe';
import {academy,maintenance,login} from './fixtures';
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

test('Checkout return does not grant access, bounds its wait and refreshes confirmed server state',async({page})=>{
 const owner=await academy();await page.clock.install();await login(page,owner,owner.base+'/settings?checkout=returned');
 await expect(page.getByRole('status')).toContainText('Estamos confirmando tu suscripción');
 await expect(page.getByRole('button',{name:'Abrir contratación de prueba'})).toHaveCount(0);
 expect((await owner.db.from('saas_accounts').select('status').eq('organization_id',owner.org.id).single()).data?.status).toBe('trialing');
 await page.clock.fastForward(121000);
 await expect(page.getByRole('status')).toContainText('Estamos confirmando tu suscripción');
 await page.clock.fastForward(241000);
 await expect(page.getByRole('status')).toContainText('No repitas el pago');
 // Polling has stopped. Drain its final request before changing the DB so this
 // assertion exercises the manual retry rather than a response already in flight.
 await page.waitForLoadState('networkidle');
 // Synthetic settlement only. Real Stripe delivery is verified separately in Sandbox.
 maintenance(`update public.saas_accounts set status='active',stripe_subscription_id='sub_return_${owner.id.replaceAll('-','')}',seat_limit=1 where organization_id='${owner.org.id}';`);
 await page.getByRole('button',{name:'Comprobar estado',exact:true}).click();
 await expect(page.getByText('Sedes contratadas: 1',{exact:true})).toBeVisible();
 await expect.poll(()=>new URL(page.url()).searchParams.has('checkout')).toBe(false);
 await expect(page.getByRole('button',{name:'Gestionar suscripción y facturas'})).toBeVisible();
});

test('Checkout return keeps checking through the five-minute hosted reconciliation window',async({page})=>{
 const owner=await academy();await page.clock.install();await login(page,owner,owner.base+'/settings?checkout=returned');
 await expect(page.getByRole('status')).toContainText('Estamos confirmando tu suscripción');
 await page.clock.fastForward(241000);
 await expect(page.getByRole('status')).toContainText('Estamos confirmando tu suscripción');
 await expect(page.getByRole('button',{name:'Abrir contratación de prueba'})).toHaveCount(0);
 // Synthetic DB settlement after four minutes, not an external Stripe payment.
 maintenance(`update public.saas_accounts set status='active',stripe_subscription_id='sub_delayed_${owner.id.replaceAll('-','')}',seat_limit=1 where organization_id='${owner.org.id}';`);
 await page.clock.fastForward(15000);
 await expect(page.getByText('Sedes contratadas: 1',{exact:true})).toBeVisible();
 await expect.poll(()=>new URL(page.url()).searchParams.has('checkout')).toBe(false);
});
