import {test,expect} from '@playwright/test';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {academy,login} from '../integration/fixtures';

test('private navigation loads the chosen screen without speculative academy requests',async({page})=>{
 const actor=await academy(),prefetches:string[]=[],errors:string[]=[];
 page.on('request',request=>{
  const url=new URL(request.url());
  if(url.pathname.startsWith(actor.base)&&request.headers()['next-router-prefetch'])prefetches.push(url.pathname);
 });
 page.on('pageerror',error=>errors.push(error.message));
 await login(page,actor,`${actor.base}/settings`);
 await expect(page.getByRole('heading',{name:'Configuración',exact:true})).toBeVisible();
 await page.waitForLoadState('networkidle');
 await expect.poll(()=>page.evaluate(()=>document.querySelectorAll('.desktop-app-nav a').length)).toBeGreaterThan(3);
 const mobile=await page.locator('.mobile-app-nav').isVisible();
 const students=page.locator(mobile?'.mobile-app-nav':'.desktop-app-nav').getByRole('link',{name:'Alumnos',exact:true});
 if(!mobile)await students.hover();
 await page.waitForTimeout(1000);
 expect(prefetches).toEqual([]);
 const timeOrigin=await page.evaluate(()=>performance.timeOrigin);
 await students.click();
 await expect(page.getByRole('heading',{name:'Alumnos',exact:true})).toBeVisible();
 expect(await page.evaluate(()=>performance.timeOrigin)).toBe(timeOrigin);
 await page.waitForLoadState('networkidle');
 expect(prefetches).toEqual([]);
 expect(errors).toEqual([]);
});

test('the public PDF worker serves the installed library without private caching',async({request})=>{
 const response=await request.get('/api/pdf-worker?v=6.4.299');
 expect(response.status()).toBe(200);
 expect(response.headers()['content-type']).toContain('text/javascript');
 expect(response.headers()['x-content-type-options']).toBe('nosniff');
 expect(response.headers()['cache-control']).toMatch(/^public(?:,|$)/);
 expect(response.headers()['set-cookie']).toBeUndefined();
 const installed=await readFile('node_modules/pdfjs-dist/build/pdf.worker.min.mjs');
 const hash=(value:Buffer)=>createHash('sha256').update(value).digest('hex');
 expect(hash(await response.body())).toBe(hash(installed));
});
