import {test, expect, type Page} from '@playwright/test';
import sharp from 'sharp';

test('localized installation, valid icons and a private offline fallback',async({page,context,browserName},testInfo)=>{
 for(const locale of ['es','en','pt']){
  const response=await page.request.get(`/${locale}/manifest.webmanifest`);
  expect(response.ok()).toBe(true);
  const manifest=await response.json();
  expect(manifest).toMatchObject({id:'/',name:'gymindex',lang:locale,start_url:`/${locale}/app`,display:'standalone',scope:'/'});
  for(const icon of manifest.icons){
   const image=await page.request.get(icon.src),metadata=await sharp(await image.body()).metadata();
   expect(`${metadata.width}x${metadata.height}`).toBe(icon.sizes);
   expect(metadata.hasAlpha).toBe(false);
  }
 }
 await page.goto('/es/install');
 await expect(page.getByRole('heading',{name:'gymindex, en tu móvil'})).toBeVisible();
 await expect(page.getByRole('button',{name:'Ordenador',exact:true})).toHaveCount(0);
 if(testInfo.project.name==='pwa-chrome'){
  await expect(page.getByText('Para instalarla, abre esta página desde tu iPhone o Android. En el ordenador puedes usar gymindex desde la web.',{exact:true})).toBeVisible();
  await expect(page.getByRole('button',{name:'Instalar gymindex',exact:true})).toHaveCount(0);
 }
 if(testInfo.project.name!=='pwa-chrome'){
  await expect(page.getByRole('button',{name:'iPhone / iPad',exact:true})).toBeHidden();
  await expect(page.getByRole('heading',{name:testInfo.project.name==='pwa-webkit'?'En tu iPhone o iPad':'En tu Android',exact:true})).toBeVisible();
  await page.getByRole('button',{name:'Otro dispositivo',exact:true}).click();
 }
 await page.getByRole('button',{name:'iPhone / iPad',exact:true}).click();
 await expect(page.getByText('Abre gymindex en Safari.',{exact:true})).toBeVisible();
 if(testInfo.project.name!=='pwa-chrome')await page.getByRole('button',{name:'Otro dispositivo',exact:true}).click();
 await page.getByRole('button',{name:'Android',exact:true}).click();
 await expect(page.getByText('En el menú, elige Instalar aplicación o Añadir a pantalla de inicio.',{exact:true})).toBeVisible();
 expect(await page.locator('meta[name="viewport"]').getAttribute('content')).toContain('viewport-fit=cover');
 expect(await page.locator('link[rel="apple-touch-icon"]').getAttribute('href')).toBe('/icons/apple-touch-icon.png');
 expect(await page.locator('link[rel="manifest"]').getAttribute('href')).toBe('/es/manifest.webmanifest');
 const sw=await page.request.get('/sw.js');expect(sw.headers()['cache-control']).toContain('no-store');
 await page.evaluate(async()=>{await navigator.serviceWorker.ready;});
 await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker.controller))).toBe(true);
 await expect(page.getByText('Hay una actualización disponible.',{exact:true})).not.toBeVisible();
 if(browserName==='chromium'){
  const cdp=await context.newCDPSession(page);
  const installability=await cdp.send('Page.getInstallabilityErrors');
  // Playwright isolates these journeys in incognito. Reject every app-related error.
  expect(installability.installabilityErrors.filter(error=>error.errorId!=='in-incognito')).toEqual([]);
  await cdp.detach();
 }
 await page.goto('/en/login?next=%2Fen%2Fapp');
 await context.setOffline(true);
 await page.goto('/pt/app');
 await expect(page.getByRole('heading',{name:'Não foi possível ligar'})).toBeVisible();
 await expect(page.getByRole('button',{name:'Tentar novamente'})).toBeVisible();
 const cached=await page.evaluate(async()=>{
  const result:string[]=[];for(const name of await caches.keys())for(const request of await (await caches.open(name)).keys())result.push(new URL(request.url).pathname);
  return result.sort();
 });
 expect(cached).toEqual(['/icons/icon-192.png','/offline.html']);
 await context.setOffline(false);
 await page.getByRole('button',{name:'Tentar novamente'}).click();
 await expect(page).toHaveURL(/\/pt\/login$/);
});

async function openGuide(page: Page) {
 await page.goto('/es/install?next=%2Fes%2Ftraining');
 await page.evaluate(async () => { await navigator.serviceWorker.ready; });
 await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
}

// Browser dialogs are not available in headless mode. Dispatch just the device
// event and let the real guide handle it, including one-shot consumption.
function offer(page: Page, result: 'accepted'|'dismissed'|'error') {
 return page.evaluate(outcome => {
  const event = Object.assign(new Event('beforeinstallprompt', {cancelable: true}), {
   prompt: async () => { if (outcome === 'error') throw Error('unavailable'); },
   userChoice: Promise.resolve({ outcome }),
  });
  window.dispatchEvent(event);
  return event.defaultPrevented;
 }, result);
}

test('mobile offers belong to this device and explain cancellation or failure',async({page},info)=>{
 await openGuide(page);
 const install=page.getByRole('button',{name:'Instalar gymindex',exact:true});
 if(info.project.name==='pwa-chrome'){
  expect(await offer(page,'dismissed')).toBe(false);
  await expect(install).toHaveCount(0);
  return;
 }
 expect(await offer(page,'dismissed')).toBe(true);
 await expect(install).toBeVisible();
 const device=page.getByRole('button',{name:'Otro dispositivo'});
 const change=async(name:string)=>{
  await device.click();
  await page.getByRole('button',{name,exact:true}).click();
  await expect(device).toBeFocused();
 };
 const android=info.project.name==='pwa-android';
 await change(android?'iPhone / iPad':'Android');
 await expect(install).toHaveCount(0);
 await change(android?'Android':'iPhone / iPad');
 await install.focus();
 await page.keyboard.press('Enter');
 await expect(page.getByRole('status')).toContainText('Has cancelado');
 await expect(install).toHaveCount(0);
 await offer(page,'error');
 await install.click();
 await expect(page.getByRole('status')).toContainText('menú del navegador');
 await offer(page,'accepted');
 await install.click();
 await expect(page.getByRole('status')).toContainText('cuando termine');
 await page.evaluate(()=>window.dispatchEvent(new Event('appinstalled')));
 await expect(page.locator('.install-complete')).toBeVisible();
 await expect(install).toHaveCount(0);
});

test('language changes preserve the return route and the guide fits narrow screens',async({page},info)=>{
 await page.setViewportSize({width:320,height:680});
 await openGuide(page);
 for(const lang of ['en','pt','es']){
  await page.locator('.app-languages a[lang="'+lang+'"]').click();
  await expect(page.locator('html')).toHaveAttribute('lang',lang);
  await expect(page.locator('main > a.button')).toHaveAttribute('href','/'+lang+'/training');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
 await page.screenshot({path:info.outputPath('guide.png'),fullPage:true});
});

test('only the current public cache supplies offline pages and retry works by keyboard',async({page,context},info)=>{
 await page.goto('/robots.txt');
 await page.evaluate(async()=>{
  const cache=await caches.open('other-app');
  await cache.put('/offline.html',new Response('unrelated'));
  await cache.put('/icons/icon-192.png',new Response('unrelated'));
  await caches.open('gymindex-public-old');
 });
 await openGuide(page);
 await context.setOffline(true);
 await expect(page.locator('.pwa-status')).toContainText('Sin conexión');
 for(const [locale,heading] of [['es','No podemos conectar'],['en','Unable to connect'],['pt','Não foi possível ligar']]){
  const response=await page.goto('/'+locale+'/app');
  expect(response?.status()).toBe(503);
  expect(response?.headers()['cache-control']).toContain('no-store');
  expect(response?.headers()['referrer-policy']).toBe('no-referrer');
  await expect(page.getByRole('heading',{name:heading})).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('lang',locale);
  await expect.poll(()=>page.locator('img').evaluate((img:HTMLImageElement)=>img.naturalWidth)).toBe(192);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
 expect(await page.evaluate(()=>caches.has('other-app'))).toBe(true);
 expect(await page.evaluate(()=>caches.has('gymindex-public-old'))).toBe(false);
 await page.screenshot({path:info.outputPath('offline.png')});
 await context.setOffline(false);
 await expect(page.getByRole('status')).toContainText('voltou a ter rede');
 await page.keyboard.press('Tab');
 await expect(page.getByRole('button')).toBeFocused();
 await page.keyboard.press('Enter');
 await expect(page).toHaveURL(/\/pt\/login$/);
});

test('a real replacement worker waits for edits, uploads and explicit confirmation',async({page,context})=>{
 await openGuide(page);
 // A distinct script URL forces a genuine upgrade on this test-only origin.
 await page.evaluate(async()=>{
  await navigator.serviceWorker.register('/sw.js?upgrade',{scope:'/',updateViaCache:'none'});
 });
 const update=page.getByRole('button',{name:'Actualizar',exact:true});
 await expect(update).toBeVisible();
 await page.evaluate(()=>{
  const form=document.createElement('form');
  form.dataset.unsaved='true';
  document.body.append(form);
 });
 await update.click();
 await expect(page.locator('.pwa-status')).toContainText('Guarda tus cambios');
 await page.evaluate(()=>{
  const form=document.querySelector('form[data-unsaved]')!;
  form.removeAttribute('data-unsaved');
  form.setAttribute('aria-busy','true');
 });
 await update.click();
 await expect(page.locator('.pwa-status')).toContainText('Guarda tus cambios');
 await page.evaluate(()=>document.querySelector('form[aria-busy]')?.remove());
 await context.setOffline(true);
 await expect(update).toHaveCount(0);
 await context.setOffline(false);
 page.once('dialog',dialog=>dialog.dismiss());
 await update.click();
 await expect(update).toBeVisible();
 page.once('dialog',dialog=>dialog.accept());
 await Promise.all([page.waitForEvent('load'),update.click()]);
 await expect(page.locator('h1')).toBeVisible();
 expect(await page.evaluate(()=>navigator.serviceWorker.controller?.scriptURL)).toContain('/sw.js?upgrade');
});

test('a failed initial registration recovers online without replacing the page',async({page})=>{
 await page.addInitScript(()=>{
  // Fail just the first registration. The second runs the browser's real worker.
  const service=navigator.serviceWorker;
  const register=service.register.bind(service);
  service.register=async()=>{
   service.register=register;
   document.documentElement.dataset.firstAttempt='failed';
   throw new Error('test network interruption');
  };
 });
 await page.goto('/es/install');
 await expect(page.locator('html')).toHaveAttribute('data-first-attempt','failed');
 await expect(page.getByRole('heading',{level:1})).toBeVisible();
 await page.evaluate(()=>window.dispatchEvent(new Event('online')));
 await expect.poll(()=>page.evaluate(()=>!!navigator.serviceWorker.controller)).toBe(true);
 await expect(page.locator('html')).toHaveAttribute('data-first-attempt','failed');
});

test('standalone mode shows a single installed state with a usable return link',async({page})=>{
 await page.addInitScript(()=>Object.defineProperty(navigator,'standalone',{configurable:true,value:true}));
 await openGuide(page);
 await expect(page.locator('.install-complete')).toContainText('ya está instalada');
 await expect(page.locator('.install-guide')).toHaveCount(0);
 await expect(page.getByRole('link',{name:'Volver a gymindex'})).toHaveAttribute('href','/es/training');
});
