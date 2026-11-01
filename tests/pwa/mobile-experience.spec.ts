import {test,expect} from '@playwright/test';
import sharp from 'sharp';
import {academy,login} from '../integration/fixtures';

test('connection notice stays visible after scrolling without losing form entries',async({page,context},testInfo)=>{
 const actor=await academy();
 await login(page,actor,`${actor.base}/settings`);
 await page.getByRole('heading',{name:'Equipo y sedes',exact:true}).click();
 await page.getByText('Cambiar el nombre del equipo',{exact:true}).click();
 const name=page.locator('input[name=name]');
 await name.fill('Academia borrador móvil');
 await page.evaluate(()=>window.scrollTo({top:document.body.scrollHeight,behavior:'instant'}));
 await expect.poll(()=>page.evaluate(()=>window.scrollY)).toBeGreaterThan(200);
 await context.setOffline(true);
 const notice=page.locator('.pwa-status');
 await expect(notice).toContainText('Sin conexión. Vuelve a guardar cuando se restablezca.');
 await expect(notice).toBeInViewport();
 expect(await notice.evaluate(el=>el.getBoundingClientRect().top)).toBeGreaterThanOrEqual(0);
 await expect(name).toHaveValue('Academia borrador móvil');
 await page.screenshot({path:`.local/pwa-polish/offline-${testInfo.project.name}.png`});
 await context.setOffline(false);
 await expect(notice).toHaveCount(0);
 await expect(name).toHaveValue('Academia borrador móvil');
 await page.waitForLoadState('networkidle');
});

test('mobile incident fields remain readable and menu omits installation in standalone mode',async({page},testInfo)=>{
 await page.addInitScript(()=>Object.defineProperty(navigator,'standalone',{configurable:true,value:true}));
 const actor=await academy();await login(page,actor,actor.base);
 if(testInfo.project.name==='pwa-chrome')return;
 for(const field of await page.locator('.incident-filters input,.incident-filters select').all()){
  expect(await field.evaluate(el=>parseFloat(getComputedStyle(el).fontSize))).toBeGreaterThanOrEqual(16);
 }
 await page.getByRole('button',{name:'Menú',exact:true}).click();
 await expect(page.getByRole('dialog')).toBeVisible();
 await expect(page.getByRole('dialog').getByRole('link',{name:'Instalar gymindex',exact:true})).toHaveCount(0);
 await page.getByRole('button',{name:'Cerrar menú',exact:true}).click();
 await expect(page.getByRole('button',{name:'Menú',exact:true})).toBeFocused();
 await page.waitForLoadState('networkidle');
});

test('keyboard viewport keeps the student form reachable and ignores pinch zoom',async({page},testInfo)=>{
 test.skip(testInfo.project.name==='pwa-chrome','Virtual keyboard is a touch-device concern.');
 const actor=await academy();await login(page,actor,`${actor.base}/students`);
 await page.getByRole('button',{name:'Añadir alumno',exact:true}).first().click();
 const dialog=page.getByRole('dialog'),name=dialog.locator('input[name=name]');
 await name.fill('Alumno borrador móvil');
 // Emulate VisualViewport geometry, not a physical keyboard or real iPhone.
 await page.evaluate(()=>{
  // Windows WebKit reports zero touch points even with an iPhone device profile.
  Object.defineProperty(navigator,'maxTouchPoints',{configurable:true,value:5});
  Object.defineProperty(visualViewport!,'height',{configurable:true,value:360});
  Object.defineProperty(visualViewport!,'offsetTop',{configurable:true,value:24});
  Object.defineProperty(visualViewport!,'scale',{configurable:true,value:1});
  visualViewport!.dispatchEvent(new Event('resize'));
 });
 await expect(page.locator('html')).toHaveAttribute('data-keyboard-open','');
 await expect(page.locator('.mobile-app-nav')).not.toBeVisible();
 expect(await dialog.evaluate(el=>el.getBoundingClientRect().height)).toBeLessThanOrEqual(361);
 await dialog.getByRole('button',{name:'Guardar y abrir ficha',exact:true}).scrollIntoViewIfNeeded();
 await expect(dialog.getByRole('button',{name:'Guardar y abrir ficha',exact:true})).toBeInViewport();
 expect(await dialog.evaluate(el=>el.scrollWidth<=el.clientWidth)).toBe(true);
 await page.screenshot({path:`.local/pwa-polish/keyboard-${testInfo.project.name}.png`});
 await page.evaluate(()=>{Object.defineProperty(visualViewport!,'scale',{configurable:true,value:2});visualViewport!.dispatchEvent(new Event('resize'));});
 await expect(page.locator('html')).not.toHaveAttribute('data-keyboard-open');
 await dialog.getByRole('button',{name:'Cerrar',exact:true}).click();
 await page.getByRole('button',{name:'Añadir alumno',exact:true}).first().click();
 await expect(name).toHaveValue('Alumno borrador móvil');
 await page.waitForLoadState('networkidle');
});

test('an offered update cannot discard a selected photo or edited form',async({page})=>{
 // Controlled ServiceWorker lifecycle to exercise UI decisions without replacing
 // the server's worker. The real worker and cache are covered by pwa.spec.ts.
 await page.addInitScript(()=>{
  const worker={postMessage:()=>{document.documentElement.dataset.updateSent='true';}};
  const registration={waiting:worker,installing:null,addEventListener(){},removeEventListener(){},update:async()=>{}};
  Object.defineProperty(navigator,'serviceWorker',{configurable:true,value:{
   controller:{},register:async()=>registration,addEventListener(){},removeEventListener(){}
  }});
 });
 const actor=await academy();await login(page,actor,`${actor.base}/settings`);
 const update=page.getByRole('button',{name:'Actualizar',exact:true});
 await expect(update).toBeVisible();
 await page.getByRole('heading',{name:'Equipo y sedes',exact:true}).click();
 await page.getByText('Cambiar el nombre del equipo',{exact:true}).click();
 const form=page.locator('form').filter({has:page.locator('input[name=name]')});
 await form.locator('input[name=name]').fill('Cambio sin guardar');
 await update.click();
 await expect(page.locator('.pwa-status')).toContainText('Guarda tus cambios');
 await expect(page.locator('html')).not.toHaveAttribute('data-update-sent');
 // Reset the genuine form, then select an actual synthetic image without uploading.
 await form.evaluate((el:HTMLFormElement)=>el.reset());
 const photo=await sharp({create:{width:300,height:300,channels:3,background:'#2946cf'}}).png().toBuffer();
 await page.getByLabel('Imagen privada',{exact:true}).setInputFiles({name:'synthetic-logo.png',mimeType:'image/png',buffer:photo});
 await expect(page.getByRole('img',{name:'Foto seleccionada, aún sin guardar',exact:true})).toBeVisible();
 await update.click();
 await expect(page.locator('html')).not.toHaveAttribute('data-update-sent');
 await expect(page.getByRole('img',{name:'Foto seleccionada, aún sin guardar',exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Quitar foto',exact:true}).click();
 page.once('dialog',dialog=>dialog.dismiss());
 await update.click();
 await expect(page.locator('html')).not.toHaveAttribute('data-update-sent');
 page.once('dialog',dialog=>dialog.accept());
 await update.click();
 await expect(page.locator('html')).toHaveAttribute('data-update-sent','true');
 await page.waitForLoadState('networkidle');
});

test('installation instructions fit narrow screens in every supported language',async({page},testInfo)=>{
 for(const locale of ['es','en','pt']){
  await page.setViewportSize({width:320,height:640});
  await page.goto(`/${locale}/install`);await page.waitForLoadState('networkidle');
  const other=page.getByRole('button',{name:{es:'Otro dispositivo',en:'Another device',pt:'Outro dispositivo'}[locale],exact:true});
  for(const device of ['Android','iPhone / iPad']){
   if(testInfo.project.name!=='pwa-chrome'){
    await expect(other).toHaveAttribute('aria-expanded','false');await other.click();
   }
   await page.getByRole('button',{name:device,exact:true}).click();
   if(testInfo.project.name!=='pwa-chrome')await expect(other).toBeFocused();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   expect(await page.locator('li').count()).toBe(3);
  }
  await page.screenshot({path:`.local/pwa-polish/install-${locale}-${testInfo.project.name}.png`,fullPage:true});
 }
});
