import {test,expect} from '@playwright/test';

test.use({serviceWorkers:'block'});

// UI recovery only: provider and mail responses are simulated, never billed.
for(const [locale,manage,send,code,verify,confirm,renewal,received] of [
 ['es','Gestionar mi cuota','Enviar código','Código del correo','Verificar','Confirmar comunicación','Próxima renovación prevista','Baja recibida.'],
 ['en','Manage my membership','Send code','Email code','Verify','Confirm notice','Next scheduled renewal','Cancellation received.'],
 ['pt','Gerir a minha quota','Enviar código','Código do email','Verificar','Confirmar comunicação','Próxima renovação prevista','Cancelamento recebido.'],
])test(`payer cancellation remains coherent when refresh fails (${locale})`,async({page},info)=>{
 let cancelled=false,attempts=0;
 await page.route('**/api/payer',async route=>{
  const {action}=route.request().postDataJSON();
  if(action==='open')return route.fulfill({json:{reference:'a'.repeat(24),online:true,offer:{academy:'Synthetic academy',location:'Synthetic location',plan:'Synthetic monthly',amount:7500,enrolment_fee:0,enrolment_choice:'none',first_amount:7500,first_period_end:'2026-11-24',interval:'month',terms:'Synthetic terms',terms_version:'synthetic',provider:'square',state:'covered',coverage_end:'2026-11-24',cancellation_on:null,can_pay:false,can_verify:true,can_update_card:false,recipient:'Synthetic merchant',starts_on:'2026-10-24',renews:true,next_renewal_on:'2026-11-24'}}});
  if(action==='code')return route.fulfill({json:{sent:true}});
  if(action==='verify')return route.fulfill({json:{verified:true}});
  if(action==='cancel'){
   if(++attempts===1)return route.fulfill({status:503,json:{error:'operation_unavailable'}});
   cancelled=true;return route.fulfill({json:{notice:{effective_on:'2026-11-24'}}});
  }
  if(action==='offer'&&cancelled)return route.abort('internetdisconnected');
  throw new Error('Unexpected simulated action: '+action);
 });
 await page.goto(`/${locale}/pay#${'b'.repeat(64)}`);
 await expect(page.getByText(renewal,{exact:false})).toBeVisible();
 await page.getByText(manage,{exact:true}).click();await page.getByRole('button',{name:send,exact:true}).click();
 await page.getByLabel(code,{exact:true}).fill('424242');await page.getByRole('button',{name:verify,exact:true}).click();
 await page.getByRole('button',{name:confirm,exact:true}).click();
 await expect(page.getByRole('main').getByRole('alert')).toBeVisible();
 await expect(page.getByText(received,{exact:false})).toHaveCount(0);
 await expect(page.getByText(renewal,{exact:false})).toBeVisible();
 await page.getByRole('button',{name:confirm,exact:true}).click();
 await expect(page.getByText(received,{exact:false})).toBeVisible();
 await expect(page.getByRole('main').getByRole('alert')).toHaveText(locale==='es'?'Sin conexión. Inténtalo de nuevo.':locale==='en'?'Offline. Try again.':'Sem ligação. Tente novamente.');
 await expect(page.getByText(renewal,{exact:false})).toHaveCount(0);
 await expect(page.getByRole('button',{name:confirm,exact:true})).toHaveCount(0);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth)).toBe(false);
 await page.screenshot({path:info.outputPath('cancellation-offline.png'),fullPage:true});
});
