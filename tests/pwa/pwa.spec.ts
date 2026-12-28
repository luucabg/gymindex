import {test,expect} from '@playwright/test';
import {randomUUID} from 'node:crypto';
import sharp from 'sharp';
import {academy,login} from '../integration/fixtures';

test('forms wait for hydration before accepting edits on a slow connection',async({page})=>{
 let release!:()=>void;
 const blocked=new Promise<void>(resolve=>{release=resolve;});
 await page.route('**/_next/static/**/*.js',async route=>{await blocked;await route.continue();});
 try{
  await page.goto('/es/login',{waitUntil:'commit'});
  await expect(page.getByRole('textbox',{name:'Correo electrónico',exact:true})).toBeDisabled();
 }finally{release();}
 await expect(page.getByRole('textbox',{name:'Correo electrónico',exact:true})).toBeEnabled();
});

test('private files require a session',async({page})=>{
 expect((await page.request.get('/api/files/00000000-0000-4000-8000-000000000000')).status()).toBe(401);
});

test('mobile navigation and camera or gallery uploads survive failures without duplicating photos',async({page,context},testInfo)=>{
 const owner=await academy(),sessionId=randomUUID();
 expect((await owner.db.rpc('save_session',{p_org:owner.org.id,p_location:owner.location,p_id:sessionId,p_title:'Clase móvil sintética',p_discipline:'BJJ',p_local_start:'2026-10-22T18:00',p_duration:60,p_status:'scheduled'})).error).toBeNull();
 await login(page,owner,`${owner.base}/classes/${sessionId}`);
 await expect(page.getByRole('heading',{name:'Clase móvil sintética',exact:true})).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBe(true);
 if(testInfo.project.name!=='pwa-chrome'){
  const nav=page.locator('.mobile-app-nav');await expect(nav).toBeVisible();
  for(const link of await nav.locator('a,button').all())expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await page.getByRole('button',{name:'Menú',exact:true}).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(page.getByRole('link',{name:'Instalar gymindex',exact:true})).toBeVisible();
  await page.getByRole('button',{name:'Cerrar menú',exact:true}).click();
  await expect(page.getByRole('dialog')).not.toBeVisible();
 }
 // A denied camera permission must retain the native file/camera fallback.
 await page.evaluate(()=>{if(navigator.mediaDevices)navigator.mediaDevices.getUserMedia=async()=>{throw new DOMException('Synthetic permission refusal','NotAllowedError');};});
 await page.getByRole('button',{name:'Usar cámara',exact:true}).click();
 await expect(page.getByRole('dialog').getByRole('alert')).toBeVisible();
 const chooserPromise=page.waitForEvent('filechooser');
 await page.getByRole('button',{name:'Usar cámara del dispositivo',exact:true}).click();
 const chooser=await chooserPromise;
 expect(await chooser.element().getAttribute('capture')).toBe('environment');
 const image=await sharp({create:{width:4600,height:2600,channels:3,background:'#2946cf'}}).jpeg().toBuffer();
 await chooser.setFiles({name:'synthetic-camera.jpg',mimeType:'image/jpeg',buffer:image});
 await expect(page.getByRole('img',{name:'Foto seleccionada, aún sin guardar',exact:true})).toBeVisible();
 await context.setOffline(true);
 await page.getByRole('button',{name:'Guardar foto',exact:true}).click();
 await expect(page.getByText('Sin conexión. La foto sigue seleccionada. Vuelve a intentarlo cuando tengas conexión.',{exact:true})).toBeVisible();
 await context.setOffline(false);
 // Lose the response after the real server commits, then retry the same object.
 await page.evaluate(()=>{
  const original=window.fetch.bind(window);let lost=false;
  window.fetch=async(...args)=>{
   const response=await original(...args);
   if(!lost&&String(args[0]).endsWith('/finalize')&&response.ok){lost=true;throw new TypeError('Synthetic lost finalization response');}
   return response;
  };
 });
 await page.getByRole('button',{name:'Guardar foto',exact:true}).click();
 await expect(page.getByText(/No se ha podido confirmar el guardado/)).toBeVisible();
 await page.getByRole('button',{name:'Guardar foto',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Foto recibida',exact:true})).toBeVisible();
 const saved=page.getByRole('img',{name:'Foto privada de la clase',exact:true});
 await expect(saved).toHaveCount(1);
 expect((await owner.db.from('stored_objects').select('id').eq('session_id',sessionId).eq('status','ready')).data).toHaveLength(1);
 const response=await page.request.get((await saved.getAttribute('src'))!);
 const metadata=await sharp(await response.body()).metadata();
 expect(metadata.width).toBe(4096);expect(metadata.format).toBe('webp');expect(metadata.exif).toBeUndefined();
 expect(response.headers()['cache-control']).toContain('no-store');
 await page.reload();await expect(saved).toHaveCount(1);
 await saved.scrollIntoViewIfNeeded();
 await expect.poll(()=>saved.evaluate((img:HTMLImageElement)=>img.complete&&img.naturalWidth)).toBe(4096);
 const gallery=page.getByLabel('Imagen privada',{exact:true});
 expect(await gallery.getAttribute('capture')).toBeNull();
 await gallery.setInputFiles({name:'broken.heic',mimeType:'image/heic',buffer:Buffer.from('synthetic invalid HEIC')});
 await expect(page.getByText(/Este navegador no puede abrir esta foto HEIC/)).toBeVisible();
 const title=page.getByLabel('Nombre de la clase',{exact:true});
 await title.fill('Cambio pendiente sin conexión');
 await context.setOffline(true);
 // Force an actual failed image request, then verify recovery when online.
 await saved.evaluate((img:HTMLImageElement)=>{const url=new URL(img.src);url.searchParams.set('offline-probe','1');img.src=url.href;});
 await expect(page.getByRole('button',{name:'Volver a cargar la foto',exact:true})).toBeVisible();
 await page.locator('.private-photos').screenshot({path:`.local/qa/pwa-photo-retry-${testInfo.project.name}.png`});
 await page.getByRole('button',{name:'Guardar',exact:true}).click();
 await expect(page.getByRole('alert').filter({hasText:'Sin conexión'})).toBeVisible();
 await expect(title).toHaveValue('Cambio pendiente sin conexión');
 expect((await owner.db.from('class_sessions').select('title').eq('id',sessionId).single()).data?.title).toBe('Clase móvil sintética');
 await context.setOffline(false);
 await title.fill('Clase móvil sintética');await title.blur();
 await saved.scrollIntoViewIfNeeded();
 await expect.poll(()=>saved.evaluate((img:HTMLImageElement)=>img.complete&&img.naturalWidth)).toBe(4096);
 await page.screenshot({path:`.local/qa/pwa-${testInfo.project.name}.png`,fullPage:true});
 await context.storageState({path:`.local/qa/pwa-${testInfo.project.name}.json`});
 await page.evaluate(async()=>{await navigator.serviceWorker.ready;});
 const privatePath=new URL(page.url()).pathname;
 await context.setOffline(true);await page.goto(privatePath);
 await expect(page.getByRole('heading',{name:'No podemos conectar',exact:true})).toBeVisible();
 expect(await page.evaluate(async()=>{const keys=(await caches.keys()).filter(key=>key.startsWith('gymindex-public-'));if(keys.length!==1)return [];const cache=await caches.open(keys[0]);return (await cache.keys()).map(request=>new URL(request.url).pathname).sort();})).toEqual(['/icons/icon-192.png','/offline.html']);
 await context.setOffline(false);await page.getByRole('button',{name:'Volver a intentar',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Clase móvil sintética',exact:true})).toBeVisible();
 await owner.db.auth.signOut();
});
