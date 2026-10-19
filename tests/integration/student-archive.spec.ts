import {test,expect} from '@playwright/test';
import {academy,identity,invitation,login,maintenance} from './fixtures';
import {mkdir,writeFile} from 'node:fs/promises';
import {randomUUID} from 'node:crypto';

test('personal history survives unlink and source deletion, then shares and erases independently',async({page,browser},info)=>{
 const source=await academy(),target=await academy(),pupil=await identity('archive'),a=randomUUID(),b=randomUUID(),errors:string[]=[];
 page.on('pageerror',e=>errors.push(e.message));
 for(const [actor,id] of [[source,a],[target,b]] as const){
  expect((await actor.db.rpc('save_student_details',{p_org:actor.org.id,p_location:actor.location,p_id:id,p_name:'Trayectoria ficticia conservada',p_discipline:'BJJ',p_grade:'White',p_active:true,p_birth_date:'2000-01-01',p_identity:'PRIVATE-NOT-EXPORTED'})).error).toBeNull();
  expect((await actor.db.rpc('invite_student_account',{p_student:id,p_email:pupil.email,p_locale:'es'})).error).toBeNull();
  expect((await pupil.db.rpc('accept_student_account',{p_token:await invitation(pupil),p_version:'2026-10-19'})).error).toBeNull();
 }
 const dir=`.local/student-archive/${info.project.name}`;await mkdir(dir,{recursive:true});
 const snap=async(name:string)=>{await page.waitForLoadState('networkidle');await page.evaluate(()=>document.fonts.ready);await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));await page.screenshot({path:`${dir}/${name}.png`,fullPage:true,scale:'css'});};
 await login(page,pupil,'/es/training');
 const retain=page.locator('form').filter({has:page.locator(`input[name=student][value="${a}"]`)});
 await expect(retain.getByRole('button',{name:'Conservar mi historial'})).toBeVisible();await snap('01-retain-choice');
 await retain.getByRole('checkbox').check();await retain.getByRole('button',{name:'Conservar mi historial'}).click();await expect(page.getByText('Historial guardado en tu cuenta.',{exact:false})).toBeVisible();
 expect((await source.db.rpc('save_student_discipline',{p_student:a,p_discipline:'BJJ',p_grade:'Blue',p_degrees:2,p_since:'2025-01-01',p_active:true,p_revision:1})).error).toBeNull();
 const history=await source.db.from('student_grade_history').select('id').eq('organization_id',source.org.id).order('id',{ascending:false}).limit(1).single();expect(history.error).toBeNull();
 expect((await source.db.rpc('attest_student_grade',{p_history:history.data!.id,p_professor:'Profesor ficticio del historial'})).error).toBeNull();
 await page.getByRole('link',{name:'Mi cuenta',exact:true}).click();
 const disconnect=page.locator('details').filter({has:page.locator(`form input[name=student][value="${a}"]`)}).filter({has:page.locator('input[value=disconnect]')});
 await disconnect.locator('summary').click();await disconnect.getByRole('checkbox').check();await disconnect.getByRole('button',{name:'Desvincular ficha'}).click();await expect(disconnect).toHaveCount(0);
 // The DB suite also exercises the real whole-tenant purge and its safeguards.
 expect(source.email.endsWith('@example.test')).toBe(true);
 maintenance(`begin;delete from public.billing_incidents where organization_id='${source.org.id}' and student_id='${a}';delete from public.students where organization_id='${source.org.id}' and id='${a}';commit;`);
 await page.getByRole('link',{name:'Mi progreso',exact:true}).click();await expect(page.getByRole('heading',{name:'Academias anteriores'})).toBeVisible();await expect(page.locator('.sports-history')).toContainText('Profesor ficticio del historial');await expect(page.locator('.sports-history')).toContainText('Sin actualizaciones desde el');await snap('02-retained-after-deletion');
 const downloaded=await page.request.get('/api/student-history');expect(downloaded.ok()).toBe(true);const data=await downloaded.json();expect(data.history).toHaveLength(3);expect(data.archives).toHaveLength(1);expect(JSON.stringify(data)).not.toContain('PRIVATE-NOT-EXPORTED');
 await page.getByRole('link',{name:'Compartir',exact:true}).click();const grant=page.locator('details').filter({has:page.locator(`input[name=source][value="${a}"]`)});await grant.locator('summary').click();await grant.getByRole('combobox').selectOption(b);await grant.getByRole('checkbox').check();await grant.getByRole('button',{name:'Autorizar durante 30 días'}).click();await expect(page.getByRole('button',{name:'Retirar permiso'})).toBeVisible();await snap('03-share-former-academy');
 const context=await browser.newContext(info.project.use),staff=await context.newPage();await login(staff,target,`${target.base}/students/${b}`);await expect(staff.locator('.sports-history')).toContainText('Profesor ficticio del historial');
 await page.getByRole('link',{name:'Mi cuenta',exact:true}).click();const forget=page.locator('details').filter({has:page.locator('input[value=forget]')});await forget.locator('summary').click();await forget.getByRole('checkbox').check();await snap('04-delete-own-copy');await forget.getByRole('button',{name:'Eliminar mi copia'}).click();await expect(forget).toHaveCount(0);await staff.reload();await expect(staff.locator('.sports-history')).toHaveCount(0);await context.close();
 await page.getByRole('link',{name:'Mi progreso',exact:true}).click();await expect(page.locator('.sports-timeline>li')).toHaveCount(1);expect(errors).toEqual([]);
 await writeFile(`${dir}/result.json`,JSON.stringify({project:info.project.name,retainedAfterSourceDeletion:true,sharedWithCurrentAcademy:true,ownCopyDeleted:true,pageErrors:errors}));
});
