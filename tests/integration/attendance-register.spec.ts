import {test,expect} from '@playwright/test';
import {randomUUID} from 'node:crypto';
import {mkdirSync} from 'node:fs';
import {academy,identity,invitation,login} from './fixtures';

test('Today opens the current class, preserves draft on a stale save, and records only confirmed rows',async({page,browser},info)=>{
 const owner=await academy(),coach=await identity('register-coach');
 const students=[{id:randomUUID(),name:'Ángela de prueba'},{id:randomUUID(),name:'Víctor de prueba'}];
 for(const student of students)expect((await owner.db.rpc('save_student',{p_org:owner.org.id,p_location:owner.location,p_id:student.id,p_name:student.name,p_discipline:'BJJ',p_grade:'Blanco'})).error).toBeNull();
 const localTime=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'});
 const sessions=[{id:randomUUID(),title:'Clase sintética en curso',minutes:-20},{id:randomUUID(),title:'Lista sintética pendiente',minutes:-180},{id:randomUUID(),title:'Clase sintética próxima',minutes:120}];
 for(const session of sessions)expect((await owner.db.rpc('save_session',{p_org:owner.org.id,p_location:owner.location,p_id:session.id,p_title:session.title,p_discipline:'BJJ',p_local_start:localTime.format(new Date(Date.now()+session.minutes*60000)).replace(' ','T'),p_duration:60})).error).toBeNull();
 expect((await owner.db.rpc('invite_member',{p_org:owner.org.id,p_email:coach.email,p_role:'instructor',p_locations:[owner.location]})).error).toBeNull();
 expect((await coach.db.rpc('accept_invitation',{p_token:await invitation(coach)})).error).toBeNull();

 const classHref=`${owner.base}/classes/${sessions[0].id}`;
 await page.setViewportSize({width:320,height:844});await login(page,owner,owner.base);
 await expect(page.getByRole('heading',{name:'Hoy',exact:true})).toBeVisible();
 await expect(page.getByRole('heading',{name:'En curso',exact:true})).toBeVisible();
 await expect(page.getByRole('link',{name:/Clase sintética próxima/})).toBeVisible();
 const deferred=page.locator('.overview-deferred').filter({has:page.getByRole('heading',{name:'Listas pendientes',exact:true})});
 await deferred.getByRole('button',{name:'Posponer hasta mañana'}).click();await expect(deferred.getByText('Pospuesto en este dispositivo.')).toBeVisible();
 await page.reload();await expect(deferred.getByText('Pospuesto en este dispositivo.')).toBeVisible();
 await deferred.getByRole('button',{name:'Volver a mostrar'}).click();await expect(deferred.getByRole('link',{name:/Lista sintética pendiente/})).toBeVisible();
 mkdirSync('.local/asistencia-v2',{recursive:true});
 await page.screenshot({path:`.local/asistencia-v2/hoy-${info.project.name}.png`,fullPage:true});
 await page.locator('.overview-heading-actions').getByRole('link',{name:'Pasar lista',exact:true}).click();
 await expect(page).toHaveURL(/#attendance$/);
 const register=page.locator('#attendance');
 const search=register.getByRole('searchbox',{name:'Buscar en la lista'});
 await search.fill('No existe');await expect(register).toContainText('No hay alumnos con ese nombre.');
 await search.fill('angela');await expect(register.getByRole('listitem')).toHaveCount(1);
 const mark=register.getByRole('button',{name:'Marcar presente'});
 const target=await mark.boundingBox();expect(target!.width).toBeLessThanOrEqual(118);expect(target!.height).toBeGreaterThanOrEqual(44);
 await mark.click();
 await expect(register.getByText('1 / 2')).toBeVisible();
 const unsaved=await owner.db.from('attendance_records').select('student_id').eq('session_id',sessions[0].id);
 expect(unsaved.error).toBeNull();expect(unsaved.data).toEqual([]);

 const other=await browser.newContext({viewport:{width:320,height:844}});
 try{
  const coachPage=await other.newPage();await login(coachPage,coach,classHref);
  const coachRegister=coachPage.locator('#attendance');
  await coachRegister.getByRole('searchbox').fill('victor');
  await coachRegister.getByRole('button',{name:'Marcar presente'}).click();
  await other.setOffline(true);await coachRegister.getByRole('button',{name:'Terminar lista',exact:true}).click();
  await expect(coachRegister.getByRole('alert')).toContainText('Sin conexión');
  await expect(coachRegister.getByRole('button',{name:'Quitar presencia'})).toBeVisible();
  await other.setOffline(false);await coachRegister.getByRole('button',{name:'Terminar lista',exact:true}).click();
  await expect(coachRegister.getByRole('button',{name:'Guardar cambios',exact:true})).toBeDisabled();
 }finally{await other.close();}
 await register.getByRole('button',{name:'Terminar lista',exact:true}).click();
 await expect(register.getByRole('alert')).toContainText('Otro profesor ha cambiado esta lista');
 await expect(register.getByRole('alert')).toBeFocused();
 await expect(register.getByRole('button',{name:'Quitar presencia'})).toBeVisible();
 await page.reload();
 await expect(register.getByText('Sin marcar',{exact:true})).toHaveCount(1);
 const marked=register.getByRole('listitem').filter({hasText:students[1].name});
 await expect(marked.getByText('Presente',{exact:true})).toBeVisible();
 await marked.getByRole('button',{name:'Quitar presencia'}).click();
 await register.getByRole('button',{name:'Guardar cambios',exact:true}).click();
 await expect(register.getByRole('button',{name:'Guardar cambios',exact:true})).toBeDisabled();
 await page.reload();await expect(marked.getByText('Ausente',{exact:true})).toBeVisible();
 await expect(register.getByText('Sin marcar',{exact:true})).toHaveCount(1);
 expect((await owner.db.from('attendance_records').select('student_id,present').eq('session_id',sessions[0].id)).data).toEqual([{student_id:students[1].id,present:false}]);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
 await register.scrollIntoViewIfNeeded();await page.screenshot({path:`.local/asistencia-v2/lista-${info.project.name}.png`});
});
