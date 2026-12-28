import {test,expect} from '@playwright/test';

test('private student links preserve the intended screen, filter and language after a sign-in prompt',async({page})=>{
 const academy='aaf67ef4-94ef-4208-a7cb-80fd61405f80';
 const paths=['/es/training','/en/training/account','/pt/training/sharing','/es/training/attendance?academy='+academy+'&page=2'];
 for(const next of paths){
  await page.goto(next);
  await page.waitForURL(url=>url.pathname===next.slice(0,3)+'/login');
  expect(new URL(page.url()).searchParams.get('next')).toBe(next);
  await expect(page.locator('input[name=next]').first()).toHaveValue(next);
 }
 await page.locator('a[hreflang="pt"]').first().click();
 await page.waitForURL(url=>url.pathname==='/pt/login');
 expect(new URL(page.url()).searchParams.get('next')).toBe(paths[3].replace('/es/','/pt/'));
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

test('an incomplete invitation provides a way back and never exposes a confirmation form',async({page})=>{
 await page.goto('/es/student-invite');
 await expect(page.getByRole('main').getByRole('alert')).toContainText('Pide una nueva invitación');
 await expect(page.locator('input[name=confirmed]')).toHaveCount(0);
 const back=page.getByRole('link',{name:'Ir a mi área de alumno'});
 await expect(back).toHaveAttribute('href','/es/training');
 await back.focus();await page.keyboard.press('Enter');
 await page.waitForURL(url=>url.pathname==='/es/login');
 expect(new URL(page.url()).searchParams.get('next')).toBe('/es/training');
});

test('no student export is attached when the browser is signed out',async({request})=>{
 const response=await request.get('/api/student-history');
 expect([401,503]).toContain(response.status());
 expect(response.headers()['cache-control']).toContain('no-store');
 expect(response.headers()['content-disposition']).toBeUndefined();
 expect((await response.json()).error).toBe(response.status()===401?'unauthorized':'service_unavailable');
});
