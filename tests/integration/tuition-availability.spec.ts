import {test,expect} from '@playwright/test';
import {randomUUID} from 'node:crypto';
import {academy,login,maintenance} from './fixtures';

// This separate scenario exercises the closed payment release, without provider keys.
test('A mapped Square location does not ask for reassignment while payments are disabled',async({page},info)=>{
 if(process.env.TUITION_PAYMENTS_PROVIDER!=='disabled')throw new Error('Run this scenario with --payments-disabled.');
 const a=await academy(),entity=randomUUID(),squareLocation='synthetic-'+entity;
 expect((await a.db.rpc('save_billing_entity',{p_org:a.org.id,p_location:a.location,p_id:entity,p_name:'Titular ficticio',p_country:'ES'})).error).toBeNull();
 maintenance(`insert into public.square_connections(billing_entity_id,organization_id,merchant_id,country,locations,expires_at) values('${entity}','${a.org.id}','synthetic-${entity}','ES','[{"id":"${squareLocation}","name":"Local ficticio","currency":"EUR","status":"ACTIVE"}]',now()+interval '30 days');`);
 try{
  expect((await a.db.rpc('assign_square_location',{p_location:a.location,p_square_location:squareLocation})).error).toBeNull();
  await login(page,a,`${a.base}/payments?setup=collections&billing_entity=${entity}`);
  const square=page.locator('#collection-settings').getByRole('region',{name:'Square',exact:true});
  await expect(square.locator('.status-pill')).toHaveText('Cobros no habilitados');
  await expect(square).not.toContainText('Falta asignar sede');
  await expect(square.getByRole('button',{name:'Usar para nuevas cuotas',exact:true})).toHaveCount(0);
  await expect(square.getByRole('button',{name:/Conectar Square/})).toHaveCount(0);
  await expect(page.locator('#collection-settings .tuition-manual').getByRole('button',{name:'Usar para nuevas cuotas',exact:true})).toBeEnabled();
  expect((await a.db.from('square_location_assignments').select('square_location_id').eq('location_id',a.location).single()).data?.square_location_id).toBe(squareLocation);
  for(const [locale,label] of [['en','Payments not enabled'],['pt','Cobranças não ativadas']]){
   await page.goto(`/${locale}/app/o/${a.org.slug}/payments?setup=collections&billing_entity=${entity}`);
   await expect(square.locator('.status-pill')).toHaveText(label);
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  }
  await page.screenshot({path:info.outputPath('square-payments-disabled.png'),fullPage:true,animations:'disabled'});
 }finally{
  maintenance(`update public.square_connections set status='disconnected' where billing_entity_id='${entity}' and merchant_id='synthetic-${entity}' and not exists(select 1 from private.square_credentials where billing_entity_id='${entity}');`);
 }
});
