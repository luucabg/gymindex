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
 const photo=page.locator('#class-photos'),picker=page.waitForEvent('filechooser');await photo.getByRole('button',{name:'Elegir de la galería',exact:true}).click();await (await picker).setFiles({name:'synthetic.jpg',mimeType:'image/jpeg',buffer:await sharp({create:{width:1000,height:600,channels:3,background:'#abc'}}).jpeg().toBuffer()});await photo.getByRole('button',{name:'Guardar foto',exact:true}).click();await expect(photo.getByRole('status')).toContainText('Foto guardada');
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
 await save.click();await expect(form.getByRole('alert')).toHaveText('Guardado sin confirmar. Revisa el estado antes de reintentar.');
 expect(lost).toBe(true);expect((await owner.db.from('attendance_records').select('student_id',{count:'exact'}).eq('session_id',session)).count).toBe(1);
 await expect(unknown.getByRole('combobox')).toHaveValue('ignore');
 await save.click();await expect(page.locator('.face-review-list')).toHaveCount(0);await page.reload();
 expect((await owner.db.from('attendance_records').select('student_id',{count:'exact'}).eq('session_id',session)).count).toBe(1);
});

test('a missing review photo blocks confirmation and reload restores the same assignments',async({page},info)=>{
 let unavailable=true,blockedDownloads=0;
 // Install before the first image load: WebKit can reuse an image already in memory.
 await page.route('**/api/files/*',route=>{
  if(route.request().method()==='GET'&&unavailable){blockedDownloads++;return route.abort('failed');}
  return route.continue();
 });
 const {owner,session,form,save,unknown}=await reviewFixture(page);
 await unknown.getByRole('combobox').selectOption('ignore');
 await expect(save).toBeDisabled();
 await expect(form.getByRole('alert')).toContainText('No se ha podido cargar la foto');
 expect(blockedDownloads).toBeGreaterThan(0);
 expect((await owner.db.from('attendance_records').select('student_id',{count:'exact'}).eq('session_id',session)).count).toBe(0);
 unavailable=false;
 await form.getByRole('button',{name:'Volver a cargar la foto',exact:true}).click();
 await expect(unknown.getByRole('combobox')).toHaveValue('ignore');
 await expect(save).toBeEnabled();
 await expect(form.locator('.face-portrait canvas')).toHaveCount(2);
 await page.setViewportSize({width:320,height:740});
 await unknown.scrollIntoViewIfNeeded();
 mkdirSync('.local/facial-review-20261029',{recursive:true});
 await page.screenshot({path:`.local/facial-review-20261029/photo-recovery-${info.project.name}.png`});
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await save.click();await expect(page.locator('.face-review-list')).toHaveCount(0);
 expect((await owner.db.from('attendance_records').select('student_id',{count:'exact'}).eq('session_id',session)).count).toBe(1);
});

test('review history is paged without truncating faces and older jobs remain reachable',async({page})=>{
 const {owner,session}=await reviewFixture(page);
 // Synthetic metadata only. Six legal maximum-size results exceed the API's 1000-row cap.
 for(let n=0;n<6;n++){
  const object=randomUUID(),job=randomUUID();
  maintenance(`insert into public.stored_objects(id,organization_id,location_id,session_id,uploaded_by,purpose,staging_key,final_key,status,expected_bytes,expires_at)
   values('${object}','${owner.org.id}','${owner.location}','${session}','${owner.id}','class_photo','staging/${object}','private/${owner.org.id}/${object}','ready',100,now()+interval '1 day');
   insert into public.recognition_jobs(id,organization_id,location_id,session_id,object_id,requested_by,provider,status,created_at)
   values('${job}','${owner.org.id}','${owner.location}','${session}','${object}','${owner.id}','fixture','needs_review',now()+interval '${n+1} seconds');
   insert into public.recognition_candidates(job_id,organization_id,location_id,face_index)
   select '${job}','${owner.org.id}','${owner.location}',i from generate_series(0,199) i;`);
 }
 await page.reload();
 await expect(page.locator('.face-review-list')).toHaveCount(5);
 await expect(page.locator('.face-choice')).toHaveCount(1000);
 const history=page.getByRole('navigation',{name:'Páginas de revisiones',exact:true});
 await history.getByRole('link',{name:'Revisiones anteriores',exact:true}).click();
 await expect(page.locator('.face-review-list')).toHaveCount(2);
 await expect(page.locator('.face-choice')).toHaveCount(202);
 expect(new URL(page.url()).searchParams.get('location')).toBe(owner.location);
 await history.getByRole('link',{name:'Más recientes',exact:true}).click();
 await expect(page.locator('.face-choice')).toHaveCount(1000);
});

test('review rejects a withdrawn permission without losing the form and hides unrelated jobs',async({page})=>{
 const {owner,session,ids,form,save,unknown}=await reviewFixture(page);
 await unknown.getByRole('combobox').selectOption('ignore');await expect(save).toBeEnabled();
 expect((await owner.db.rpc('set_recognition_permission',{p_student:ids[0],p_state:'revoked',p_evidence:'Synthetic withdrawal before review'})).error).toBeNull();
 await save.click();await expect(form.getByRole('alert')).toContainText('Esta revisión ya no está disponible');
 expect((await owner.db.from('attendance_records').select('student_id',{count:'exact'}).eq('session_id',session)).count).toBe(0);
 await expect(unknown.getByRole('combobox')).toHaveValue('ignore');
 const job=(await owner.db.from('recognition_jobs').select('id').eq('session_id',session).single()).data!.id;
 const other=await academy();
 await login(page,other,other.base);
 for(const requestedJob of [job,'invalid']){
  const response=await page.goto(`${other.base}/recognition?job=${requestedJob}`);
  // Next can stream the not-found UI after a 200 shell. Assert denial and no leaked content.
  await expect(page.getByRole('heading',{name:'404',exact:true})).toBeVisible();
  await expect(page.locator('.face-review-list,.face-group')).toHaveCount(0);
  const html=await response!.text();
  expect(html).not.toContain(ids[0]);expect(html).not.toContain('Synthetic class');
 }
});

for(const locale of ['es','en','pt'] as const)test(`${locale}: direct photo review stays readable at 320px and reuses one image for its face portraits`,async({page},info)=>{
 const {owner,session}=await reviewFixture(page);
 const job=(await owner.db.from('recognition_jobs').select('id').eq('session_id',session).single()).data!.id;
 const downloads:string[]=[];
 page.on('request',r=>{if(new URL(r.url()).pathname.startsWith('/api/files/'))downloads.push(r.url());});
 await page.setViewportSize({width:320,height:740});
 await page.goto(`${owner.base.replace('/es/',`/${locale}/`)}/recognition?location=${owner.location}&job=${job}`);
 await expect(page.locator('#consent-policies')).toHaveCount(0);
 await expect(page.locator('.face-portrait canvas')).toHaveCount(2);
 await expect.poll(()=>page.locator('.face-portrait canvas').first().evaluate((canvas:HTMLCanvasElement)=>canvas.getContext('2d')!.getImageData(72,72,1,1).data[3])).toBe(255);
 expect(downloads).toHaveLength(1);
 const unknown=page.locator('.face-choice').nth(1);
 await unknown.scrollIntoViewIfNeeded();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 for(const input of await unknown.locator('input,select').all()){
  const size=await input.evaluate(el=>({font:parseFloat(getComputedStyle(el).fontSize),height:el.getBoundingClientRect().height}));
  expect(size.font).toBeGreaterThanOrEqual(16);expect(size.height).toBeGreaterThanOrEqual(44);
 }
 mkdirSync('.local/facial-review-20261029',{recursive:true});
 await page.screenshot({path:`.local/facial-review-20261029/review-${locale}-${info.project.name}.png`});
});
