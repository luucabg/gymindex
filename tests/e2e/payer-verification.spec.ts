import {test,expect} from '@playwright/test';

test.use({serviceWorkers:'block'});
// Simulated SDK/API responses verify UI recovery, not external card processing.
for(const [locale,manage,send,code,verify,update,save,expired,complete,updated] of [
 ['es','Gestionar mi cuota','Enviar código','Código del correo','Verificar','Actualizar tarjeta','Guardar nueva tarjeta','La verificación ha caducado.','Para cambiar otra tarjeta, solicita un nuevo código.','Tarjeta actualizada.'],
 ['en','Manage my membership','Send code','Email code','Verify','Update card','Save new card','Verification expired.','To change another card, request a new code.','Card updated.'],
 ['pt','Gerir a minha quota','Enviar código','Código do email','Verificar','Atualizar cartão','Guardar novo cartão','A verificação expirou.','Para alterar outro cartão, peça um novo código.','Cartão atualizado.'],
])test(`payer can recover expired verification and change a second card (${locale})`,async({page},info)=>{
 let codes=0,updates=0,completed=false;
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 await page.setViewportSize({width:320,height:844});
 await page.route('https://sandbox.web.squarecdn.com/v1/square.js',route=>route.fulfill({contentType:'application/javascript',body:`window.Square={payments:()=>({setLocale:async()=>{},card:async()=>({attach:async el=>{el.textContent='Synthetic card';},destroy:async()=>{},tokenize:async()=>({status:'OK',token:'cnon:synthetic'})})})};`}));
 await page.route('**/api/payer',async route=>{
  const {action}=route.request().postDataJSON();
  if(action==='open')return route.fulfill({json:{reference:'a'.repeat(24),online:true,offer:{academy:'Synthetic academy',location:'Synthetic location',plan:'Synthetic monthly',amount:7500,enrolment_fee:0,enrolment_choice:'none',first_amount:7500,first_period_end:'2026-11-28',interval:'month',terms:'Synthetic terms',terms_version:'synthetic',provider:'square',state:'covered',coverage_end:'2026-11-28',can_pay:false,can_verify:true,can_update_card:true,recipient:'Synthetic owner',starts_on:'2026-10-28',renews:true,next_renewal_on:'2026-11-28'}}});
  if(action==='code'){codes++;completed=false;return route.fulfill({json:{sent:true}});}
  if(action==='verify')return route.fulfill({json:{verified:true}});
  if(action==='square_card_prepare')return completed?route.fulfill({status:400,json:{error:'card_change_complete'}}):route.fulfill({json:{square:{environment:'sandbox',applicationId:'sandbox-synthetic',location:'synthetic',operation:'synthetic-'+codes}}});
  if(action==='square_card_update'){updates++;if(codes===1)return route.fulfill({status:400,json:{error:'verification_required'}});completed=true;return route.fulfill({json:{updated:true}});}
  throw Error('Unexpected simulated action '+action);
 });
 await page.goto('/'+locale+'/pay#'+'b'.repeat(64));await page.getByText(manage,{exact:true}).click();
 const identify=async()=>{await page.getByRole('button',{name:send,exact:true}).click();await page.getByLabel(code,{exact:true}).fill('424242');await page.getByRole('button',{name:verify,exact:true}).click();};
 const change=async()=>{await page.getByRole('button',{name:update,exact:true}).click();await page.locator('.checkbox-label input').check();await page.getByRole('button',{name:save,exact:true}).click();};
 await identify();await change();await expect(page.getByRole('main').getByRole('alert')).toContainText(expired);
 await expect(page.getByRole('button',{name:send,exact:true})).toBeVisible();await expect(page.getByRole('button',{name:save,exact:true})).toHaveCount(0);expect(codes).toBe(1);
 await page.screenshot({path:info.outputPath('verification-expired.png'),fullPage:true});
 await identify();await change();await expect(page.getByText(updated,{exact:false})).toBeVisible();
 await page.getByRole('button',{name:update,exact:true}).click();await expect(page.getByRole('main').getByRole('alert')).toHaveText(complete);await expect(page.getByText(updated,{exact:false})).toHaveCount(0);expect(updates).toBe(2);expect(codes).toBe(2);
 await identify();await change();await expect(page.getByText(updated,{exact:false})).toBeVisible();expect(updates).toBe(3);expect(codes).toBe(3);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);expect(errors).toEqual([]);await page.screenshot({path:info.outputPath('second-card-updated.png'),fullPage:true});
});
