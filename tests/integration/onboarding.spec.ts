import {test,expect} from '@playwright/test';
import {randomUUID} from 'node:crypto';
import {identity,login} from './fixtures';

test('one team, two locations, save and resume, correct names and dashboard logo',async({page})=>{
 const actor=await identity('onboarding');await login(page,actor);
 await expect(page.getByRole('heading',{name:'Tu equipo',exact:true})).toBeVisible();
 await page.getByLabel('Nombre del equipo',{exact:true}).fill('Equipo Horizonte sintético');
 await page.locator('input[name="terms_accepted"]').check();await page.getByRole('button',{name:'Continuar a mis sedes',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Añadir sede 1',exact:true})).toBeVisible();
 await expect(page.getByLabel('Nombre de la sede',{exact:true})).toHaveValue('Equipo Horizonte sintético');
 await page.getByLabel('Nombre de la sede',{exact:true}).fill('Academia Horizonte Norte sintético');
 await page.getByRole('combobox',{name:'Hora local de esta sede',exact:true}).selectOption('Europe/Dublin');
 await page.getByRole('button',{name:'Guardar sede 1',exact:true}).click();
 await expect(page.getByRole('link',{name:'Añadir sede 2',exact:true})).toBeVisible();
 await page.reload();await expect(page.locator('.location-list li')).toHaveCount(1);
 await page.getByRole('link',{name:'Añadir sede 2',exact:true}).click();
 await expect(page.getByLabel('Nombre de la sede',{exact:true})).toHaveValue('');
 await page.getByLabel('Nombre de la sede',{exact:true}).fill('Academia Horizonte Centro sintético');
 await page.getByRole('combobox',{name:'Hora local de esta sede',exact:true}).selectOption('Europe/Madrid');
 await page.getByRole('button',{name:'Guardar y salir',exact:true}).click();
 await expect(page).toHaveURL(/\/es\/login$/);await login(page,actor);
 await expect(page.getByRole('heading',{name:'Tus sedes',exact:true})).toBeVisible();
 await expect(page.locator('.location-list li')).toHaveCount(2);
 expect((await actor.db.auth.signInWithPassword({email:actor.email,password:actor.password})).error).toBeNull();
 const org=(await actor.db.from('organizations').select('*').single()).data!;
 const trial=(await actor.db.from('saas_accounts').select('*').single()).data!;
 const locations=(await actor.db.from('locations').select('*').order('created_at').order('id')).data!;
 expect(locations.map(l=>[l.name,l.timezone])).toEqual([['Academia Horizonte Norte sintético','Europe/Dublin'],['Academia Horizonte Centro sintético','Europe/Madrid']]);
 await page.getByRole('link',{name:'Volver a mi equipo',exact:true}).click();
 await expect(page.getByLabel('Nombre del equipo',{exact:true})).toHaveValue('Equipo Horizonte sintético');
 await page.getByLabel('Nombre del equipo',{exact:true}).fill('Equipo Horizonte revisado');
 await page.getByRole('button',{name:'Guardar y continuar',exact:true}).click();
 await page.getByRole('link',{name:'Editar sede 2',exact:true}).click();
 await page.getByLabel('Nombre de la sede',{exact:true}).fill('Mislata revisada');
 await page.getByRole('button',{name:'Guardar sede 2',exact:true}).click();
 await expect(page.locator('#location-editor')).toHaveCount(0);
 await expect(page.locator('.location-list li')).toHaveCount(2);
 for(const [language,title] of [['EN','Your locations'],['PT','Os seus locais'],['ES','Tus sedes']]){
  await page.getByRole('link',{name:language,exact:true}).click();
  await expect(page.getByRole('heading',{name:title,exact:true})).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
 await page.getByRole('button',{name:'Configurar horario semanal',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Horarios',exact:true})).toBeVisible();
 await expect(page.getByText('Paso opcional',{exact:true})).toBeVisible();
 const schedule=page.locator('.weekly-schedule');
 await expect(schedule.getByRole('heading',{name:'Academia Horizonte Norte sintético',exact:true})).toBeVisible();
 await schedule.getByRole('link',{name:'Mislata revisada',exact:true}).click();
 await expect(schedule.getByRole('heading',{name:'Mislata revisada',exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Terminar y abrir mi panel',exact:true}).click();
 await expect(page).toHaveURL(new RegExp(`/app/o/${org.slug}$`));
 const base=new URL(page.url()).pathname;
 await page.goto(`${base}/settings#team-logo`);await page.getByText('Cambiar el nombre del equipo',{exact:true}).click();
 await page.getByLabel('Nombre del equipo',{exact:true}).fill('Equipo definitivo sintético');
 await page.getByRole('button',{name:'Guardar nombre',exact:true}).click();await expect(page.locator('form').filter({has:page.getByRole('button',{name:'Guardar nombre',exact:true})}).getByRole('status')).toHaveText('Guardado');
 await page.reload();await expect(page.locator('.team-identity .team-name')).toHaveText('Equipo definitivo sintético');
 await page.getByRole('link',{name:'gymindex, ir al resumen',exact:true}).click();await expect(page).toHaveURL(new RegExp(`${base}$`));
 const viewport=page.viewportSize()!;await page.setViewportSize({width:320,height:740});
 const brand=await page.getByRole('link',{name:'gymindex, ir al resumen',exact:true}).boundingBox(),switcher=await page.locator('.org-switch').boundingBox();
 expect(brand!.x+brand!.width).toBeLessThanOrEqual(switcher!.x);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await page.setViewportSize(viewport);
 if(viewport.width<=720){await page.getByRole('button',{name:'Menú',exact:true}).click();await page.getByRole('link',{name:'Sedes y personal',exact:true}).click();}else await page.goto(`${base}/team`);
 await expect(page.getByRole('heading',{name:'Sedes y personal',exact:true})).toBeVisible();
 await page.getByRole('link',{name:'Editar sede 1',exact:true}).click();await page.getByLabel('Nombre de la sede',{exact:true}).fill('Cork revisada');
 await page.getByRole('button',{name:'Guardar sede 1',exact:true}).click();await expect(page.locator('.location-list li')).toHaveCount(2);await expect(page.locator('.location-list')).toContainText('Cork revisada');
 const after=(await actor.db.from('organizations').select('*').single()).data!;
 expect({...after,name:org.name}).toEqual(org);
 expect((await actor.db.from('saas_accounts').select('*').single()).data).toEqual(trial);
 expect((await actor.db.from('locations').select('*').order('created_at').order('id')).data?.map(l=>[l.id,l.timezone])).toEqual(locations.map(l=>[l.id,l.timezone]));
 expect((await actor.db.from('onboarding_progress').select('completed_at').single()).data?.completed_at).toBeTruthy();
 await page.goto('/es/onboarding');await expect(page).toHaveURL(new RegExp(`${base}$`));
});

test('legacy progress resumes safely, invalid step does not skip locations and an unknown location is not editable',async({page})=>{
 const actor=await identity('onboarding-legacy');
 const created=await actor.db.rpc('create_organization',{p_name:'Equipo anterior sintético',p_country:'ES',p_timezone:'Europe/Madrid',p_locale:'es',p_disciplines:['BJJ']});expect(created.error).toBeNull();const org=created.data;
 await login(page,actor);
 await expect(page.getByRole('heading',{name:'Añadir sede 1',exact:true})).toBeVisible();
 for(const step of [1,2,3,4]){
  expect((await actor.db.rpc('save_onboarding',{p_org:org,p_step:step})).error).toBeNull();
  await page.goto('/es/onboarding?step=3');await expect(page.getByRole('heading',{name:'Añadir sede 1',exact:true})).toBeVisible();
 }
 expect((await actor.db.rpc('save_location',{p_org:org,p_id:randomUUID(),p_name:'Sede anterior sintética',p_timezone:'Europe/Dublin'})).error).toBeNull();
 for(const step of [1,2,3,4]){
  expect((await actor.db.rpc('save_onboarding',{p_org:org,p_step:step})).error).toBeNull();
  await page.goto('/es/onboarding?step=2.5');await expect(page.getByRole('heading',{name:step===4?'Horarios':'Tus sedes',exact:true})).toBeVisible();
 }
 await page.goto(`/es/onboarding?step=2&edit=${randomUUID()}`);await expect(page.locator('#location-editor')).toHaveCount(0);await expect(page.locator('.location-list li')).toHaveCount(1);
});
