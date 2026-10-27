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
