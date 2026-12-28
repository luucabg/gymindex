import {test,expect} from '@playwright/test';
import {LEGAL_VERSION} from '../../src/content/legal/version';

test('country guidance stays in context, with no commercial offer in Russia',async({page},info)=>{
 if(info.project.name==='mobile')await page.setViewportSize({width:320,height:844});
 await page.goto('/es');
 await page.locator('footer').getByRole('link',{name:'Derechos por país'}).click();
 const picker=page.getByLabel('País',{exact:true});
 for(const [country,lang] of [['ES','es'],['BR','pt-BR'],['GE','ka'],['RU','ru']]){
  await picker.selectOption(country);
  await page.getByRole('button',{name:'Consultar'}).click();
  await expect(page.locator('section[lang]')).toHaveAttribute('lang',lang);
  await expect(picker).toHaveValue(country);
  await expect(page.locator('#rights a[href^="mailto:"]')).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  if(country==='RU'){
   await expect(page.locator('main')).toContainText('Contratación no disponible');
   await expect(page.locator('main')).not.toContainText(/Stripe|Square|EUR|€|siete días/);
   await expect(page.locator('#withdrawal')).toHaveCount(0);
  }else{
   await expect(page.locator('#withdrawal a')).toHaveAttribute('href',/mailto:.*&body=/);
   await expect(page.locator('main')).toContainText('EUR');
  }
 }
 await page.getByRole('link',{name:'EN',exact:true}).click();
 await expect(page.locator('section[lang=ru]')).toBeVisible();
 await expect(page.locator('.legal-status')).toContainText('Subscriptions unavailable');
 await page.getByRole('link',{name:'Privacy',exact:true}).click();
 await expect(page).toHaveURL(/legal\/privacy\?country=RU/);
 await page.getByRole('link',{name:'Subscriptions by country'}).click();
 await expect(picker.or(page.getByLabel('Country',{exact:true}))).toHaveValue('RU');
});

test('the active agreement and the earlier student and academy texts remain distinct',async({page})=>{
 const version=LEGAL_VERSION.split('-').reverse().join('/');
 await page.goto('/es/legal/terms?version='+LEGAL_VERSION);
 await expect(page.locator('main')).toContainText(version);
 await expect(page.locator('main')).toContainText('España y Georgia');
 await page.locator('.legal-archive summary').focus();
 await page.keyboard.press('Enter');
 await page.getByRole('link',{name:'31/10/2026'}).click();
 await expect(page.locator('main')).not.toContainText('España y Georgia');
 await expect(page.locator('.legal-related a[href*="/processing"]')).toHaveAttribute('href','/es/legal/processing?version=2026-10-31');
 await page.getByRole('link',{name:'PT',exact:true}).click();
 await expect(page).toHaveURL(/pt\/legal\/terms\?version=2026-10-31/);
 await page.goto('/es/register?next=/es/training');
 const link=page.getByRole('link',{name:'condiciones del área de alumno'});
 await expect(link).toHaveAttribute('href','/es/student-terms?version='+LEGAL_VERSION);
 await page.goto((await link.getAttribute('href'))!);
 await expect(page.locator('main')).toContainText(version);
 await page.getByRole('link',{name:'Versión anterior'}).click();
 await expect(page.locator('main')).toContainText('19/10/2026');
 await expect(page.locator('main')).not.toContainText('Al registrarte guardamos');
});
