import {test,expect} from '@playwright/test';
import {randomUUID} from 'node:crypto';
import sharp from 'sharp';
import {mkdirSync} from 'node:fs';
import {academy,login,maintenance} from './fixtures';
// Failure injection must reach page.route. Service worker behaviour has its own PWA suite.
test.use({serviceWorkers:'block'});
async function reviewFixture(page:import('@playwright/test').Page){
 const owner=await academy(),session=randomUUID(),ids=[randomUUID(),randomUUID()];
 for(const [i,id] of ids.entries())expect((await owner.db.rpc('save_student',{p_org:owner.org.id,p_location:owner.location,p_id:id,p_name:`Synthetic ${i+1}`,p_discipline:'BJJ',p_grade:'White',p_active:true})).error).toBeNull();
 expect((await owner.db.rpc('save_session',{p_org:owner.org.id,p_location:owner.location,p_id:session,p_title:'Synthetic class',p_discipline:'BJJ',p_local_start:'2026-10-18T18:00',p_duration:60,p_status:'scheduled'})).error).toBeNull();
 maintenance(`insert into public.recognition_settings values('${owner.org.id}',true,'fixture',now())`);
 for(const id of ids)expect((await owner.db.rpc('set_recognition_permission',{p_student:id,p_state:'granted',p_evidence:'Synthetic fixture permission'})).error).toBeNull();
 await login(page,owner,`${owner.base}/classes/${session}`);
 const photo=page.locator('#class-photos'),picker=page.waitForEvent('filechooser');await photo.getByRole('button',{name:'Elegir de la galería',exact:true}).click();await (await picker).setFiles({name:'synthetic.jpg',mimeType:'image/jpeg',buffer:await sharp({create:{width:1000,height:600,channels:3,background:'#abc'}}).jpeg().toBuffer()});await photo.getByRole('button',{name:'Subir imagen',exact:true}).click();await expect(photo.getByRole('status')).toContainText('Foto guardada');
 const object=(await owner.db.from('stored_objects').select('id').eq('session_id',session).eq('status','ready').single()).data!;
 const queued=await owner.db.rpc('queue_recognition',{p_object:object.id});expect(queued.error).toBeNull();expect((await owner.admin.rpc('claim_recognition',{p_provider:'fixture'})).error).toBeNull();expect((await owner.admin.rpc('finish_recognition',{p_job:queued.data,p_attempt:1,p_candidates:[{face_index:0,student_id:ids[0]},{face_index:1,student_id:null}]})).error).toBeNull();
 maintenance(`update public.recognition_candidates set box='[0.1,0.1,0.2,0.3]' where job_id='${queued.data}' and face_index=0;update public.recognition_candidates set box='[0.6,0.1,0.2,0.3]' where job_id='${queued.data}' and face_index=1;`);
 await page.goto(`${owner.base}/recognition?location=${owner.location}`);
 return {owner,session,ids,form:page.locator('form').filter({has:page.locator('.face-review-list')}),save:page.getByRole('button',{name:'Confirmar y guardar asistencia',exact:true}),unknown:page.locator('.face-choice').nth(1)};
}
test('synthetic unknown face assignment requires an explicit decision and persists one attendance per student',async({page},info)=>{
 const {owner,session,ids,form,save,unknown}=await reviewFixture(page);
 await expect(save).toBeDisabled();await expect(unknown).toContainText('¿Quién es?');await unknown.getByLabel('Buscar alumno',{exact:true}).fill('Synthetic');await expect(unknown.locator('select option')).toHaveCount(4);await unknown.getByRole('combobox',{name:'Asignar alumno',exact:true}).selectOption(ids[0]);await expect(save).toBeDisabled();await expect(form.getByRole('alert')).toContainText('Un alumno solo puede aparecer una vez');await unknown.getByRole('combobox',{name:'Asignar alumno',exact:true}).selectOption(ids[1]);await expect(save).toBeEnabled();
 mkdirSync('.local/recognition-ready',{recursive:true});await page.locator('.face-review-list').scrollIntoViewIfNeeded();await page.screenshot({path:`.local/recognition-ready/review-${info.project.name}.png`});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await save.click();await expect(page.locator('.face-review-list')).toHaveCount(0);expect((await owner.db.from('attendance_records').select('student_id,method').eq('session_id',session)).data).toEqual(expect.arrayContaining(ids.map(student_id=>({student_id,method:'reviewed'}))));
 await page.reload();const persisted=await owner.db.from('attendance_records').select('student_id',{count:'exact'}).eq('session_id',session);expect(persisted.error).toBeNull();expect(persisted.count).toBe(2);
});

test('roster failure retries without changing the search and excludes students without consent',async({page},info)=>{
 const {owner,session,form,save,unknown}=await reviewFixture(page),unpermitted=randomUUID();
 expect((await owner.db.rpc('save_student',{p_org:owner.org.id,p_location:owner.location,p_id:unpermitted,p_name:'Synthetic no consent',p_discipline:'BJJ',p_grade:'White',p_active:true})).error).toBeNull();
 const outsider=await academy(),outsideStudent=randomUUID();
 expect((await outsider.db.rpc('save_student',{p_org:outsider.org.id,p_location:outsider.location,p_id:outsideStudent,p_name:'Synthetic other academy',p_discipline:'BJJ',p_grade:'White',p_active:true})).error).toBeNull();
 let fail=true;
 await page.route('**/api/recognition?*',route=>fail?route.fulfill({status:503,contentType:'application/json',body:'{"error":"temporary"}'}):route.continue());
 await unknown.getByLabel('Buscar alumno',{exact:true}).fill('Synthetic');
 await expect(unknown.getByRole('alert')).toContainText('No se ha podido cargar');
 mkdirSync('.local/recognition-ready',{recursive:true});await unknown.scrollIntoViewIfNeeded();await page.screenshot({path:`.local/recognition-ready/roster-error-${info.project.name}.png`});
 fail=false;await expect(unknown.getByRole('button',{name:'Reintentar búsqueda',exact:true})).toBeVisible();await unknown.getByRole('button',{name:'Reintentar búsqueda',exact:true}).click();
 await expect(unknown.locator(`option[value="${unpermitted}"]`)).toHaveAttribute('disabled','');
 await expect(unknown.getByLabel('Buscar alumno',{exact:true})).toBeFocused();
 await expect(unknown.locator(`option[value="${outsideStudent}"]`)).toHaveCount(0);
 await unknown.getByRole('combobox',{name:'Asignar alumno',exact:true}).selectOption('ignore');
 await page.context().setOffline(true);await save.click();await expect(form.getByRole('alert')).toContainText('Sin conexión');
 await expect(unknown.getByRole('combobox')).toHaveValue('ignore');
 expect((await owner.db.from('attendance_records').select('student_id',{count:'exact'}).eq('session_id',session)).count).toBe(0);
 await page.context().setOffline(false);await save.click();await expect(page.locator('.face-review-list')).toHaveCount(0);
 expect((await owner.db.from('attendance_records').select('student_id',{count:'exact'}).eq('session_id',session)).count).toBe(1);
});

test('lost confirmation can be retried without duplicating attendance',async({page})=>{
 const {owner,session,form,save,unknown}=await reviewFixture(page);
 await unknown.getByRole('combobox').selectOption('ignore');
 let lost=false;
 await page.route('**/recognition?*',async route=>{
  if(route.request().method()==='POST'&&!lost){lost=true;await route.fetch();await route.abort('failed');}else await route.continue();
 });
 await save.click();await expect(form.getByRole('alert')).toContainText('No hemos podido confirmar');
 expect(lost).toBe(true);expect((await owner.db.from('attendance_records').select('student_id',{count:'exact'}).eq('session_id',session)).count).toBe(1);
 await expect(unknown.getByRole('combobox')).toHaveValue('ignore');
 await save.click();await expect(page.locator('.face-review-list')).toHaveCount(0);await page.reload();
 expect((await owner.db.from('attendance_records').select('student_id',{count:'exact'}).eq('session_id',session)).count).toBe(1);
});
