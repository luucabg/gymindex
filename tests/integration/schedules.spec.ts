import {test,expect} from '@playwright/test';
import {randomUUID} from 'node:crypto';
import {mkdirSync} from 'node:fs';
import {academy,identity,login} from './fixtures';

test('onboarding saves a weekly timetable, repeats each class and preserves individual changes',async({page},testInfo)=>{
 const actor=await identity('timetable');await login(page,actor);
 await page.getByLabel('Nombre del equipo',{exact:true}).fill('Academia de horarios sintética');await page.locator('input[name="terms_accepted"]').check();await page.getByRole('button',{name:'Continuar a mis sedes',exact:true}).click();
 await page.getByLabel('Nombre de la sede',{exact:true}).fill('Tatami sintético');await page.getByRole('button',{name:'Guardar sede 1',exact:true}).click();await page.getByRole('button',{name:'Configurar horario semanal',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Horarios',exact:true})).toBeVisible();
 const form=page.locator('#schedule-editor');await page.getByRole('link',{name:'Añadir clase semanal',exact:true}).click();
 await form.getByLabel('Nombre de la clase',{exact:true}).fill('Kimono sintético');await form.getByLabel('martes',{exact:true}).check();await form.getByRole('button',{name:'Guardar clase y horarios',exact:true}).click();
 await expect(page.locator('.week-class').getByRole('link',{name:'Kimono sintético',exact:true,includeHidden:true})).toHaveCount(2);
 await page.reload();await expect(page.locator('.week-class').getByRole('link',{name:'Kimono sintético',exact:true,includeHidden:true})).toHaveCount(2);
 await page.getByRole('link',{name:'Añadir clase semanal',exact:true}).click();await form.getByLabel('Nombre de la clase',{exact:true}).fill('Básica sintética');await form.getByLabel('Hora de inicio',{exact:true}).fill('20:00');await form.getByRole('button',{name:'Guardar clase y horarios',exact:true}).click();
 await expect(page.locator('.week-class').getByRole('link',{name:'Básica sintética',exact:true,includeHidden:true})).toHaveCount(1);
 await page.getByRole('button',{name:'Terminar y abrir mi panel',exact:true}).click();await expect(page).toHaveURL(/app\/o\//);const base=new URL(page.url()).pathname;
 const rules=await actor.db.from('class_schedules').select('*').order('start_time');expect(rules.error).toBeNull();expect(rules.data).toHaveLength(2);
 const sessions=await actor.db.from('class_sessions').select('id,schedule_id,starts_at,scheduled_date,reminder_minutes,duration_minutes,status').order('starts_at');expect(sessions.error).toBeNull();
 const gi=rules.data![0],basic=rules.data![1];const a=sessions.data!.find(s=>s.schedule_id===gi.id&&new Date(s.starts_at).getTime()>Date.now()+86400000)!;
 expect(new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Madrid'}).format(new Date(new Date(a.starts_at).getTime()+(a.duration_minutes-a.reminder_minutes)*60000))).toBe('19:50');
 const b=sessions.data!.find(s=>s.schedule_id===basic.id)!;expect(new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Madrid'}).format(new Date(new Date(b.starts_at).getTime()+(b.duration_minutes-b.reminder_minutes)*60000))).toBe('20:50');
 await page.goto(`${base}/classes/${a.id}`);await page.locator('#class-form').getByRole('combobox',{name:'Estado',exact:true}).selectOption('cancelled');await page.locator('#class-form').getByRole('button',{name:'Guardar',exact:true}).click();await expect(page.getByRole('heading',{name:'Cancelada',exact:true})).toBeVisible();
 await page.goto(`${base}/classes?view=week&schedule=${gi.id}`);await form.getByLabel('Hora de inicio',{exact:true}).fill('18:00');await form.getByRole('button',{name:'Guardar clase y horarios',exact:true}).click();await expect(page.getByRole('status').filter({hasText:'Clase y horarios guardados.'})).toBeVisible();
 expect((await actor.db.from('class_sessions').select('status').eq('id',a.id).single()).data?.status).toBe('cancelled');
 const count=(await actor.db.from('class_sessions').select('id')).data!.length;await page.reload();expect((await actor.db.from('class_sessions').select('id')).data).toHaveLength(count);
 for(const [language,label] of [['en','English'],['pt','Português'],['es','Español']]){await page.locator('.app-language-menu summary').click();await page.locator('.app-language-menu').getByRole('link',{name:label,exact:true}).click();await expect.poll(()=>new URL(page.url()).pathname.startsWith('/'+language+'/')).toBe(true);await expect(page.locator('.week-grid')).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);}
 mkdirSync('.local/qa',{recursive:true});await page.screenshot({path:`.local/qa/schedule-${testInfo.project.name}.png`,fullPage:true});await page.context().storageState({path:`.local/qa/schedule-${testInfo.project.name}.json`});
});

test('due photo reminder resolves without a photo and manual register persists',async({page},testInfo)=>{
 const actor=await academy(),session=randomUUID(),student=randomUUID();
 const local=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'}).format(new Date(Date.now()-51*60000)).replace(' ','T');
 expect((await actor.db.rpc('save_session',{p_org:actor.org.id,p_location:actor.location,p_id:session,p_title:'Foto de kimono sintética',p_discipline:'BJJ',p_local_start:local,p_duration:60})).error).toBeNull();
 expect((await actor.db.rpc('save_student',{p_org:actor.org.id,p_location:actor.location,p_id:student,p_name:'Alumno de horario sintético',p_discipline:'BJJ',p_grade:'Blanco'})).error).toBeNull();
 await login(page,actor);await expect(page.locator('.photo-reminder')).toContainText('Foto de kimono sintética');await page.locator('.photo-reminder').getByRole('link',{name:'Foto de kimono sintética',exact:true}).click();
 await page.getByText('Otras opciones de esta clase',{exact:true}).click();
 await page.getByRole('button',{name:'No hice foto',exact:true}).click();await expect(page.getByRole('heading',{name:'Sin foto',exact:true})).toBeVisible();await expect(page.locator('.photo-reminder')).toHaveCount(0);
 await page.reload();await page.getByText('Otras opciones de esta clase',{exact:true}).click();await expect(page.getByRole('heading',{name:'Sin foto',exact:true})).toBeVisible();await page.getByRole('button',{name:'Volver a pedir foto',exact:true}).click();
 await page.goto(actor.base);await expect(page.locator('.photo-reminder')).toBeVisible();await page.locator('.photo-reminder').getByRole('link',{name:'Foto de kimono sintética',exact:true}).click();await expect(page.locator('.photo-reminder')).toHaveCount(0);await page.getByText('Otras opciones de esta clase',{exact:true}).click();
 await page.getByRole('link',{name:'Pasar lista',exact:true}).click();await page.getByRole('button',{name:'Marcar presente',exact:true}).click();await page.getByRole('button',{name:'Terminar lista',exact:true}).click();await expect(page.getByRole('heading',{name:'Lista completada manualmente',exact:true})).toBeVisible();
 await expect(page.locator('.photo-reminder')).toHaveCount(0);await page.reload();await expect(page.getByRole('button',{name:'Quitar presencia',exact:true})).toBeVisible();
 expect((await actor.db.from('class_sessions').select('status,photo_status').eq('id',session).single()).data).toEqual({status:'completed',photo_status:'manual'});
 const outsider=await academy();const otherTasks=await outsider.db.rpc('session_photo_tasks',{p_org:actor.org.id});expect(otherTasks.error).toBeNull();expect(otherTasks.data).toEqual([]);
 const response=await page.request.get(`/api/schedule/tasks?org=${outsider.org.id}`);expect(response.status()).toBe(200);expect(await response.json()).toEqual([]);expect(response.headers()['cache-control']).toContain('no-store');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await page.screenshot({path:`.local/qa/schedule-attendance-${testInfo.project.name}.png`,fullPage:true});
});
