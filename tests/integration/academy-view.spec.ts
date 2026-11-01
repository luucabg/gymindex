import {test,expect,type Page} from '@playwright/test';
import {randomUUID} from 'node:crypto';
import {mkdirSync,writeFileSync} from 'node:fs';
import sharp from 'sharp';
import {academy,identity,login,maintenance} from './fixtures';

// Pending-state assertions hold RSC requests. Cache behaviour has its PWA suite.
test.use({serviceWorkers:'block'});

async function nav(page:Page,name:string){
 if(page.viewportSize()!.width<=720){await page.locator('.mobile-app-nav button').click();return page.getByRole('dialog').getByRole('link',{name,exact:true});}
 return page.locator('.desktop-app-nav').getByRole('link',{name,exact:true});
}
async function fixture(){
 const a=await academy(),second=randomUUID(),students=[randomUUID(),randomUUID()];
 const rpc=async(name:string,args:Record<string,unknown>)=>{const result=await a.db.rpc(name,args);expect(result.error).toBeNull();};
 await rpc('save_location',{p_org:a.org.id,p_id:a.location,p_name:'Academia Cork',p_timezone:'Europe/Dublin'});
 await rpc('save_location',{p_org:a.org.id,p_id:second,p_name:'Academia Mislata',p_timezone:'Europe/Madrid'});
 for(const [index,loc] of [a.location,second].entries()){
  await rpc('save_student',{p_org:a.org.id,p_location:loc,p_id:students[index],p_name:index?'Alumno Mislata':'Alumno Cork',p_discipline:'BJJ',p_grade:'Blanco',p_active:true});
  await rpc('save_billing_entity',{p_org:a.org.id,p_location:loc,p_id:randomUUID(),p_name:index?'Titular Mislata':'Titular Cork',p_country:index?'ES':'IE'});
  await rpc('create_due',{p_org:a.org.id,p_location:loc,p_id:randomUUID(),p_student:students[index],p_concept:'Cuota sintética',p_amount:5000,p_due:'2026-10-17'});
 }
 return {...a,second,students};
}

test('academy selector closes, scopes actual data and follows navigation, languages and history',async({page},info)=>{
 const a=await fixture();await login(page,a,a.base);
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 const switcher=page.locator('.academy-switcher'),summary=switcher.locator('summary');
 await expect(summary).toContainText('Vista general');await expect(page.locator('.team-identity .team-logo-fallback')).toBeVisible();
 await expect(page.locator('.app-stats dd').first()).toHaveText('2');
 await summary.click();await page.mouse.click(5,150);await expect(switcher).not.toHaveAttribute('open');
 await summary.click();await page.keyboard.press('Escape');await expect(switcher).not.toHaveAttribute('open');await expect(summary).toBeFocused();
 await summary.click();await page.evaluate(()=>window.dispatchEvent(new Event('blur')));await expect(switcher).not.toHaveAttribute('open');
 await summary.click();await switcher.getByRole('link',{name:'Academia Cork',exact:true}).click();
 await expect(page).toHaveURL(new RegExp('location='+a.location));await expect(page.locator('.app-stats dd').first()).toHaveText('1');await expect(summary).toContainText('Academia Cork');
 await page.locator('.app-topbar').evaluate(el=>el.setAttribute('data-persistence-probe','yes'));
 await (await nav(page,'Alumnos')).click();await expect(page.locator('main h1')).toHaveText('Alumnos');
 await expect(page.locator('.app-topbar')).toHaveAttribute('data-persistence-probe','yes');
 await expect(page.locator('.app-table')).toContainText('Alumno Cork');await expect(page.locator('.app-table')).not.toContainText('Alumno Mislata');
 await page.getByRole('link',{name:'Alumno Cork',exact:true}).click();await expect(page).toHaveURL(new RegExp(`/students/${a.students[0]}\\?location=${a.location}`));
 await summary.click();await switcher.getByRole('link',{name:'Academia Mislata',exact:true}).click();
 await expect(page).toHaveURL(new RegExp(`/students\\?location=${a.second}`));await expect(page.locator('.app-table')).toContainText('Alumno Mislata');
 await page.goBack();await expect(page.locator('main h1')).toHaveText('Alumno Cork');await expect(summary).toContainText('Academia Cork');
 await (await nav(page,'Cuotas y cobros')).click();await expect(page.locator('main h1')).toHaveText('Cuotas y cobros');
 await expect(page.locator('.app-table').first()).toContainText('Alumno Cork');await expect(page.locator('.app-table').first()).not.toContainText('Alumno Mislata');
 for(const locale of ['en','pt','es']){
  await page.locator('.app-language-menu summary').click();
  await page.locator('.app-language-menu').getByRole('link',{name:{es:'Español',en:'English',pt:'Português'}[locale],exact:true}).click();
  await expect(page).toHaveURL(new RegExp(`/${locale}/app/o/${a.org.slug}/payments\\?location=${a.location}`));
  await expect(summary).toContainText('Academia Cork');
 }
 await summary.click();await switcher.getByRole('link',{name:/Vista general/}).click();
 await expect(page.locator('.app-table').first()).toContainText('Alumno Mislata');await expect(page.locator('.app-table').first()).toContainText('Alumno Cork');
 await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await summary.click();mkdirSync('.local/evidence',{recursive:true});await page.screenshot({path:`.local/evidence/academy-selector-${info.project.name}.png`});
 await page.setViewportSize({width:320,height:740});await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 expect(errors).toEqual([]);
 if(info.project.name==='academy-desktop'){
  writeFileSync('.local/academy-view-fixture.json',JSON.stringify({base:a.base,location:a.location,second:a.second}));
  await page.context().storageState({path:'.local/academy-view-state.json'});
 }
});

test('team branding persists independently of each location, optimized without public access',async({page,browser},info)=>{
 const a=await fixture();await login(page,a,`${a.base}/settings#team-logo`);
 const editor=page.getByRole('region',{name:'Logo del equipo',exact:true});
 const upload=async(color:string)=>{
  const previous=await page.locator('.team-identity img').count()?await page.locator('.team-identity img').getAttribute('src'):null;
  const bytes=await sharp({create:{width:1800,height:1200,channels:3,background:color}}).jpeg().withMetadata().toBuffer();
  await expect(editor.getByLabel('Imagen privada',{exact:true})).toBeEnabled();await editor.getByLabel('Imagen privada',{exact:true}).setInputFiles({name:'synthetic-team.jpg',mimeType:'image/jpeg',buffer:bytes});
  await editor.getByRole('button',{name:'Guardar logo',exact:true}).click();await expect(editor.getByRole('status')).toContainText('Logo guardado');
  await expect(page.locator('.team-identity img')).toBeVisible();
  if(previous)await expect.poll(async()=>new URL((await page.locator('.team-identity img').getAttribute('src'))!,page.url()).pathname).not.toBe(new URL(previous,page.url()).pathname);
  return (await page.locator('.team-identity img').getAttribute('src'))!;
 };
 const first=await upload('#2644b8');await page.reload();await expect(page.locator('.team-identity img')).toHaveAttribute('src',first);
 const result=await page.request.get(first),bytes=await result.body(),meta=await sharp(bytes).metadata();
 expect(result.headers()['cache-control']).toBe('private, max-age=300');expect(bytes.length).toBeLessThanOrEqual(65536);expect(meta.width).toBe(256);expect(meta.height).toBe(256);expect(meta.exif).toBeUndefined();
 const unauthenticated=await browser.newContext({baseURL:'http://127.0.0.1:3001'});try{expect((await unauthenticated.request.get(first)).status()).toBe(401);}finally{await unauthenticated.close();}
 await page.goto(`${a.base}/team?edit=${a.location}`);
 const locationEditor=page.getByRole('region',{name:'Foto de perfil de la sede',exact:true});
 const picture=await sharp({create:{width:700,height:700,channels:3,background:'#25874c'}}).png().toBuffer();
 await expect(locationEditor.getByLabel('Imagen privada',{exact:true})).toBeEnabled();await locationEditor.getByLabel('Imagen privada',{exact:true}).setInputFiles({name:'synthetic-location.png',mimeType:'image/png',buffer:picture});
 await locationEditor.getByRole('button',{name:'Guardar foto de perfil',exact:true}).click();await expect(locationEditor.getByRole('status')).toContainText('Foto guardada');
 const locImage=(await locationEditor.locator('.location-photo img').getAttribute('src'))!;
 await page.locator('.academy-switcher summary').click();
 await expect(page.locator('.academy-switcher').getByRole('link',{name:'Academia Cork',exact:true}).locator('img')).toHaveAttribute('src',locImage);
 await expect(page.locator('.academy-switcher').getByRole('link',{name:'Academia Mislata',exact:true}).locator('svg').first()).toBeVisible();
 await expect(page.locator('.team-identity img')).toHaveAttribute('src',first);
 await page.goto(`${a.base}/settings#team-logo`);const second=await upload('#a83835');expect(second).not.toBe(first);expect((await page.request.get(first)).status()).toBe(400);
 await expect(page.locator('.team-identity img')).toHaveAttribute('src',second);
 mkdirSync('.local/evidence',{recursive:true});await editor.screenshot({path:`.local/evidence/team-logo-${info.project.name}.png`});
 await editor.getByRole('button',{name:'Quitar foto actual',exact:true}).click();await expect(page.locator('.team-identity img')).toHaveCount(0);await expect(page.locator('.team-identity .team-logo-fallback')).toBeVisible();
 await page.reload();await expect(page.locator('.team-identity img')).toHaveCount(0);
 expect((await a.db.from('locations').select('profile_photo_id').eq('id',a.location).single()).data?.profile_photo_id).toBe(locImage.split('/').pop());
});

test('scoped staff cannot select another academy or alter team branding',async({page})=>{
 const a=await fixture(),staff=await identity('view-manager');
 maintenance(`insert into public.organization_memberships(organization_id,user_id,role) values('${a.org.id}','${staff.id}','manager');insert into public.staff_location_scopes values('${a.org.id}','${staff.id}','${a.location}');`);
 await login(page,staff,a.base);await page.locator('.academy-switcher summary').click();
 await expect(page.locator('.academy-switcher').getByRole('link',{name:'Academia Mislata',exact:true})).toHaveCount(0);
 await page.goto(`${a.base}/students?location=${a.second}`);await expect(page.locator('h1')).toHaveText('404');await expect(page.getByText('Alumno Mislata',{exact:true})).toHaveCount(0);
 await page.goto(`${a.base}/settings#team-logo`);await expect(page.getByRole('region',{name:'Logo del equipo',exact:true})).toHaveCount(0);
 const response=await page.request.post('/api/files/reserve',{headers:{origin:'http://127.0.0.1:3001'},data:{organization_id:a.org.id,purpose:'team_logo',size:1000}});expect(response.ok()).toBe(false);
});

test('navigation gives pending feedback while keeping the shell mounted',async({page})=>{
 const a=await academy();
 let release!:()=>void;
 const blocked=new Promise<void>(resolve=>{release=resolve;});
 // Controlled latency verifies feedback, not a claim about provider response times.
 await page.route(url=>url.pathname===`${a.base}/students`,async route=>{await blocked;await route.continue();});
 await login(page,a,a.base);
 await page.locator('.app-topbar').evaluate(el=>el.setAttribute('data-persistence-probe','yes'));
 const link=page.locator(page.viewportSize()!.width<=720?'.mobile-app-nav':'.desktop-app-nav').getByRole('link',{name:'Alumnos',exact:true});await link.click();
 try{await expect(link.locator('.navigation-pending[data-pending=true]')).toBeVisible();}
 finally{release();}
 await expect(page.locator('main h1')).toHaveText('Alumnos');
 await expect(page.locator('.app-topbar')).toHaveAttribute('data-persistence-probe','yes');
 await expect(page.locator('.navigation-pending[data-pending=true]')).toHaveCount(0);
});

test('location and team switches show the destination while loading, recover offline and respect reduced motion',async({page,context},info)=>{
 const a=await fixture();
 const other=await academy(),otherOrg=other.org;
 maintenance(`update public.organizations set name='Segundo equipo sintético' where id='${otherOrg.id}';update public.locations set name='Sede del segundo equipo' where id='${other.location}';insert into public.organization_memberships(organization_id,user_id,role) values('${otherOrg.id}','${a.id}','admin');`);
 await page.emulateMedia({reducedMotion:'reduce'});
 const targets=[['Academia Cork',`${a.base}?location=${a.location}`],['Segundo equipo sintético',`/es/app/o/${otherOrg.slug}`]].map(([name,href])=>{
  let release!:()=>void;const blocked=new Promise<void>(resolve=>{release=resolve;});return {name,href,blocked,release};
 });
 // Register before navigation or prefetch can populate the router cache.
 for(const target of targets){
  const destination=new URL(target.href,'http://127.0.0.1:3001');
  await page.route(url=>url.pathname===destination.pathname&&url.searchParams.get('location')===destination.searchParams.get('location'),async route=>{await target.blocked;await route.continue();});
 }
 const switcher=page.locator('.academy-switcher'),summary=switcher.locator('summary'),feedback=page.locator('.switcher-feedback');
 try{
 await login(page,a,a.base);
 await expect(summary).toBeVisible();
 await context.setOffline(true);await summary.click();await switcher.getByRole('link',{name:'Academia Cork',exact:true}).click();
 await expect(feedback).toContainText('Sin conexión');await expect(summary).toContainText('Vista general');
 await context.setOffline(false);
 for(const {name,href,release} of targets){
  await summary.click();const navigation=switcher.getByRole('link',{name,exact:true}).click();
  try{
   await expect(switcher).not.toHaveAttribute('open');await expect(feedback).toContainText(`Abriendo ${name}`);
   await expect(summary).toHaveAttribute('aria-busy','true');
   expect(await feedback.locator('svg').evaluate(el=>getComputedStyle(el).animationName)).toBe('none');
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   await page.screenshot({path:info.outputPath(name==='Academia Cork'?'location-pending.png':'team-pending.png'),fullPage:false});
  }finally{release();}
  await navigation;
  await expect.poll(()=>new URL(page.url()).pathname+new URL(page.url()).search).toBe(href);
  await expect(feedback).toBeEmpty();await expect(summary).toHaveAttribute('aria-busy','false');
 }
 }finally{for(const target of targets)target.release();await page.unrouteAll({behavior:'wait'});}
 await expect(page.locator('.team-name')).toHaveText('Segundo equipo sintético');
 await summary.click();await expect(switcher.getByRole('link',{name:'Sede del segundo equipo',exact:true})).toBeVisible();
 await expect(switcher.getByRole('link',{name:'Academia Cork',exact:true})).toHaveCount(0);
});
