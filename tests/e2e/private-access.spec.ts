import {test,expect} from '@playwright/test';
test('Unauthenticated private routes return to login without rendering academy data',async({page})=>{
 for(const route of ['/es/app','/es/app/o/unknown/students','/es/platform']){
  await page.goto(route);await expect(page).toHaveURL(/\/es\/login/);await expect(page.getByRole('heading',{name:'Entrar',exact:true})).toBeVisible();
 }
 await expect(page.locator('body')).toHaveJSProperty('scrollWidth',await page.evaluate(()=>document.documentElement.clientWidth));
});
test('Expired auth links explain recovery and invitation destination survives language changes',async({page})=>{
 await page.goto('/es/login?link=expired&next=%2Fes%2Finvite%3Ftoken%3Dsynthetic');
 await expect(page.locator('.auth-panel').getByRole('alert')).toContainText('El enlace ha caducado');
 await page.getByRole('link',{name:'PT',exact:true}).click();
 await expect(page).toHaveURL(/\/pt\/login/);
 expect(new URL(page.url()).searchParams.get('next')).toBe('/pt/invite?token=synthetic');
 await expect(page.getByRole('heading',{level:1})).toBeVisible();
});
test('Private APIs fail closed without a session or configured provider',async({request})=>{
 const report=await request.get('/api/reports?org=unknown&kind=payments');expect([401,503]).toContain(report.status());
 const reserve=await request.post('/api/files/reserve',{headers:{Origin:'https://untrusted.example'},data:{size:100}});expect(reserve.status()).toBe(403);
 const webhook=await request.post('/api/stripe/webhook',{data:{livemode:true}});expect([400,503]).toContain(webhook.status());
});
