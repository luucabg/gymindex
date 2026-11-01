import {test,expect} from '@playwright/test';
import {randomUUID} from 'node:crypto';
import {mkdirSync} from 'node:fs';
import {academy,login} from './fixtures';

test('concurrent retries create once and stale writers cannot overwrite the timetable',async()=>{
 const a=await academy(),id=randomUUID(),slot=randomUUID();
 const payload={p_org:a.org.id,p_location:a.location,p_id:id,p_title:'Concurrente ficticia',p_discipline:'BJJ',p_color:'blue',p_slots:[{id:slot,weekdays:[1],start_time:'19:00',duration_minutes:60,reminder_minutes:10,active:true}],p_revision:0,p_request:randomUUID()};
 const first=await Promise.all([a.db.rpc('save_class_program',payload),a.db.rpc('save_class_program',payload)]);
 expect(first.map(r=>r.error)).toEqual([null,null]);expect((await a.db.from('class_programs').select('id')).data).toHaveLength(1);
 const sessions=(await a.db.from('class_sessions').select('id').eq('schedule_id',slot)).data!;
 const updates=await Promise.all(['green','rose'].map(p_color=>a.db.rpc('save_class_program',{...payload,p_color,p_revision:1,p_request:randomUUID()})));
 expect(updates.filter(r=>!r.error)).toHaveLength(1);expect(updates.find(r=>r.error)?.error?.message).toContain('schedule_changed');
 expect((await a.db.from('class_programs').select('revision').eq('id',id).single()).data?.revision).toBe(2);
 expect((await a.db.from('class_sessions').select('id').eq('schedule_id',slot)).data!.map(r=>r.id).sort()).toEqual(sessions.map(r=>r.id).sort());
 const rival=await Promise.all([1,2].map(()=>a.db.rpc('save_class_program',{...payload,p_id:randomUUID(),p_title:'Otra clase ficticia',p_slots:[{...payload.p_slots[0],id:randomUUID()}],p_request:randomUUID()})));
 expect(rival.filter(r=>!r.error)).toHaveLength(1);expect(rival.find(r=>r.error)?.error?.message).toContain('class_exists');
});
test('one class has several slots, duplicates stay editable, concurrent classes and photo order',async({page,isMobile},info)=>{
 const a=await academy();await login(page,a,a.base+'/classes');
 await expect(page.getByRole('link',{name:'Horario semanal',exact:true})).toHaveAttribute('aria-current','page');
 await expect(page.locator('#schedule-editor')).toHaveCount(0);await page.getByRole('link',{name:'Añadir clase semanal',exact:true}).click();
 const form=page.locator('#schedule-editor');await form.getByLabel('Nombre de la clase',{exact:true}).fill('BJJ Gi ficticio');await form.getByRole('radio',{name:'Verde',exact:true}).check();
 const slots=page.locator('.program-slot');await slots.first().getByLabel('Hora de inicio',{exact:true}).fill('09:30');await slots.first().getByLabel('miércoles',{exact:true}).check();
 await form.getByRole('button',{name:'Añadir otro horario a esta clase',exact:true}).click();await slots.nth(1).getByLabel('Hora de inicio',{exact:true}).fill('09:30');
 await form.getByRole('button',{name:'Guardar clase y horarios',exact:true}).click();await expect(form.getByRole('alert')).toContainText('dos horarios');await expect(form.getByLabel('Nombre de la clase',{exact:true})).toHaveValue('BJJ Gi ficticio');
 await slots.nth(1).getByLabel('Hora de inicio',{exact:true}).fill('19:00');await form.getByRole('button',{name:'Guardar clase y horarios',exact:true}).click();await expect(page.getByRole('status').filter({hasText:'Clase y horarios guardados.'})).toBeVisible();
 const programs=await a.db.from('class_programs').select('*');expect(programs.error).toBeNull();expect(programs.data).toHaveLength(1);
 const rules=await a.db.from('class_schedules').select('*');expect(rules.data).toHaveLength(2);expect(new Set(rules.data!.map(r=>r.program_id)).size).toBe(1);
 await page.getByRole('link',{name:'Añadir clase semanal',exact:true}).click();await form.getByLabel('Nombre de la clase',{exact:true}).fill('Judo ficticio');await form.getByRole('combobox',{name:'Disciplina',exact:true}).selectOption('Judo');await form.getByRole('radio',{name:'Ámbar',exact:true}).check();await form.getByRole('button',{name:'Guardar clase y horarios',exact:true}).click();await expect(page.locator('.program-list')).toContainText('Judo ficticio');
 if(isMobile)await page.getByRole('button',{name:'lunes',exact:true}).click();
 const group=page.locator('.week-day').first().locator('.time-group[data-count="2"]');await expect(group).toBeVisible();const boxes=await group.locator('.week-class').evaluateAll(nodes=>nodes.map(n=>{const r=n.getBoundingClientRect();return{x:r.x,y:r.y,right:r.right};}));expect(boxes[1].x).toBeGreaterThanOrEqual(boxes[0].right);expect(Math.abs(boxes[0].y-boxes[1].y)).toBeLessThan(2);
 mkdirSync('.local/timetable/screenshots',{recursive:true});await page.evaluate(()=>document.fonts.ready);await page.screenshot({path:`.local/timetable/screenshots/week-${info.project.name}.png`,fullPage:true});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await page.getByRole('link',{name:'Editar horarios de BJJ Gi ficticio',exact:true}).click();await expect(slots).toHaveCount(2);await slots.first().getByLabel('Hora de inicio',{exact:true}).fill('10:00');await page.screenshot({path:`.local/timetable/screenshots/editor-${info.project.name}.png`,fullPage:true});await form.getByRole('button',{name:'Guardar clase y horarios',exact:true}).click();await expect(page.locator('.program-list')).toBeVisible();await page.reload();expect((await a.db.from('class_programs').select('id')).data).toHaveLength(2);
 for(const [language,label] of [['en','English'],['pt','Português'],['es','Español']]){await page.locator('.app-language-menu summary').click();await page.locator('.app-language-menu').getByRole('link',{name:label,exact:true}).click();await expect.poll(()=>new URL(page.url()).pathname.startsWith('/'+language+'/')).toBe(true);await expect(page.locator('.timetable-grid')).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);}
 for(const [title,start] of [['Foto antigua ficticia','2026-09-01T12:00'],['Foto reciente ficticia','2026-09-02T12:00']])expect((await a.db.rpc('save_session',{p_org:a.org.id,p_location:a.location,p_id:randomUUID(),p_title:title,p_discipline:'BJJ',p_local_start:start,p_duration:60})).error).toBeNull();
 await page.goto(a.base+'/photos?view=all&q=Foto');await expect(page.locator('.photo-class-list h2')).toHaveText(['Foto antigua ficticia','Foto reciente ficticia']);await page.locator('.photo-class-list li').first().getByRole('link').click();await page.getByRole('link',{name:'Volver a fotos de clase',exact:true}).click();await expect(page.getByRole('searchbox')).toHaveValue('Foto');
 await page.context().storageState({path:'.local/timetable/'+info.project.name+'-state.local.json'});
});
