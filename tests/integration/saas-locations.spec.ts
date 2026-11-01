import {test,expect} from '@playwright/test';
import {randomUUID} from 'node:crypto';
import {academy,identity,login,maintenance} from './fixtures';
import {sandboxStripe,saasPrices} from '../../src/lib/payments/stripe';
import {reconcileEvent} from '../../src/lib/payments/reconcile';

// Real provider requests, exclusively in the dedicated Sandbox. No real cards.
async function subscribed(interval:'month'|'year',discounted=false,partial=false){
 const a=await academy(),{stripe,platform}=await sandboxStripe();
 expect(platform).toBe('acct_1URcU7LTwBWJk28b');
 maintenance(`update public.saas_accounts set trial_ends_at=now()-interval '1 day' where organization_id='${a.org.id}'`);
 const op=await a.db.rpc('prepare_billing_operation',{p_org:a.org.id,p_kind:'saas_checkout',p_target:a.org.id,p_interval:interval});expect(op.error).toBeNull();
 const prices=await saasPrices(stripe,interval);
 const customer=await stripe.customers.create({name:'Fictional location expansion test',email:a.email,metadata:{gymindex_organization:a.org.id}});
 const pm=await stripe.paymentMethods.attach('pm_card_visa',{customer:customer.id});
 const coupon=discounted?await stripe.coupons.create({percent_off:100,duration:'forever',name:'Fictional expansion test'}):undefined;
 const sub=await stripe.subscriptions.create({customer:customer.id,default_payment_method:pm.id,items:[{price:prices.base,quantity:1}],metadata:{gymindex_operation:op.data!.id,gymindex_installation:'local'},...(coupon?{discounts:[{coupon:coupon.id}]}:{}),...(partial?{billing_cycle_anchor:Math.floor(Date.now()/1000)+14*86400,proration_behavior:'create_prorations' as const}:{})});expect(sub.livemode).toBe(false);expect(sub.status).toBe('active');expect(sub.metadata.gymindex_installation).toBe('local');
 expect((await a.admin.rpc('bind_saas_customer',{p_org:a.org.id,p_customer:customer.id})).error).toBeNull();
 const event=await a.admin.rpc('ingest_stripe_event',{p_account:platform,p_platform:platform,p_event:`evt_fixture_${randomUUID()}`,p_type:'customer.subscription.updated',p_object:sub.id});expect(event.error).toBeNull();
 const jobs=await a.admin.rpc('claim_provider_event_by_id',{p_id:event.data!});expect(jobs.error).toBeNull();
 await reconcileEvent(a.admin,stripe,platform,jobs.data![0]);
 expect((await a.admin.rpc('finish_provider_event',{p_id:event.data!,p_attempt:jobs.data![0].attempts,p_error:null})).error).toBeNull();
 return{...a,stripe,sub,customer,coupon,cleanup:async()=>{await stripe.subscriptions.cancel(sub.id,{invoice_now:false,prorate:false});await stripe.customers.del(customer.id);if(coupon)await stripe.coupons.del(coupon.id);}};
}

for(const scenario of [{interval:'month' as const,discounted:false,partial:false},{interval:'year' as const,discounted:false,partial:false},{interval:'month' as const,discounted:true,partial:false},{interval:'month' as const,discounted:false,partial:true}]){
 test(`Owner adds a location with a real ${scenario.interval} Sandbox quote${scenario.discounted?' and 100% discount':''}${scenario.partial?' with 14 days remaining':''}`,async({page},info)=>{
  const a=await subscribed(scenario.interval,scenario.discounted,scenario.partial);
  try{
   const invoicesBefore=await a.stripe.invoices.list({customer:a.customer.id});
   await login(page,a,`${a.base}/team`);
   if(scenario.interval==='month'&&!scenario.discounted&&!scenario.partial){
    for(const [language,title,button] of [['en','Add another location','Review amount before confirming'],['pt','Adicionar outro local','Ver valor antes de confirmar']]){
     await page.goto(a.base.replace('/es/',`/${language}/`)+'/team');await expect(page.getByRole('heading',{name:title,exact:true})).toBeVisible();await expect(page.getByRole('button',{name:button})).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await page.screenshot({path:info.outputPath(`offer-${language}.png`),animations:'disabled'});
    }
    await page.goto(a.base+'/team');
   }
   const expansion=page.getByRole('region',{name:'Añadir sedes a la suscripción'});
   await expect(expansion.getByRole('heading',{name:'Añadir otra sede'})).toBeVisible();
   await expect(expansion.getByLabel('¿Cuántas sedes quieres añadir?')).toHaveValue('2');
   if(scenario.interval==='month'&&!scenario.discounted&&!scenario.partial){
    await expansion.getByLabel('¿Cuántas sedes quieres añadir?').selectOption('3');await expansion.getByRole('button',{name:'Ver importe antes de confirmar'}).click();await expansion.getByRole('button',{name:'Volver',exact:true}).click();await expect(expansion.getByLabel('¿Cuántas sedes quieres añadir?')).toHaveValue('3');await expansion.getByLabel('¿Cuántas sedes quieres añadir?').selectOption('2');
   }
   await expansion.getByRole('button',{name:'Ver importe antes de confirmar'}).click();
   await expect(expansion.getByText('A pagar hoy',{exact:true})).toBeVisible();
   const quote=(await a.db.from('saas_changes').select('*').eq('organization_id',a.org.id).eq('status','quoted').single()).data!;
   if(scenario.discounted)expect(quote.quote_amount).toBe(0);
   else{expect(quote.quote_amount).toBeGreaterThan(0);expect(quote.quote_amount).toBeLessThanOrEqual(scenario.interval==='month'?2900:29000);if(scenario.partial)expect(quote.quote_amount).toBeLessThan(2900);}
   expect((await a.stripe.invoices.list({customer:a.customer.id})).data.length).toBe(invoicesBefore.data.length);
   await expect(expansion).not.toContainText('Impuestos aparte');
   await expect(expansion.getByRole('heading',{name:'Revisa la ampliación'})).toBeFocused();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   await expansion.scrollIntoViewIfNeeded();await page.screenshot({path:info.outputPath('quote.png'),animations:'disabled',fullPage:true});
   await expansion.getByRole('button',{name:'Volver',exact:true}).click();await expect(expansion.getByLabel('¿Cuántas sedes quieres añadir?')).toHaveValue('2');
   await expansion.getByRole('button',{name:'Ver importe antes de confirmar'}).click();
   await expansion.getByRole('button',{name:/Confirmar y pagar/}).click();
   await expect(page.getByRole('link',{name:'Añadir sede 2',exact:true})).toBeVisible();
   expect((await a.db.from('saas_accounts').select('seat_limit').eq('organization_id',a.org.id).single()).data?.seat_limit).toBe(2);
   const updated=await a.stripe.subscriptions.retrieve(a.sub.id);expect(updated.billing_cycle_anchor).toBe(a.sub.billing_cycle_anchor);expect(updated.items.data.reduce((n,i)=>n+(i.quantity||0),0)).toBe(2);
   expect((await a.stripe.subscriptions.list({customer:a.customer.id})).data.length).toBe(1);
   await page.reload();const after=await a.stripe.invoices.list({customer:a.customer.id});expect(after.data.length).toBe(invoicesBefore.data.length+1);expect(after.data[0].amount_paid).toBe(quote.quote_amount);expect(after.data[0].parent?.subscription_details?.metadata?.gymindex_installation).toBe('local');
   await page.getByRole('link',{name:'Añadir sede 2',exact:true}).click();await page.getByLabel('Nombre de la sede',{exact:true}).fill('Segunda sede ficticia');await page.getByRole('button',{name:'Guardar sede 2',exact:true}).click();
   await expect(page.locator('.location-list')).toContainText('Segunda sede ficticia');await page.reload();await expect(page.locator('.location-list')).toContainText('Segunda sede ficticia');
   expect((await a.db.from('locations').select('id').eq('organization_id',a.org.id)).data).toHaveLength(2);
   await page.screenshot({path:info.outputPath('saved.png'),animations:'disabled',fullPage:true});
  }finally{await a.cleanup();}
 });
}

test('An administrator cannot buy capacity but can set up included trial locations',async({page},info)=>{
 const a=await academy(),admin=await identity();
 maintenance(`insert into public.organization_memberships(organization_id,user_id,role,status) values('${a.org.id}','${admin.id}','admin','active');update public.saas_accounts set seat_limit=1 where organization_id='${a.org.id}';`);
 await login(page,admin,a.base+'/team');await expect(page.getByText('El propietario del equipo puede contratar otra sede. Puedes editar las sedes actuales.')).toBeVisible();await expect(page.getByRole('button',{name:'Ver importe antes de confirmar'})).toHaveCount(0);
 expect((await admin.db.rpc('prepare_saas_change',{p_org:a.org.id,p_seats:2})).error).not.toBeNull();
 maintenance(`update public.saas_accounts set seat_limit=10 where organization_id='${a.org.id}'`);
 await page.goto(a.base+'/team');await expect(page.locator('.location-trial-pricing')).toContainText('29 €/mes');await page.getByRole('link',{name:'Añadir sede 2',exact:true}).click();await expect(page.getByRole('heading',{name:'Añadir sede 2',exact:true})).toBeVisible();
 await page.screenshot({path:info.outputPath('included-location.png'),fullPage:true,animations:'disabled'});
});

test('Additional card verification keeps the existing location active without a duplicate invoice',async({page},info)=>{
 const a=await subscribed('month');
 try{
  const pm=await a.stripe.paymentMethods.attach('pm_card_threeDSecure2Required',{customer:a.customer.id});await a.stripe.subscriptions.update(a.sub.id,{default_payment_method:pm.id});
  await login(page,a,a.base+'/team');const expansion=page.getByRole('region',{name:'Añadir sedes a la suscripción'});
  await expansion.getByRole('button',{name:'Ver importe antes de confirmar'}).click();await expansion.getByRole('button',{name:/Confirmar y pagar/}).click();
  await expect(expansion.getByRole('link',{name:'Completar pago en Stripe'})).toHaveAttribute('href',/^https:\/\/invoice\.stripe\.com\//);
  const sub=await a.stripe.subscriptions.retrieve(a.sub.id),invoice=sub.latest_invoice;expect(sub.pending_update).not.toBeNull();
  await expansion.getByRole('button',{name:'Comprobar si ya está activa'}).click();await expect(expansion.getByRole('button',{name:'Comprobar si ya está activa'})).toBeEnabled();
  await expect(expansion.getByRole('button',{name:/Confirmar y pagar/})).toHaveCount(0);
  expect((await a.stripe.subscriptions.retrieve(a.sub.id)).latest_invoice).toBe(invoice);
  const account=(await a.db.from('saas_accounts').select('status,seat_limit').eq('organization_id',a.org.id).single()).data;expect(account).toEqual({status:'active',seat_limit:1});
  await expansion.scrollIntoViewIfNeeded();await page.screenshot({path:info.outputPath('verification-required.png'),animations:'disabled'});
 }finally{await a.cleanup();}
});

test('Settings keeps the same single-column quote layout as Team, including on mobile',async({page},info)=>{
 const a=await subscribed('month',true);
 try{
  await login(page,a,a.base+'/settings#subscription');const panel=page.getByRole('region',{name:'Añadir sedes a la suscripción'});
  await panel.getByRole('button',{name:'Ver importe antes de confirmar'}).click();await expect(panel.getByText('A pagar hoy',{exact:true})).toBeVisible();
  const rows=panel.locator('.saas-quote>div'),first=await rows.nth(0).boundingBox(),second=await rows.nth(1).boundingBox();expect(first).not.toBeNull();expect(second).not.toBeNull();expect(second!.y).toBeGreaterThanOrEqual(first!.y+first!.height);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await panel.getByRole('button',{name:/Confirmar y pagar/}).scrollIntoViewIfNeeded();await expect(panel.getByRole('button',{name:/Confirmar y pagar/})).toBeInViewport();await panel.getByRole('button',{name:/Confirmar y pagar/}).evaluate(el=>el.scrollIntoView({block:'end',behavior:'instant'}));await expect.poll(()=>panel.getByRole('button',{name:/Confirmar y pagar/}).evaluate(el=>{const r=el.getBoundingClientRect();return el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));})).toBe(true);await page.screenshot({path:info.outputPath('settings-quote.png'),animations:'disabled'});
  await panel.getByRole('button',{name:'Volver',exact:true}).click();await expect(panel.getByLabel('¿Cuántas sedes quieres añadir?')).toHaveValue('2');
  await panel.getByRole('button',{name:'Ver importe antes de confirmar'}).click();await panel.getByRole('button',{name:/Confirmar y pagar/}).click();await expect(panel.getByRole('link',{name:'Poner nombre a la nueva sede'})).toBeVisible();await page.screenshot({path:info.outputPath('settings-confirmed.png'),animations:'disabled'});
 }finally{await a.cleanup();}
});
