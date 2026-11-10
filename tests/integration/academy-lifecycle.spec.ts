import {test,expect} from '@playwright/test';
import {randomUUID} from 'node:crypto';
import {mkdirSync} from 'node:fs';
import {academy,login,maintenance} from './fixtures';

test('student grade, inactive attendance history, cancellation and expired trial',async({page},testInfo)=>{
 const actor=await academy(),student=randomUUID();
 expect((await actor.db.rpc('save_student',{p_org:actor.org.id,p_location:actor.location,p_id:student,p_name:'Alumno del historial',p_discipline:'BJJ',p_grade:'Blanco',p_active:true})).error).toBeNull();
 await login(page,actor);
 await page.goto(`${actor.base}/classes`);
 await page.getByLabel('Nombre de la clase',{exact:true}).fill('Clase del historial');
 await page.getByLabel('Fecha y hora',{exact:true}).fill('2026-10-20T18:00');
 await page.locator('#new').getByRole('button',{name:'Guardar',exact:true}).click();
 const classLink=page.getByRole('link',{name:'Clase del historial',exact:true});
 await expect(classLink).toBeVisible();
 const classPath=(await classLink.getAttribute('href'))!;
 await classLink.click();
 await page.getByRole('button',{name:'Marcar presente',exact:true}).click();
 await expect(page.getByRole('button',{name:'Quitar presencia',exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Terminar lista',exact:true}).click();
 await expect(page.getByRole('button',{name:'Guardar cambios',exact:true})).toBeDisabled();
 await page.goto(`${actor.base}/students/${student}?page=2`);
 await page.getByLabel('Cinturón o grado',{exact:true}).fill('Azul');
 await page.getByRole('combobox',{name:'Estado',exact:true}).selectOption('false');
 await page.locator('#new').getByRole('button',{name:'Guardar',exact:true}).click();
 await expect(page.getByRole('status')).toHaveText('Guardado');
 await page.reload();
 await expect(page.getByLabel('Cinturón o grado',{exact:true})).toHaveValue('Azul');
 await expect(page.getByRole('combobox',{name:'Estado',exact:true})).toHaveValue('false');
 await expect(page.getByText('Presente',{exact:true})).toBeVisible();
 await page.goto(classPath);
 const row=page.locator('#attendance').getByRole('listitem').filter({hasText:'Alumno del historial'});
 await expect(row).toBeVisible();
 await expect(row).toContainText('Presente');
 await expect(row).toContainText('Inactivo');
 await expect(row.getByRole('button',{name:'Quitar presencia',exact:true})).toBeEnabled();
 await expect(page.locator('.section-toolbar .status-pill')).toHaveText('1 / 1');
 // V3 retains historical presence even when the class is cancelled.
 expect((await actor.db.from('attendance_records').select('present').eq('student_id',student)).data).toEqual([{present:true}]);
 await page.goto(`${actor.base}/students/${student}`);
 await page.getByRole('combobox',{name:'Estado',exact:true}).selectOption('true');
 await page.locator('#new').getByRole('button',{name:'Guardar',exact:true}).click();
 await expect(page.getByRole('status')).toHaveText('Guardado');
 await page.goto(classPath);
 await page.getByRole('combobox',{name:'Estado',exact:true}).selectOption('cancelled');
 await page.locator('#new').getByRole('button',{name:'Guardar',exact:true}).click();
 await expect(page.getByRole('status')).toHaveText('Guardado');
 await expect(page.getByRole('button',{name:'Quitar presencia',exact:true})).toHaveCount(0);
 await page.reload();
 await expect(page.getByRole('combobox',{name:'Estado',exact:true})).toHaveValue('cancelled');
 await expect(page.locator('.app-page-heading .status-pill')).toHaveText('Cancelada');
 maintenance(`update public.saas_accounts set trial_ends_at=now()-interval '1 day' where organization_id='${actor.org.id}'`);
 await page.reload();
 await expect(page.locator('.trial-banner')).toContainText('Tus datos siguen disponibles');
 await expect(page.getByText('La carga de nuevas fotos está desactivada porque tu acceso es de solo consulta.',{exact:true})).toBeVisible();
 await expect(page.locator('#new')).toHaveCount(0);
 await expect(page.getByRole('button',{name:'Quitar presencia',exact:true})).toHaveCount(0);
 expect((await actor.db.rpc('save_student',{p_org:actor.org.id,p_location:actor.location,p_id:student,p_name:'Blocked',p_discipline:'BJJ',p_grade:'Azul',p_active:true})).error?.message).toContain('trial_expired');
 maintenance(`update public.saas_accounts set status='cancelled' where organization_id='${actor.org.id}'`);
 await page.reload();await expect(page.locator('.trial-banner')).toContainText('modo de consulta');
 await expect(page.locator('.trial-banner')).not.toContainText('La prueba ha terminado');
 mkdirSync('.local/qa',{recursive:true});
 await page.screenshot({path:`.local/qa/lifecycle-${testInfo.project.name}.png`,fullPage:true,caret:'initial'});
 // Synthetic session only, in an ignored directory for an independent CLI inspection.
 await page.context().storageState({path:`.local/qa/lifecycle-${testInfo.project.name}.json`});
});

test('class history is paginated and filters survive navigation',async({page})=>{
 const actor=await academy();
 // Bounded fixture: enough classes to expose the previous silent 100-row cutoff.
 for(let index=0;index<101;index++){
  expect((await actor.db.rpc('save_session',{p_org:actor.org.id,p_location:actor.location,p_id:randomUUID(),p_title:`Archivo ${String(index).padStart(3,'0')}`,p_discipline:'BJJ',p_local_start:'2026-10-20T18:00',p_duration:60,p_status:'completed'})).error).toBeNull();
 }
 await login(page,actor);
 await page.goto(`${actor.base}/classes?q=Archivo&location=${actor.location}`);
 await expect(page.locator('tbody tr')).toHaveCount(25);
 const first=await page.locator('tbody a').allTextContents();
 await page.locator('.pagination').getByRole('link',{name:'Continuar',exact:true}).click();
 await expect(page).toHaveURL(/page=1/);
 await expect(page.locator('tbody tr')).toHaveCount(25);
 expect(new URL(page.url()).searchParams.get('q')).toBe('Archivo');
 expect(new URL(page.url()).searchParams.get('location')).toBe(actor.location);
 await expect.poll(async()=>(await page.locator('tbody a').allTextContents()).some(name=>first.includes(name))).toBe(false);
 await page.goto(`${actor.base}/classes?q=Archivo&page=4`);
 await expect(page.locator('tbody tr')).toHaveCount(1);
 await expect(page.locator('.pagination').getByRole('link',{name:'Continuar',exact:true})).toHaveCount(0);
 await page.goto(`${actor.base}/classes?q=SinCoincidencias`);
 await expect(page.getByText('No hay resultados con estos filtros.',{exact:false})).toBeVisible();
 await page.getByRole('link',{name:'Limpiar filtros',exact:true}).click();
 await expect(page.locator('tbody tr')).toHaveCount(25);
});

test('malformed links, repeated filters and impossible dates remain recoverable',async({page})=>{
 const actor=await academy();
 await login(page,actor);
 for(const section of ['students','classes']){
  await page.goto(`${actor.base}/${section}/not-a-uuid`);
  await expect.soft(page.getByRole('heading',{name:'404',exact:true})).toBeVisible({timeout:1500});
  await page.goto(`${actor.base}/${section}?q=Uno&q=Dos`);
  await expect.soft(page.locator('main h1')).toHaveText(section==='students'?'Alumnos':'Clases',{timeout:1500});
  await page.goto(`${actor.base}/${section}?location=not-a-uuid`);
  await expect.soft(page.getByRole('heading',{name:'404',exact:true})).toBeVisible({timeout:1500});
 }
 await page.goto(`${actor.base}/reports?from=2026-02-30&to=2026-03-05`);
 await expect.soft(page.locator('main h1')).toHaveText('Informes',{timeout:1500});
 await expect.soft(page.locator('main').getByRole('alert')).toContainText('fechas válidas',{timeout:1500});
 await expect(page.getByRole('link',{name:'Exportar pagos de cuotas (CSV)',exact:true})).toHaveCount(0);
 const rejected=await page.request.get(`/api/reports?org=${actor.org.slug}&kind=payments&from=2026-02-30&to=2026-03-05`);
 expect(rejected.status()).toBe(400);
 for(const locale of ['es','en','pt']){
  await page.goto(`/${locale}${actor.base.slice(3)}/reports?from=2028-02-29&to=2028-02-29`);
  await expect(page.locator('.app-stats')).toHaveCount(2);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);
 }
});

test('class scheduling explains daylight-saving gaps and stores the corrected local time',async({page})=>{
 const actor=await academy();
 await login(page,actor);
 await page.goto(`${actor.base}/classes`);
 await page.getByLabel('Nombre de la clase',{exact:true}).fill('Horario de primavera');
 await page.getByLabel('Fecha y hora',{exact:true}).fill('2026-03-29T02:30');
 await page.locator('#new').getByRole('button',{name:'Guardar',exact:true}).click();
 await expect.soft(page.locator('main').getByRole('alert')).toContainText('cambio de hora',{timeout:1500});
 await expect(page.getByLabel('Nombre de la clase',{exact:true})).toHaveValue('Horario de primavera');
 await page.getByLabel('Fecha y hora',{exact:true}).fill('2026-03-29T03:30');
 await page.locator('#new').getByRole('button',{name:'Guardar',exact:true}).click();
 await page.getByRole('link',{name:'Horario de primavera',exact:true}).click();
 await expect(page.getByLabel('Fecha y hora',{exact:true})).toHaveValue('2026-03-29T03:30');
 const saved=await actor.db.from('class_sessions').select('starts_at').eq('title','Horario de primavera').single();
 expect(saved.error).toBeNull();
 expect(new Date(saved.data!.starts_at).toISOString()).toBe('2026-03-29T01:30:00.000Z');
});
