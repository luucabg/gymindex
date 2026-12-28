import {test,expect} from '@playwright/test';
import {invitationTemplate,billingTemplate} from '../../src/lib/mail/template';

test('Email layouts keep long academy names, paragraphs, logos and actions inside mobile widths',async({page},info)=>{
 const origin='http://127.0.0.1:3001';
 for(const locale of ['es','en','pt']){
  const mail=invitationTemplate(locale,`${origin}/${locale}/invite?token=synthetic`,'A'.repeat(160));
  await page.route(`${origin}/email-layout-fixture`,route=>route.fulfill({contentType:'text/html',body:mail.html}));
  await page.goto(`${origin}/email-layout-fixture`);
  for(const width of [320,390,768,1366]){
   await page.setViewportSize({width,height:844});
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   await expect(page.getByRole('img',{name:'gymindex',exact:true})).toBeVisible();
   expect(await page.getByRole('img',{name:'gymindex',exact:true}).evaluate((img:HTMLImageElement)=>img.naturalWidth)).toBe(336);
   const link=page.getByRole('link'),box=await link.boundingBox();expect(box!.height).toBeGreaterThanOrEqual(44);
   await expect(link).toHaveAttribute('href',`${origin}/${locale}/invite?token=synthetic`);
  }
  await page.setViewportSize({width:390,height:844});await page.screenshot({path:info.outputPath(`invitation-long-${locale}.png`),fullPage:true});
  await page.unroute(`${origin}/email-layout-fixture`);
  const notice=billingTemplate('trial_notice',{locale,academy:'Academia ficticia',stage:'final',trial_ends_at:'2026-10-20T12:00:00Z',delete_after:'2026-11-03T12:00:00Z',slug:'0123456789abcdef'},origin);
  await page.route(`${origin}/email-layout-fixture`,route=>route.fulfill({contentType:'text/html',body:notice.html}));
  await page.goto(`${origin}/email-layout-fixture`);
  expect(await page.locator('p').first().innerText()).toContain('\n');
  await page.screenshot({path:info.outputPath(`retention-${locale}.png`),fullPage:true});await page.unroute(`${origin}/email-layout-fixture`);
 }
});
