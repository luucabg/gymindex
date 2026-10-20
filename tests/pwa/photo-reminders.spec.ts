import {test,expect} from '@playwright/test';
import {randomUUID} from 'node:crypto';
import {academy,login} from '../integration/fixtures';

// These tests control request timing. The real worker/cache is tested in pwa.spec.ts.
test.use({serviceWorkers:'block'});

async function pendingClass(){
 const actor=await academy(),session=randomUUID();
 const start=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'}).format(new Date(Date.now()-51*60000)).replace(' ','T');
 expect((await actor.db.rpc('save_session',{p_org:actor.org.id,p_location:actor.location,p_id:session,p_title:'Foto pendiente sintética',p_discipline:'BJJ',p_local_start:start,p_duration:60})).error).toBeNull();
 return actor;
}

test('photo reminders pause offline and while hidden, retain pending work and refresh on return',async({page,context})=>{
 await page.clock.install();
 const actor=await pendingClass(),errors:string[]=[];let requests=0;
 page.on('pageerror',error=>errors.push(error.message));
 page.on('request',request=>{if(new URL(request.url()).pathname==='/api/schedule/tasks')requests++;});
 await login(page,actor,`${actor.base}/settings`);
 const reminder=page.locator('.photo-reminder');
 await expect(reminder).toContainText('Foto pendiente sintética');
 await page.waitForLoadState('networkidle');
 const initial=requests;
 await context.setOffline(true);
 await page.evaluate(()=>{for(let i=0;i<3;i++)window.dispatchEvent(new Event('gymindex:class-updated'));});
 await page.clock.fastForward('01:01');
 expect(requests).toBe(initial);
 await expect(reminder).toContainText('Foto pendiente sintética');
 await context.setOffline(false);
 await expect.poll(()=>requests).toBe(initial+1);
 await page.waitForLoadState('networkidle');

 // Explicit lifecycle simulation, not a physical iPhone or a real bfcache entry.
 await page.evaluate(()=>{Object.defineProperty(document,'visibilityState',{configurable:true,value:'hidden'});document.dispatchEvent(new Event('visibilitychange'));});
 await page.clock.fastForward('01:01');
 expect(requests).toBe(initial+1);
 await page.evaluate(()=>{Object.defineProperty(document,'visibilityState',{configurable:true,value:'visible'});document.dispatchEvent(new Event('visibilitychange'));});
 await expect.poll(()=>requests).toBe(initial+2);
 await page.waitForLoadState('networkidle');
 await page.evaluate(()=>{window.dispatchEvent(new Event('pagehide'));window.dispatchEvent(new Event('gymindex:class-updated'));});
 await page.clock.fastForward('01:01');
 expect(requests).toBe(initial+2);
 await page.evaluate(()=>window.dispatchEvent(new Event('pageshow')));
 await expect.poll(()=>requests).toBe(initial+3);
 await expect(reminder).toContainText('Foto pendiente sintética');
 await page.waitForLoadState('networkidle');
 expect(errors).toEqual([]);
});

test('photo reminders use one request at a time, abort offline and recover without clearing pending work',async({page,context})=>{
 await page.addInitScript(()=>{
  const fetch=window.fetch.bind(window);
  window.fetch=(...args)=>{
   if(String(args[0]).startsWith('/api/schedule/tasks'))document.documentElement.dataset.reminderRequests=String(Number(document.documentElement.dataset.reminderRequests||0)+1);
   return fetch(...args);
  };
 });
 const actor=await pendingClass(),errors:string[]=[];let requests=0;
 page.on('pageerror',error=>errors.push(error.message));
 page.on('request',request=>{if(new URL(request.url()).pathname==='/api/schedule/tasks')requests++;});
 await login(page,actor,`${actor.base}/settings`);
 const reminder=page.locator('.photo-reminder');
 await expect(reminder).toContainText('Foto pendiente sintética');
 await page.waitForLoadState('networkidle');
 let release!:()=>void;
 const gate=new Promise<void>(resolve=>{release=resolve;});
 await page.route('**/api/schedule/tasks*',async route=>{await gate;await route.fulfill({status:503,body:'Unavailable'});});
 const before=requests;
 try{
  await page.evaluate(()=>window.dispatchEvent(new Event('gymindex:class-updated')));
  await expect.poll(()=>requests).toBe(before+1);
  await page.evaluate(()=>{for(let i=0;i<5;i++)window.dispatchEvent(new Event('gymindex:class-updated'));});
  await expect(page.locator('html')).toHaveAttribute('data-reminder-requests',String(before+1));
  const cancelled=page.waitForEvent('requestfailed',request=>new URL(request.url()).pathname==='/api/schedule/tasks');
  await context.setOffline(true);await cancelled;
  await expect(reminder).toContainText('Foto pendiente sintética');
 }finally{release();await page.unrouteAll({behavior:'wait'});await context.setOffline(false);}
 await expect.poll(()=>requests).toBe(before+2);
 await page.waitForLoadState('networkidle');
 await expect(reminder).toContainText('Foto pendiente sintética');
 expect(errors).toEqual([]);
});

test('class updates received during a reminder request produce one fresh follow-up',async({page})=>{
 const actor=await pendingClass(),errors:string[]=[];let requests=0;
 page.on('pageerror',error=>errors.push(error.message));
 page.on('request',request=>{if(new URL(request.url()).pathname==='/api/schedule/tasks')requests++;});
 await login(page,actor,`${actor.base}/settings`);
 await expect(page.locator('.photo-reminder')).toContainText('Foto pendiente sintética');
 await page.waitForLoadState('networkidle');
 let release!:()=>void,held=0;
 const gate=new Promise<void>(resolve=>{release=resolve;});
 await page.route('**/api/schedule/tasks*',async route=>{
  if(held++===0){await gate;await route.fulfill({status:503,body:'Unavailable'});}
  else await route.continue();
 });
 const before=requests;
 try{
  await page.evaluate(()=>window.dispatchEvent(new Event('gymindex:class-updated')));
  await expect.poll(()=>requests).toBe(before+1);
  await page.evaluate(()=>{for(let i=0;i<5;i++)window.dispatchEvent(new Event('gymindex:class-updated'));});
  release();
  await expect.poll(()=>requests).toBe(before+2);
  await page.waitForLoadState('networkidle');
  expect(requests).toBe(before+2);
  await expect(page.locator('.photo-reminder')).toContainText('Foto pendiente sintética');
 }finally{release();await page.unrouteAll({behavior:'wait'});}
 expect(errors).toEqual([]);
});
