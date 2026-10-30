import {test,expect} from '@playwright/test';
import {academy,login} from './fixtures';

test.use({serviceWorkers:'block'});
test('reminder requests can be cancelled by document navigation without a browser error',async({page})=>{
 const actor=await academy(),errors:string[]=[],failed:string[]=[];
 page.on('pageerror',error=>errors.push(error.message));
 page.on('requestfailed',request=>{if(new URL(request.url()).pathname==='/api/schedule/tasks')failed.push(request.failure()?.errorText||'unknown');});
 await login(page,actor,actor.base+'/settings');await page.waitForLoadState('networkidle');
 await page.route('**/api/schedule/tasks*',async route=>{await new Promise(resolve=>setTimeout(resolve,500));await route.continue().catch(()=>{});});
 for(const destination of ['/students','/team','/students','/team?edit='+actor.location]){
  const request=page.waitForRequest(request=>new URL(request.url()).pathname==='/api/schedule/tasks');
  await page.goto(actor.base+destination);await request;
 }
 await page.unrouteAll({behavior:'wait'});await page.waitForLoadState('networkidle');
 expect(failed.length).toBeGreaterThan(0);expect(errors).toEqual([]);
});
