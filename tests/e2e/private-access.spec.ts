import {test,expect} from '@playwright/test';
test('Unauthenticated private routes return to login without rendering academy data',async({page})=>{
 for(const route of ['/es/app','/es/app/o/unknown/students','/es/platform']){
  await page.goto(route);await expect(page).toHaveURL(/\/es\/login/);await expect(page.getByRole('heading',{name:'Entrar',exact:true})).toBeVisible();
 }
 await expect(page.locator('body')).toHaveJSProperty('scrollWidth',await page.evaluate(()=>document.documentElement.clientWidth));
});
test('Expired auth links explain recovery and invitation destination survives language changes',async({page})=>{
 await page.goto('/es/auth/confirm?next=%2Fes%2Finvite%3Ftoken%3Dsynthetic');
 await expect(page.locator('.auth-panel').getByRole('alert')).toContainText('El enlace ha caducado');
 await page.getByRole('link',{name:'PT',exact:true}).click();
 await expect(page).toHaveURL(/\/pt\/login/);
 expect(new URL(page.url()).searchParams.get('next')).toBe('/pt/invite?token=synthetic');
 await expect(page.locator('.auth-panel').getByRole('alert')).toContainText('expirou');
 await expect(page.getByRole('heading',{level:1})).toBeVisible();
});
test('Confirmation help is secondary, keyboard accessible and translated',async({page})=>{
 const languages=[['es','¿No has recibido el correo de confirmación?'],['en','Didn’t receive your confirmation email?'],['pt','Não recebeu o email de confirmação?']] as const;
 for(const [locale,label] of languages){
  await page.goto(`/${locale}/login`);
  const help=page.locator('.auth-help'),email=help.locator('input[type="email"]');
  await expect(email).toBeHidden();
  await expect(page.locator('#password-hint')).toHaveCount(0);
  await expect(page.locator('main')).not.toContainText(/Entorno de desarrollo|Development environment|Ambiente de desenvolvimento/);
  await expect(help.locator('summary')).toHaveText(label);
  await help.locator('summary').focus();await page.keyboard.press('Enter');
  const unavailable=page.locator('.auth-panel > .form-message[role="status"]');
  if(await unavailable.count()){
   await expect(page.locator('.auth-panel > form input[type="email"]')).toBeDisabled();
   await expect(email).toHaveCount(0);
   const retry=help.getByRole('link');
   await page.keyboard.press('Tab');await expect(retry).toBeFocused();
   await expect(retry).toHaveAttribute('href',`/${locale}/login?next=${encodeURIComponent('/'+locale+'/app')}`);
  }else{
   await expect(email).toBeVisible();await expect(email).toBeEnabled();
   await page.keyboard.press('Tab');await expect(email).toBeFocused();
   await expect(email).toHaveAttribute('autocomplete','email');
  }
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await help.locator('summary').focus();await page.keyboard.press('Enter');await expect(email).toBeHidden();
 }
});
test('Malformed auth URLs and invitations provide a usable path forward',async({page})=>{
 const errors:string[]=[];page.on('pageerror',error=>errors.push(error.name));
 for(const mode of ['login','register','forgot-password']){
  await page.goto(`/es/${mode}?next=/es/app&next=/es/platform`);
  await expect(page.locator('.auth-panel h1')).toBeVisible();
  await expect(page.locator('.auth-panel>form input[name="next"]')).toHaveValue('/es/app');
  await page.getByRole('link',{name:'PT',exact:true}).click();
  await expect.poll(()=>new URL(page.url()).searchParams.getAll('next')).toEqual(['/pt/app']);
 }
 for(const locale of ['es','en','pt']){
  await page.goto(`/${locale}/auth/verify?token_hash=incomplete&type=email&next=/${locale}/invite?token=synthetic`);
  await expect.poll(()=>new URL(page.url()).pathname).toBe(`/${locale}/login`);
  await expect(page.locator('.auth-panel').getByRole('alert')).toBeVisible();
  expect(new URL(page.url()).searchParams.get('next')).toBe(`/${locale}/invite?token=synthetic`);
  await page.goto(`/${locale}/invite?token=invalid&token=duplicate`);
  await expect(page.locator('main h1')).toBeVisible();
  await expect(page.locator(`a[href="/${locale}/login"]`)).toBeVisible();
 }
 expect(errors).toEqual([]);
});
test('Private APIs fail closed without a session or configured provider',async({request})=>{
 const report=await request.get('/api/reports?org=unknown&kind=payments');expect([401,503]).toContain(report.status());
 const reserve=await request.post('/api/files/reserve',{headers:{Origin:'https://untrusted.example'},data:{size:100}});expect(reserve.status()).toBe(403);
 const webhook=await request.post('/api/stripe/webhook',{data:{livemode:true}});expect([400,503]).toContain(webhook.status());
});
