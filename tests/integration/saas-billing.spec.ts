import {test,expect} from '@playwright/test';
import type Stripe from 'stripe';
import {academy,maintenance,login} from './fixtures';
import {saasCheckout} from '../../src/lib/payments/saas-checkout';

const savedPrices=new Map(['STRIPE_PRICE_MONTH_BASE','STRIPE_PRICE_MONTH_EXTRA','STRIPE_PRICE_YEAR_BASE','STRIPE_PRICE_YEAR_EXTRA'].map(key=>[key,process.env[key]]));
test.afterEach(()=>{
 for(const [key,value] of savedPrices){if(value===undefined)delete process.env[key];else process.env[key]=value;}
});

test('Synthetic Stripe with real Auth/DB: parallel checkout retries, period replacement, 23h30 and a completed-payment race',async()=>{
 const owner=await academy();
 Object.assign(process.env,{STRIPE_PRICE_MONTH_BASE:'price_month_base',STRIPE_PRICE_MONTH_EXTRA:'price_month_extra',STRIPE_PRICE_YEAR_BASE:'price_year_base',STRIPE_PRICE_YEAR_EXTRA:'price_year_extra'});
 const sessions=new Map<string,Stripe.Checkout.Session>();let creations=0;const anchors:number[]=[];
 const stripe={customers:{create:async()=>({id:'cus_'+owner.id.replaceAll('-','')})},prices:{retrieve:async(id:string)=>({id,active:true,livemode:false,currency:'eur',unit_amount:id.includes('year')?(id.includes('extra')?29000:49000):(id.includes('extra')?2900:4900),recurring:{interval:id.includes('year')?'year':'month',interval_count:1}})},checkout:{sessions:{
  create:async(params:Stripe.Checkout.SessionCreateParams,options:Stripe.RequestOptions)=>{
   expect(params.subscription_data?.proration_behavior).toBe('none');anchors.push(params.subscription_data!.billing_cycle_anchor!);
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
 expect(new Set(anchors).size).toBe(1);
});

test('An abandoned checkout across trial expiry recovers safely when Stripe omits its error param',async()=>{
 const owner=await academy();Object.assign(process.env,{STRIPE_PRICE_MONTH_BASE:'price_month_base',STRIPE_PRICE_MONTH_EXTRA:'price_month_extra'});
 const prepared=await owner.db.rpc('prepare_billing_operation',{p_org:owner.org.id,p_kind:'saas_checkout',p_target:owner.org.id,p_interval:'month'});expect(prepared.error).toBeNull();
 maintenance(`update public.saas_accounts set trial_ends_at=now()-interval '1 minute' where organization_id='${owner.org.id}';update public.billing_operations set request=jsonb_set(request,'{free_until}',to_jsonb(floor(extract(epoch from now()-interval '1 minute'))::bigint)) where id='${prepared.data!.id}';`);
 let calls=0;
 const stripe={customers:{create:async()=>({id:'cus_'+owner.id.replaceAll('-','')})},prices:{retrieve:async(id:string)=>({id,active:true,livemode:false,currency:'eur',unit_amount:id.includes('extra')?2900:4900,recurring:{interval:'month',interval_count:1}})},checkout:{sessions:{
  create:async(params:Stripe.Checkout.SessionCreateParams)=>{calls++;if(calls===1){expect(params.subscription_data?.billing_cycle_anchor).toBeLessThan(Date.now()/1000);throw Object.assign(new Error('The `billing_cycle_anchor` cannot be before the Checkout Session creation time.'),{type:'StripeInvalidRequestError'});}expect(params.subscription_data?.billing_cycle_anchor).toBeUndefined();return{id:'cs_test_expired_anchor',customer:params.customer,metadata:params.metadata,status:'open',livemode:false,url:'https://checkout.stripe.com/c/pay/expired-anchor'};},
  list:()=>({autoPagingToArray:async()=>[]}),
 }}} as unknown as Stripe;
 expect(await saasCheckout(owner.db,owner.admin,stripe,owner.org.id,'month','http://127.0.0.1:3001')).toContain('expired-anchor');expect(calls).toBe(2);
 const operations=await owner.admin.from('billing_operations').select('id,retired_at').eq('organization_id',owner.org.id);expect(operations.error).toBeNull();expect(operations.data?.filter(o=>!o.retired_at)).toHaveLength(1);expect(operations.data?.find(o=>o.id===prepared.data!.id)?.retired_at).toBeTruthy();
});

for(const days of [14,30])test(`Expired trial with ${days} retained days: owner downloads CSV and the full export on mobile, interrupted exports recover`,async({page})=>{
 const owner=await academy();const student=crypto.randomUUID();
 expect((await owner.db.rpc('save_student',{p_org:owner.org.id,p_location:owner.location,p_id:student,p_name:'Alumno de exportación',p_discipline:'BJJ',p_grade:'Blanco',p_active:true})).error).toBeNull();
 maintenance(`update public.saas_accounts set trial_ends_at=now()-interval '1 day' where organization_id='${owner.org.id}';insert into public.trial_retention(organization_id,trial_ends_at,delete_after) values('${owner.org.id}',now()-interval '1 day',now()+interval '${days-1} days');`);
 await page.setViewportSize({width:390,height:844});await login(page,owner,owner.base+'/settings#data-export');
 await expect(page.getByText(`Después de la prueba tienes ${days} días`,{exact:false}).first()).toBeVisible();
 const csvPromise=page.waitForEvent('download');await page.getByRole('button',{name:'Alumnos en CSV',exact:true}).click();const csv=await csvPromise;
 const csvPath=await csv.path();const {readFile}=await import('node:fs/promises');expect(await readFile(csvPath!,'utf8')).toContain('Alumno de exportación');
 await page.route('**/api/organization-export?**',route=>new URL(route.request().url()).searchParams.has('table')?route.abort():route.continue());
 await page.getByRole('button',{name:'Todos los registros',exact:true}).click();await expect(page.locator('#data-export').getByRole('alert')).toContainText('No se ha completado');
 await page.unroute('**/api/organization-export?**');
 const allPromise=page.waitForEvent('download');await page.getByRole('button',{name:'Todos los registros',exact:true}).click();const all=await allPromise;
 const exported=JSON.parse(await readFile((await all.path())!,'utf8'));expect(exported.complete).toBe(true);expect(exported.data.students).toHaveLength(1);expect(exported.data.students[0].id).toBe(student);expect(exported.data.organizations[0].id).toBe(owner.org.id);
 expect(exported.data.email_outbox).toBeUndefined();expect(exported.data.square_connections).toBeUndefined();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);
 await page.locator('#data-export').scrollIntoViewIfNeeded();await page.screenshot({path:'.local/trial-retention-mobile.png'});
 await page.setViewportSize({width:1365,height:900});await page.screenshot({path:'.local/trial-retention-desktop.png'});
});

test('Checkout return does not grant access, bounds its wait and refreshes confirmed server state',async({page})=>{
 const owner=await academy();await page.clock.install();await login(page,owner,owner.base+'/settings?checkout=returned');
 await expect(page.getByRole('main').getByRole('status')).toContainText('Estamos confirmando tu suscripción');
 await expect(page.getByRole('button',{name:'Abrir contratación de prueba'})).toHaveCount(0);
 expect((await owner.db.from('saas_accounts').select('status').eq('organization_id',owner.org.id).single()).data?.status).toBe('trialing');
 await page.clock.fastForward(121000);
 await expect(page.getByRole('main').getByRole('status')).toContainText('Estamos confirmando tu suscripción');
 await page.clock.fastForward(241000);
 await expect(page.getByRole('main').getByRole('status')).toContainText('No repitas el pago');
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

test('Checkout return keeps checking through reconciliation and accepts a subscribed remaining trial',async({page})=>{
 const owner=await academy();
 maintenance(`insert into public.trial_retention(organization_id,trial_ends_at,delete_after)select organization_id,trial_ends_at,trial_ends_at+interval '14 days' from public.saas_accounts where organization_id='${owner.org.id}';`);
 await page.clock.install();await login(page,owner,owner.base+'/settings?checkout=returned');
 await expect(page.getByRole('main').getByRole('status')).toContainText('Estamos confirmando tu suscripción');
 await page.clock.fastForward(241000);
 await expect(page.getByRole('main').getByRole('status')).toContainText('Estamos confirmando tu suscripción');
 await expect(page.getByRole('button',{name:'Abrir contratación de prueba'})).toHaveCount(0);
 // Synthetic DB settlement after four minutes, not an external Stripe payment.
 maintenance(`update public.saas_accounts set status='trialing',stripe_subscription_id='sub_delayed_${owner.id.replaceAll('-','')}',seat_limit=1 where organization_id='${owner.org.id}';`);
 await page.clock.fastForward(15000);
 await expect(page.getByText('Sedes contratadas: 1',{exact:true})).toBeVisible();
 await expect.poll(()=>new URL(page.url()).searchParams.has('checkout')).toBe(false);
 await expect(page.getByText(/Activa tu suscripción antes del/)).toHaveCount(0);
 await expect(page.getByText(/Puedes contratar ahora/)).toHaveCount(0);
});
