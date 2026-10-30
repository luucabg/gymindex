import {test,expect,type Page} from '@playwright/test';
import {randomUUID} from 'node:crypto';
import {mkdirSync} from 'node:fs';
import {academy,identity,login,maintenance} from './fixtures';

// Route-based fault injection must intercept the request before a service worker.
// The separate PWA suite verifies the actual worker and offline navigation.
test.use({serviceWorkers:'block'});

async function fixture(count=0){
 const a=await academy(),second=randomUUID();
 expect((await a.db.rpc('save_location',{p_org:a.org.id,p_id:second,p_name:'Sede Sur ficticia',p_timezone:'Europe/Dublin'})).error).toBeNull();
 maintenance(`update public.organizations set disciplines=ARRAY['BJJ','Judo','Grappling'] where id='${a.org.id}'`);
 for(let i=0;i<count;i++)expect((await a.db.rpc('save_student',{p_org:a.org.id,p_location:i%2?second:a.location,p_id:randomUUID(),p_name:`Alumno similar ${String(i).padStart(3,'0')}`,p_discipline:'Judo',p_grade:'',p_active:true})).error).toBeNull();
 return {...a,second};
}
async function shot(page:Page,name:string){mkdirSync('.local/ux-audit',{recursive:true});await page.screenshot({path:`.local/ux-audit/${name}.png`,animations:'disabled',scale:'css'});}

test('students preserve filters, draft, errors and confirmed single save through profile and back',async({page},info)=>{
 const a=await fixture(55),search='q=Alumno&discipline=Judo&status=active&page=1',list=`${a.base}/students?${search}`;
 await login(page,a,list);await expect(page.locator('.student-table tbody tr')).toHaveCount(25);
 await page.locator('.student-name').first().click();await page.getByRole('link',{name:'Volver a alumnos',exact:true}).first().click();await expect(page.locator('main h1')).toHaveText('Alumnos');
 for(const [key,value] of new URLSearchParams(search))expect(new URL(page.url()).searchParams.get(key)).toBe(value);
 await page.reload();await expect(page.locator('.students-filters input[type=search]')).toHaveValue('Alumno');
 const add=page.getByRole('button',{name:'Añadir alumno',exact:true}).first();await add.click();
 const dialog=page.getByRole('dialog'),form=dialog.locator('form'),name=form.getByLabel('Nombre y apellidos',{exact:true});
 await expect(name).toBeFocused();await expect(form.locator('[name=location_id]')).toHaveValue('');await expect(form.locator('[name=discipline]')).toHaveValue('Judo');
 await name.fill('Nueva ficha ficticia');await form.getByRole('button',{name:'Guardar y abrir ficha'}).click();await expect(form.locator('[name=location_id]')).toBeFocused();
 await form.locator('[name=location_id]').selectOption(a.second);await page.keyboard.press('Escape');await expect(dialog).not.toBeVisible();await expect(add).toBeFocused();
 await add.click();await expect(name).toHaveValue('Nueva ficha ficticia');await expect(form.locator('[name=location_id]')).toHaveValue(a.second);
 await form.getByLabel('Fecha de nacimiento (opcional)',{exact:true}).fill('2099-01-01');await form.getByRole('button',{name:'Guardar y abrir ficha'}).click();
 await expect(form.getByRole('alert')).toContainText('fecha de nacimiento');await expect(form.getByRole('alert')).toBeFocused();await expect(name).toHaveValue('Nueva ficha ficticia');
 await form.getByLabel('Fecha de nacimiento (opcional)',{exact:true}).fill('2000-05-02');
 await page.context().setOffline(true);await form.getByRole('button',{name:'Guardar y abrir ficha'}).click();await expect(form.getByRole('alert')).toContainText('Sin conexión');await page.context().setOffline(false);
 let failedPosts=0;await page.route('**/students?**',route=>{if(route.request().method()==='POST'){failedPosts++;return route.abort('failed');}return route.continue();});
 await form.getByRole('button',{name:'Guardar y abrir ficha'}).click();await expect(form.getByRole('alert')).toContainText('No hemos podido confirmar');await expect(name).toHaveValue('Nueva ficha ficticia');await page.unrouteAll();
 expect(failedPosts).toBe(1);await shot(page,`after-network-${info.project.name}`);
 let posts=0,release!:()=>void;const gate=new Promise<void>(resolve=>release=resolve);
 await page.route('**/students?**',async route=>{if(route.request().method()==='POST'){posts++;await gate;}await route.continue();});
 const save=form.getByRole('button',{name:'Guardar y abrir ficha'});await save.click();await expect(form).toHaveAttribute('aria-busy','true');await page.keyboard.press('Enter');await page.keyboard.press('Escape');await expect(dialog).toBeVisible();
 release();await expect(page.locator('main h1')).toHaveText('Nueva ficha ficticia');expect(posts).toBe(1);await page.unrouteAll();
 await page.reload();await expect(page.locator('main h1')).toHaveText('Nueva ficha ficticia');
 const saved=await a.db.from('students').select('id,location_id,discipline,grade').eq('organization_id',a.org.id).eq('name','Nueva ficha ficticia');expect(saved.data).toHaveLength(1);expect(saved.data![0]).toMatchObject({location_id:a.second,discipline:'Judo',grade:''});
 await expect(page.locator('.student-belt .belt-ribbon')).toHaveCount(0);
 await page.getByRole('link',{name:'Volver a alumnos',exact:true}).first().click();await expect(page.locator('main h1')).toHaveText('Alumnos');for(const [key,value] of new URLSearchParams(search))expect(new URL(page.url()).searchParams.get(key)).toBe(value);
 await expect(page.locator('.student-table')).not.toContainText('Nueva ficha ficticia');
 await page.getByRole('link',{name:'Limpiar búsqueda y filtros'}).click();await expect(page.locator('.students-filters input[type=search]')).toHaveValue('');await expect(page.locator('.students-filters select').last()).toHaveValue('');
 await shot(page,`after-list-${info.project.name}`);
});

test('discipline defaults, graduation, keyboard and close preserve explicit choices',async({page},info)=>{
 const a=await fixture();await login(page,a,`${a.base}/students?location=${a.second}`);await expect(page.locator('.student-create-dialog')).not.toBeVisible();
 await page.getByRole('button',{name:'Añadir alumno',exact:true}).first().click();const dialog=page.getByRole('dialog'),form=dialog.locator('form');
 await expect(form.locator('[name=location_id]')).toHaveValue(a.second);await expect(form.locator('[name=discipline]')).toHaveValue('');
 await form.getByLabel('Nombre y apellidos',{exact:true}).fill('Prueba de grados');await form.locator('[name=discipline]').selectOption('BJJ');
 const belt=form.getByRole('combobox',{name:'Cinturón o nivel, si lo conoces',exact:true});await belt.selectOption('blue');await form.locator('[name=discipline]').selectOption('Grappling');
 await expect(belt.locator('option')).toHaveCount(2);await expect(form.locator('[name=grade]')).toHaveValue('');await expect(form.locator('.belt-preview')).toHaveCount(0);
 await belt.selectOption('custom');await form.getByLabel('Nombre del cinturón o nivel',{exact:true}).fill('Intermedio');
 await page.keyboard.press('Escape');await page.getByRole('button',{name:'Añadir alumno',exact:true}).first().click();await expect(form.getByLabel('Nombre del cinturón o nivel',{exact:true})).toHaveValue('Intermedio');
 await dialog.getByRole('button',{name:'Cerrar',exact:true}).focus();await page.keyboard.press('Shift+Tab');expect(await page.evaluate(()=>Boolean(document.activeElement?.closest('dialog')))).toBe(true);
 await shot(page,`after-create-${info.project.name}`);await form.getByRole('button',{name:'Guardar y abrir ficha'}).click();await expect(page.locator('main h1')).toHaveText('Prueba de grados');await expect(page.locator('.student-belt')).toContainText('Intermedio');await page.reload();await expect(page.locator('.student-belt')).toContainText('Intermedio');
});

test('shared location control prevents arbitrary class and inventory selection and handles failed save',async({page})=>{
 const a=await fixture();await login(page,a,`${a.base}/classes?view=sessions`);await page.getByRole('link',{name:'Añadir sesión puntual',exact:true}).first().click();const form=page.locator('#class-form form');
 await expect(form.locator('[name=location_id]')).toHaveValue('');await form.locator('[name=title]').fill('Clase de prueba UX');await form.locator('[name=location_id]').selectOption(a.second);await form.locator('[name=discipline]').selectOption('BJJ');await form.locator('[name=starts_at]').fill('2026-10-20T18:00');
 let aborted=0;await page.route(url=>url.pathname.startsWith(`${a.base}/classes`),route=>{if(route.request().method()==='POST'){aborted++;return route.abort('failed');}return route.continue();});await form.getByRole('button',{name:'Guardar',exact:true}).click();await expect(form.getByRole('alert')).toContainText('No hemos podido confirmar');await expect(form.locator('[name=title]')).toHaveValue('Clase de prueba UX');expect(aborted).toBe(1);await page.unrouteAll();
 await form.getByRole('button',{name:'Guardar',exact:true}).click();await expect(page.locator('main h1')).toHaveText('Clase de prueba UX');expect((await a.db.from('class_sessions').select('id').eq('organization_id',a.org.id).eq('title','Clase de prueba UX')).data).toHaveLength(1);
 expect((await a.db.rpc('create_stock_product',{p_org:a.org.id,p_id:randomUUID(),p_name:'Producto ficticio de ámbito',p_variant:'Standard',p_sku:'',p_price:100,p_location:a.location,p_quantity:1})).error).toBeNull();
 await page.goto(`${a.base}/inventory`);await page.getByRole('button',{name:'Actualizar unidades',exact:true}).click();await expect(page.getByRole('dialog').locator('select[name=location_id]')).toHaveValue('');await page.getByRole('dialog').getByRole('button',{name:'Cerrar',exact:true}).click();
 await page.goto(`${a.base}/inventory?location=${a.second}`);await page.getByRole('button',{name:'Actualizar unidades',exact:true}).click();await expect(page.getByRole('dialog').locator('select[name=location_id]')).toHaveValue(a.second);
});

test('limited roles keep enrolment separate from financial access and expired session returns to login',async({page})=>{
 const a=await fixture(2);for(const role of ['admin','manager','instructor']){
  const u=await identity('ux-'+role);maintenance(`insert into public.organization_memberships(organization_id,user_id,role) values('${a.org.id}','${u.id}','${role}');${role==='admin'?'':`insert into public.staff_location_scopes values('${a.org.id}','${u.id}','${a.location}');`}`);
  await page.context().clearCookies();await login(page,u,`${a.base}/students`);await expect(page.locator('.student-table tbody tr')).toHaveCount(role==='admin'?2:1);
  await expect(page.locator('.student-status').first()).toContainText('Activo');await expect(page.locator('.student-status').first()).toContainText('Revisar en recepción');
  const add=page.getByRole('button',{name:'Añadir alumno',exact:true});if(role==='instructor')await expect(add).toHaveCount(0);else{await add.first().click();if(role==='manager')await expect(page.locator('dialog [name=location_id]')).toHaveValue(a.location);await page.keyboard.press('Escape');}
  await page.locator('.student-name').first().click();if(role==='instructor'){await expect(page.locator('input[name=identity_number]')).toHaveCount(0);await expect(page.getByText('Registrar pago',{exact:true})).toHaveCount(0);}else await expect(page.locator('input[name=identity_number]')).toBeVisible();
 }
 await page.context().clearCookies();await page.reload();await expect(page).toHaveURL(/\/es\/login/);
});

test('lost server response keeps the creation identifier and retry does not duplicate the pupil',async({page})=>{
 const a=await fixture();await login(page,a,`${a.base}/students`);await page.getByRole('button',{name:'Añadir alumno',exact:true}).first().click();const form=page.getByRole('dialog').locator('form');
 await form.getByLabel('Nombre y apellidos',{exact:true}).fill('Respuesta perdida ficticia');await form.locator('[name=location_id]').selectOption(a.location);await form.locator('[name=discipline]').selectOption('BJJ');const id=await form.locator('[name=id]').inputValue();
 await page.route('**/students',async route=>{if(route.request().method()==='POST'){await route.fetch();await route.abort('failed');}else await route.continue();});
 await form.getByRole('button',{name:'Guardar y abrir ficha'}).click();await expect(form.getByRole('alert')).toContainText('No hemos podido confirmar');await expect(form.locator('[name=id]')).toHaveValue(id);
 expect((await a.db.from('students').select('id').eq('organization_id',a.org.id).eq('name','Respuesta perdida ficticia')).data).toEqual([{id}]);await page.unrouteAll();
 await form.getByRole('button',{name:'Guardar y abrir ficha'}).click();await expect(page.locator('main h1')).toHaveText('Respuesta perdida ficticia');expect((await a.db.from('students').select('id').eq('organization_id',a.org.id).eq('name','Respuesta perdida ficticia')).data).toEqual([{id}]);
});

test('one payer receives separate individual offers for two students without entering administration',async({page,browser})=>{
 const a=await fixture(),offers:string[]=[],names=['Cuota hijo ficticio A','Cuota hijo ficticio B'];
 const rpc=async(name:string,args:Record<string,unknown>)=>{const r=await a.db.rpc(name,args);expect(r.error).toBeNull();return r.data;};
 await rpc('save_billing_entity',{p_org:a.org.id,p_location:a.location,p_id:randomUUID(),p_name:'Entidad familiar ficticia',p_country:'ES'});
 await login(page,a,`${a.base}/students`);
 for(const [index,name] of names.entries()){
  const pupil=randomUUID(),plan=randomUUID();await rpc('save_student',{p_org:a.org.id,p_location:a.location,p_id:pupil,p_name:`Alumno familiar ficticio ${index}`,p_discipline:'BJJ',p_grade:'',p_active:true});
  await rpc('create_plan',{p_org:a.org.id,p_location:a.location,p_id:plan,p_name:name,p_amount:(index+5)*1000});
  await rpc('create_student_contract',{p_id:randomUUID(),p_plan:plan,p_student:pupil,p_payer_name:'Tutor ficticio',p_payer_email:`family-${a.org.id}@example.test`,p_start:new Date().toISOString().slice(0,10),p_terms:'Condiciones ficticias del recorrido local de auditoría.',p_provider:'manual'});
  await page.goto(`${a.base}/students/${pupil}`);await page.getByText('Enlace para el pagador',{exact:true}).click();await page.getByRole('button',{name:'Crear enlace y QR',exact:true}).click();const link=page.getByLabel('Enlace personal',{exact:true});await expect(link).toBeVisible();offers.push(await link.inputValue());
 }
 expect(offers[0]===offers[1]).toBe(false);
 for(const [index,url] of offers.entries()){
  const context=await browser.newContext(),payer=await context.newPage();await payer.goto(url);await expect(payer.getByRole('heading',{name:'Tu cuota',exact:true})).toBeVisible();await expect(payer.getByText(names[index],{exact:true})).toBeVisible();await expect(payer.getByText(names[1-index],{exact:true})).toHaveCount(0);await expect(payer.locator('.app-sidebar')).toHaveCount(0);await context.close();
 }
});

test('closing keeps a draft and cancelling a navigation warning returns to the same entries',async({page})=>{
 const a=await fixture();await login(page,a,`${a.base}/students`);const open=page.getByRole('button',{name:'Añadir alumno',exact:true}).first();await open.click();await page.getByRole('dialog').getByLabel('Nombre y apellidos',{exact:true}).fill('Borrador ficticio');await page.keyboard.press('Escape');
 let warned=false;page.once('dialog',async dialog=>{expect(dialog.type()).toBe('confirm');warned=true;await dialog.dismiss();});await page.getByRole('link',{name:'Importar CSV',exact:true}).click();expect(warned).toBe(true);await expect(page.locator('main h1')).toHaveText('Alumnos');await open.click();await expect(page.getByRole('dialog').getByLabel('Nombre y apellidos',{exact:true})).toHaveValue('Borrador ficticio');
 await page.keyboard.press('Escape');const documentOrigin=await page.evaluate(()=>performance.timeOrigin);await page.locator('.students-filters input[type=search]').fill('Alumno');await page.locator('.students-filters button').click();await expect.poll(()=>new URL(page.url()).searchParams.get('q')).toBe('Alumno');expect(await page.evaluate(()=>performance.timeOrigin)).toBe(documentOrigin);await open.click();await expect(page.getByRole('dialog').getByLabel('Nombre y apellidos',{exact:true})).toHaveValue('Borrador ficticio');
});
