import {test,expect,type Page} from '@playwright/test';
import {randomUUID} from 'node:crypto';
import {mkdirSync} from 'node:fs';
import {academy,identity,login,maintenance} from './fixtures';

async function navigation(page:Page){
 if(page.viewportSize()!.width<=720){
  if(!await page.getByRole('dialog').isVisible())await page.locator('.mobile-app-nav button').click();
  return page.getByRole('dialog').getByRole('navigation');
 }
 return page.locator('.desktop-app-nav');
}

test('modules lead to real pages, preserve detail selection and stay consistent in three languages',async({page,baseURL},testInfo)=>{
 const actor=await academy(),student=randomUUID(),session=randomUUID();
 expect((await actor.db.rpc('save_student',{p_org:actor.org.id,p_location:actor.location,p_id:student,p_name:'Alumno de navegación',p_discipline:'BJJ',p_grade:'Blanco',p_active:true})).error).toBeNull();
 expect((await actor.db.rpc('save_session',{p_org:actor.org.id,p_location:actor.location,p_id:session,p_title:'Clase de navegación',p_discipline:'BJJ',p_local_start:'2026-10-20T18:00',p_duration:60,p_status:'scheduled'})).error).toBeNull();
 const errors:string[]=[];page.on('pageerror',error=>errors.push(error.message));
 await login(page,actor);
 const nav=await navigation(page);
 await expect(nav.getByRole('heading')).toHaveText(['Día a día','Administración','Equipo','Personal']);
 await expect(nav.getByRole('link')).toHaveText(['Resumen','Alumnos','Clases y asistencias','Fotos de clase','Cuotas y cobros','Material y ventas','Informes','Sedes y personal','Configuración','Mi progreso como alumno']);
 for(const [label,path] of [['Alumnos','students'],['Clases y asistencias','classes'],['Fotos de clase','photos'],['Cuotas y cobros','payments'],['Material y ventas','inventory'],['Informes','reports'],['Sedes y personal','team'],['Configuración','settings'],['Resumen','']]){
  await (await navigation(page)).getByRole('link',{name:label,exact:true}).click();
  await expect(page).toHaveURL(`${baseURL}${actor.base}${path?`/${path}`:''}`);
  await expect(page.locator('main h1')).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth)).toBe(true);
  await expect(page.getByRole('dialog')).not.toBeVisible();
  await expect((await navigation(page)).locator('[aria-current="page"]')).toHaveText(label);
 }
 for(const [path,label] of [[`students/${student}`,'Alumnos'],[`classes/${session}`,'Clases y asistencias']]){
  await (await navigation(page)).getByRole('link',{name:label,exact:true}).click();
  const list=path.startsWith('classes/')?'view=history':'';
  if(list)await page.getByRole('link',{name:'Historial',exact:true}).click();
  const href=`${actor.base}/${path}?${new URLSearchParams({list})}`;
  await page.locator(`main a[href="${href}"]`).last().click();
  await expect(page).toHaveURL(`${baseURL}${href}`);
  await expect((await navigation(page)).locator('[aria-current="page"]')).toHaveText(label);
 }
 await (await navigation(page)).getByRole('link',{name:'Configuración',exact:true}).click();
 await page.locator('.settings-group>summary').filter({hasText:'Fotos y reconocimiento'}).click();await page.getByRole('link',{name:'Ver estado y revisiones',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Procesamiento facial desactivado'})).toBeVisible();
 await expect((await navigation(page)).locator('[aria-current="location"]')).toHaveText('Configuración');
 await (await navigation(page)).getByRole('link',{name:'Resumen',exact:true}).click();
 await expect(page).toHaveURL(`${baseURL}${actor.base}`);
 for(const [locale,groups,labels] of [
  ['en',['Day to day','Administration','Team','Personal'],['Overview','Students','Classes and attendance','Class photos','Fees and payments','Equipment and sales','Reports','Locations and staff','Settings','My progress as a student']],
  ['pt',['Dia a dia','Administração','Equipa','Pessoal'],['Resumo','Alunos','Aulas e presenças','Fotografias de aula','Quotas e pagamentos','Material e vendas','Relatórios','Locais e colaboradores','Definições','O meu progresso como aluno']],
 ] as const){
  await page.locator('.app-language-menu summary').click();
  const language=page.locator('.app-topbar').getByRole('link',{name:locale==='en'?'English':'Português',exact:true});
  await expect(language).toHaveAttribute('href',`/${locale}/app/o/${actor.org.slug}`);
  await language.click();
  await expect(page).toHaveURL(`${baseURL}/${locale}/app/o/${actor.org.slug}`);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth)).toBe(true);
  const localized=await navigation(page);
  await expect(localized.getByRole('heading')).toHaveText([...groups]);
  await expect(localized.getByRole('link')).toHaveText([...labels]);
  if(await page.getByRole('dialog').isVisible())await page.getByRole('dialog').getByRole('button',{name:/^(Cerrar menú|Close menu|Fechar menu)$/}).click();
 }
 await page.locator('.app-language-menu summary').click();
 await page.locator('.app-topbar').getByRole('link',{name:'Español',exact:true}).click();
 await expect(page).toHaveURL(`${baseURL}${actor.base}`);
 mkdirSync('.local/qa',{recursive:true});
 await page.context().storageState({path:`.local/qa/navigation-${testInfo.project.name}.json`});
 expect(errors).toEqual([]);
});

test('mobile menu traps focus, restores scrolling and remains usable on small screens',async({page,baseURL})=>{
 await page.setViewportSize({width:390,height:844});
 const actor=await academy();await login(page,actor);
 const more=page.getByRole('button',{name:'Menú',exact:true}),dialog=page.getByRole('dialog');
 await more.click();await expect(more).toHaveAttribute('aria-expanded','true');
 await expect(dialog.getByRole('button',{name:'Cerrar menú'})).toBeFocused();
 // A scrollable native dialog can itself receive focus before its links.
 await page.keyboard.press('Shift+Tab');
 expect(await dialog.evaluate(el=>el.contains(document.activeElement))).toBe(true);
 await page.keyboard.press('Tab');await expect(dialog.getByRole('button',{name:'Cerrar menú'})).toBeFocused();
 expect(await page.evaluate(()=>document.body.style.overflow)).toBe('hidden');
 await page.keyboard.press('Escape');await expect(dialog).not.toBeVisible();await expect(more).toBeFocused();
 await expect(more).toHaveAttribute('aria-expanded','false');
 await expect.poll(()=>page.evaluate(()=>document.body.style.overflow)).toBe('');
 await more.click();await dialog.getByRole('link',{name:'Cuotas y cobros'}).click();
 await expect(page).toHaveURL(`${baseURL}${actor.base}/payments`);
 await expect(dialog).not.toBeVisible();await expect(more).toHaveAttribute('aria-current','true');
 await more.click();await page.mouse.click(10,10);await expect(dialog).not.toBeVisible();
 for(const width of [320,390,720]){
  await page.setViewportSize({width,height:740});await more.click();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  expect(await dialog.evaluate(el=>el.scrollWidth<=el.clientWidth)).toBe(true);
  await dialog.getByRole('link',{name:'Configuración',exact:true}).click();
  await expect(page).toHaveURL(`${baseURL}${actor.base}/settings`);
  await expect(page.locator('main h1')).toHaveText('Configuración');
  await expect(dialog).not.toBeVisible();
 }
 await more.click();await page.setViewportSize({width:1280,height:600});
 await expect(dialog).not.toBeVisible();
 await expect.poll(()=>page.evaluate(()=>document.body.style.overflow)).toBe('');
 await expect(page.locator('.desktop-app-nav')).toBeVisible();
 await expect(page.locator('.sidebar-bottom button')).toBeInViewport();
 const settings=page.locator('.desktop-app-nav').getByRole('link',{name:'Configuración',exact:true});
 await settings.scrollIntoViewIfNeeded();await expect(settings).toBeInViewport();
 await settings.click();await expect(page.locator('main h1')).toHaveText('Configuración');
 await page.setViewportSize({width:390,height:844});await more.click();
 await dialog.getByRole('button',{name:'Cerrar menú'}).click();await expect(more).toBeFocused();
 await expect.poll(()=>page.evaluate(()=>document.body.style.overflow)).toBe('');
});

test('instructor and manager menus match server permissions without empty modules',async({page})=>{
 const actor=await academy();
 for(const role of ['instructor','manager'] as const){
  const staff=await identity(`navigation-${role}`);
  // Only newly created synthetic identities and organization are provisioned.
  maintenance(`insert into public.organization_memberships(organization_id,user_id,role) values('${actor.org.id}','${staff.id}','${role}'); insert into public.staff_location_scopes values('${actor.org.id}','${staff.id}','${actor.location}');`);
  await login(page,staff,actor.base);
  const nav=await navigation(page);
  await expect(nav.getByRole('heading')).toHaveText(role==='instructor'?['Día a día','Equipo','Personal']:['Día a día','Administración','Equipo','Personal']);
  await expect(nav.getByRole('link',{name:'Sedes y personal',exact:true})).toHaveCount(0);
  if(role==='instructor')await expect(nav.getByRole('link')).toHaveText(['Resumen','Alumnos','Clases y asistencias','Fotos de clase','Configuración','Mi progreso como alumno']);
  else await expect(nav.getByRole('link',{name:'Cuotas y cobros',exact:true})).toBeVisible();
  for(const path of role==='instructor'?['payments','inventory','reports','team']:['team']){
   await page.goto(`${actor.base}/${path}`);
   await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute('content',/noindex/);
   // Production streaming may retain a hidden shell; restricted modules must not render.
   await expect(page.locator('.app-shell')).toBeHidden();
   await expect(page.locator('.app-shell #app-main table, .app-shell #app-main form')).toHaveCount(0);
   await expect(page.locator('main h1')).toHaveText('404');
  }
  await page.goto(`${actor.base}/settings#account`);
  await page.locator('.settings-list').getByRole('button',{name:'Cerrar sesión',exact:true}).click();
  await expect(page).toHaveURL(/\/es\/login$/);
 }
});
