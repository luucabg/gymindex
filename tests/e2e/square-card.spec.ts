import {test,expect} from '@playwright/test';

test.use({serviceWorkers:'block'});

// UI contracts with a simulated SDK and API. No tokenisation or charge reaches Square.
for(const monthly of [true,false])test(`Square Sandbox card remains explicit and preserves ${monthly?'STORE':'CHARGE'} intent`,async({page},info)=>{
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 let submitted=0,confirmed=false;
 await page.route('https://sandbox.web.squarecdn.com/v1/square.js',route=>route.fulfill({contentType:'application/javascript',body:`window.Square={payments:(application,location)=>({setLocale:async()=>{},card:async()=>({attach:async el=>{el.textContent='Formulario simulado de tarjeta';},destroy:async()=>{},tokenize:async options=>{window.squareTestOptions={application,location,...options};return {status:'OK',token:'cnon:synthetic-source'};}})})};`}));
 await page.route('**/api/payer',async route=>{
  const data=route.request().postDataJSON();
  if(data.action==='open'||data.action==='offer')return route.fulfill({json:{reference:'a'.repeat(24),online:true,offer:{academy:'Academia ficticia',location:'Sede de prueba',plan:'Cuota ficticia',amount:7500,enrolment_fee:0,enrolment_choice:'none',first_amount:7500,first_period_end:'2026-11-24',interval:monthly?'month':'once',terms:'Condiciones ficticias para la prueba de interfaz.',terms_version:'synthetic',provider:'square',state:confirmed?'covered':'unconfirmed',coverage_end:confirmed?'2026-11-24':null,cancellation_on:null,can_pay:!confirmed,can_verify:false,can_update_card:false,recipient:'Titular ficticio',starts_on:'2026-10-24',renews:monthly,next_renewal_on:null}}});
  if(data.action==='square_prepare'){
   expect(data.accepted).toBe(true);expect(data.recurring).toBe(monthly);
   return route.fulfill({json:{square:{environment:'sandbox',applicationId:'sandbox-sq0idb-synthetic',location:'location',operation:'operation',intent:monthly?'STORE':'CHARGE',amount:7500}}});
  }
  if(data.action==='square_charge'){
   submitted++;expect(data.operation).toBe('operation');expect(data.source).toBe('cnon:synthetic-source');confirmed=true;
   return route.fulfill({json:{pending:true}});
  }
  throw Error('Unexpected simulated action: '+data.action);
 });
 await page.goto('/es/pay#'+'b'.repeat(64));
 await expect(page.getByRole('checkbox')).toHaveCount(monthly?3:1);
 for(const label of await page.locator('label.checkbox-label').all()){
  const checkbox=label.getByRole('checkbox');await expect(checkbox).not.toBeChecked();
  const layout=await label.evaluate(element=>{const input=element.querySelector('input')!.getBoundingClientRect(),text=Array.from(element.childNodes).find(node=>node.nodeType===Node.TEXT_NODE&&node.textContent?.trim())!;const range=document.createRange();range.selectNodeContents(text);const line=range.getClientRects()[0];return{width:input.width,height:input.height,labelHeight:element.getBoundingClientRect().height,gap:line.left-input.right,offset:Math.abs(line.top-input.top)};});
  expect(layout.width).toBeGreaterThanOrEqual(20);expect(layout.height).toBeGreaterThanOrEqual(20);expect(layout.labelHeight).toBeGreaterThanOrEqual(44);expect(layout.gap).toBeGreaterThanOrEqual(8);expect(layout.offset).toBeLessThan(8);
  await label.click();await expect(checkbox).toBeChecked();await label.click();await expect(checkbox).not.toBeChecked();
 }
 for(const checkbox of await page.getByRole('checkbox').all())await checkbox.check();
 await page.getByRole('button',{name:'Continuar al pago seguro',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Tarjeta de prueba',exact:true})).toBeVisible();
 const confirm=page.getByRole('button',{name:'Confirmar cuota con esta tarjeta',exact:true});await expect(confirm).toBeEnabled();
 await page.screenshot({path:info.outputPath('square-card.png'),fullPage:true});
 await confirm.click();await expect(page.getByText('Solicitud enviada.',{exact:false})).toBeVisible();
 expect(await page.evaluate(()=> (window as unknown as {squareTestOptions:{intent:string;amount?:string}}).squareTestOptions)).toMatchObject(monthly?{intent:'STORE'}:{intent:'CHARGE',amount:'75.00',currencyCode:'EUR'});
 expect(submitted).toBe(1);await expect(confirm).toHaveCount(0);
 await page.getByRole('button',{name:'Actualizar estado',exact:true}).click();
 await expect(page.getByText('Acceso autorizado para el período actual.',{exact:true})).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth)).toBe(false);expect(errors).toEqual([]);
});

for(const [locale,manage,send,code,verify,update,save,declined,updated]of [
 ['es','Gestionar mi cuota','Enviar código','Código del correo','Verificar','Actualizar tarjeta','Guardar nueva tarjeta','Conservamos la anterior.','Tarjeta actualizada.'],
 ['en','Manage my membership','Send code','Email code','Verify','Update card','Save new card','Your previous card is unchanged.','Card updated.'],
 ['pt','Gerir a minha quota','Enviar código','Código do email','Verificar','Atualizar cartão','Guardar novo cartão','O anterior mantém-se.','Cartão atualizado.'],
])test(`replacement verification can retry without another identity email (${locale})`,async({page},info)=>{
 let codes=0,updates=0;const sources:string[]=[];
 await page.setViewportSize({width:320,height:844});
 await page.route('https://sandbox.web.squarecdn.com/v1/square.js',route=>route.fulfill({contentType:'application/javascript',body:`window.squareTokens=0;window.Square={payments:()=>({setLocale:async()=>{},card:async()=>({attach:async el=>{el.textContent='Synthetic secure form';},destroy:async()=>{},tokenize:async()=>({status:'OK',token:'cnon:synthetic-'+(++window.squareTokens)})})})};`}));
 await page.route('**/api/payer',async route=>{
  const data=route.request().postDataJSON();
  if(data.action==='open')return route.fulfill({json:{reference:'a'.repeat(24),online:true,offer:{academy:'Synthetic academy',location:'Synthetic location',plan:'Synthetic monthly',amount:7500,enrolment_fee:0,enrolment_choice:'none',first_amount:7500,first_period_end:'2026-11-27',interval:'month',terms:'Synthetic terms',terms_version:'synthetic',provider:'square',state:'covered',coverage_end:'2026-11-27',cancellation_on:null,can_pay:false,can_verify:true,can_update_card:true,recipient:'Synthetic owner',starts_on:'2026-10-27',renews:true,next_renewal_on:'2026-11-27'}}});
  if(data.action==='code'){codes++;return route.fulfill({json:{sent:true}});}
  if(data.action==='verify')return route.fulfill({json:{verified:true}});
  if(data.action==='square_card_prepare')return route.fulfill({json:{square:{environment:'sandbox',applicationId:'sandbox-synthetic',location:'synthetic',operation:'synthetic-change'}}});
  if(data.action==='square_card_update'){sources.push(data.source);expect(data.accepted).toBe(true);updates++;return updates===1?route.fulfill({status:400,json:{error:'card_declined'}}):route.fulfill({json:{updated:true}});}
  throw Error('Unexpected simulated action '+data.action);
 });
 await page.goto('/'+locale+'/pay#'+'b'.repeat(64));await page.getByText(manage,{exact:true}).click();await page.getByRole('button',{name:send,exact:true}).click();await page.getByLabel(code,{exact:true}).fill('424242');await page.getByRole('button',{name:verify,exact:true}).click();
 for(let attempt=0;attempt<2;attempt++){
  await page.getByRole('button',{name:update,exact:true}).click();const consent=page.locator('.checkbox-label input');await expect(consent).not.toBeChecked();await expect(page.getByRole('button',{name:save,exact:true})).toBeDisabled();await consent.check();await page.getByRole('button',{name:save,exact:true}).click();
  if(attempt===0){await expect(page.getByRole('main').getByRole('alert')).toContainText(declined);await expect(page.getByRole('button',{name:save,exact:true})).toHaveCount(0);await page.screenshot({path:info.outputPath('card-change-declined.png'),fullPage:true});}
 }
 await expect(page.getByText(updated,{exact:false})).toBeVisible();expect(codes).toBe(1);expect(updates).toBe(2);expect(new Set(sources).size).toBe(2);expect(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth)).toBe(false);await page.screenshot({path:info.outputPath('card-change-recovered.png'),fullPage:true});
});
