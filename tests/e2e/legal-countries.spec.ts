import {test,expect} from '@playwright/test';
import {LEGAL_VERSION,legalVersionLabel} from '../../src/content/legal/version';

test('market guide stays in context across languages, documents and keyboard navigation',async({page},info)=>{
 if(info.project.name==='mobile')await page.setViewportSize({width:320,height:844});
 await page.goto('/es');
 await page.locator('footer').getByRole('link',{name:'Derechos por país'}).click();
 const picker=page.getByLabel('País',{exact:true});
 await expect(picker.locator('option')).toHaveCount(34);
 await expect(picker.locator('option[value=RU]')).toHaveCount(0);
 for(const [country,lang] of [['ES','es'],['BR','pt-BR'],['GE','ka'],['AT','de'],['AR','es'],['CO','es'],['MX','es']]){
  await picker.selectOption(country);
  await page.getByRole('button',{name:'Consultar'}).click();
  await expect(page).toHaveURL(new RegExp('country='+country));
  await expect(page.locator('section[lang]')).toHaveAttribute('lang',lang);
  await expect(picker).toHaveValue(country);
  await expect(page.locator('#rights a[href^="mailto:"]')).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await expect(page.locator('#withdrawal a')).toHaveAttribute('href',/mailto:.*&body=/);
  await expect(page.locator('main')).toContainText('EUR');
  await expect(page.locator('#biometrics')).toBeVisible();
 }
 await page.screenshot({path:info.outputPath('market.png'),scale:'css'});
 await page.getByRole('link',{name:'EN',exact:true}).click();
 await expect(page.locator('section[lang=es]')).toBeVisible();
 await expect(page.locator('.legal-status')).toContainText('Mexico');
 await page.getByRole('link',{name:'Privacy',exact:true}).click();
 await expect(page).toHaveURL(/legal\/privacy\?country=MX/);
 await page.getByRole('link',{name:'Jump to local provisions'}).focus();
 await page.keyboard.press('Enter');
 await expect(page.locator('[data-selected-region]')).toContainText('Mexico');
 await expect(page.locator('[data-selected-region]')).toBeInViewport();
 await page.getByRole('link',{name:'Subscriptions by country'}).click();
 await expect(picker.or(page.getByLabel('Country',{exact:true}))).toHaveValue('MX');
});

test('the active agreement and the earlier student and academy texts remain distinct',async({page})=>{
 const version=legalVersionLabel(LEGAL_VERSION);
 await page.goto('/es/legal/terms?version='+LEGAL_VERSION);
 await expect(page.locator('main')).toContainText(version);
 await expect(page.locator('main')).toContainText('España y Georgia');
 await page.locator('.legal-archive summary').focus();
 await page.keyboard.press('Enter');
 await expect(page.locator('main')).not.toContainText('Rusia');
 await page.getByRole('link',{name:'28/12/2026',exact:true}).click();
 await expect(page.locator('main')).toContainText('Rusia');
 await page.getByRole('link',{name:'Ir a la versión vigente'}).click();
 await page.locator('.legal-archive summary').click();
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
 await expect(page.locator('main')).toContainText('28/12/2026');
 await expect(page.locator('main')).not.toContainText('rev. 2');
 await page.getByRole('link',{name:'Versión anterior'}).click();
 await expect(page.locator('main')).toContainText('19/10/2026');
 await expect(page.locator('main')).not.toContainText('Al registrarte guardamos');
});
