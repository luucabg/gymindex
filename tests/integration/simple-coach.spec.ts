import {test,expect} from '@playwright/test';
import {randomUUID} from 'node:crypto';
import sharp from 'sharp';
import {academy,login,maintenance} from './fixtures';

test('compact language choices keep team context, filters and keyboard access on a small phone',async({page},info)=>{
 const actor=await academy();await page.setViewportSize({width:320,height:740});
 await login(page,actor,`${actor.base}/students?location=${actor.location}&q=Ana&status=active`);
 const menu=page.locator('.app-language-menu'),summary=menu.locator('summary');
 expect((await page.locator('.team-name').boundingBox())!.width).toBeGreaterThan(90);
 await expect(menu.getByRole('link',{name:'English',exact:true})).toBeHidden();
 await summary.focus();await page.keyboard.press('Enter');
 await expect(menu.getByRole('link',{name:'English',exact:true})).toBeVisible();
 for(const link of await menu.getByRole('link').all())expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
 const choices=(await menu.locator('nav').boundingBox())!;expect(choices.x).toBeGreaterThanOrEqual(0);expect(choices.x+choices.width).toBeLessThanOrEqual(320);
 await page.keyboard.press('Escape');await expect(menu).not.toHaveAttribute('open');await expect(summary).toBeFocused();
 await summary.click();await page.evaluate(()=>window.dispatchEvent(new Event('blur')));await expect(menu).not.toHaveAttribute('open');
 await summary.click();await page.locator('.app-main').click({position:{x:4,y:4}});await expect(menu).not.toHaveAttribute('open');
 await summary.click();await menu.getByRole('link',{name:'English',exact:true}).click();
 await expect(page).toHaveURL(new RegExp(`/en/app/o/${actor.org.slug}/students\\?location=${actor.location}&q=Ana&status=active`));
 await expect(page.getByRole('heading',{name:'Students',exact:true})).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await page.screenshot({path:info.outputPath('compact-header.png'),fullPage:true});
});

test('a pending-photo reminder leads straight to the camera, saving remains explicit and attendance stays separate',async({page,context},info)=>{
 const actor=await academy(),session=randomUUID();await page.setViewportSize({width:320,height:740});
 const start=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'}).format(new Date(Date.now()-51*60000)).replace(' ','T');
 expect((await actor.db.rpc('save_session',{p_org:actor.org.id,p_location:actor.location,p_id:session,p_title:'Clase de prueba sencilla',p_discipline:'BJJ',p_local_start:start,p_duration:60})).error).toBeNull();
 await login(page,actor,`${actor.base}?location=${actor.location}`);
 await page.locator('.photo-reminder').getByRole('link',{name:'Clase de prueba sencilla',exact:true}).click();
 await expect(page).toHaveURL(new RegExp(`/photos\\?session=${session}&location=${actor.location}`));
 await expect(page.locator('.photo-reminder')).toHaveCount(0);
 const camera=page.getByRole('button',{name:'Usar cámara',exact:true});await expect(camera).toBeVisible();
 const cameraBox=(await camera.boundingBox())!,nav=(await page.locator('.mobile-app-nav').boundingBox())!;
 expect(cameraBox.y+cameraBox.height).toBeLessThan(nav.y);
 await expect(page.getByRole('link',{name:'Pasar lista sin foto',exact:true})).toHaveAttribute('href',`${actor.base}/classes/${session}?location=${actor.location}#attendance`);
 const image=await sharp({create:{width:300,height:200,channels:3,background:'#2946cf'}}).png().toBuffer();
 await page.getByLabel('Imagen privada',{exact:true}).setInputFiles({name:'synthetic.png',mimeType:'image/png',buffer:image});
 await expect(page.getByRole('img',{name:'Foto seleccionada, aún sin guardar',exact:true})).toBeVisible();
 await context.setOffline(true);await page.getByRole('button',{name:'Guardar foto',exact:true}).click();
 await expect(page.getByText(/Sin conexión. La foto sigue seleccionada/)).toBeVisible();
 expect((await actor.db.from('stored_objects').select('id').eq('session_id',session)).data).toHaveLength(0);
 await context.setOffline(false);await page.getByRole('button',{name:'Guardar foto',exact:true}).click();
 await expect(page.getByText('Foto guardada. Revisa quién ha venido.',{exact:true})).toBeVisible();
 expect((await actor.db.from('stored_objects').select('id').eq('session_id',session).eq('status','ready')).data).toHaveLength(1);
 const attendance=await actor.db.from('attendance_records').select('student_id').eq('session_id',session);expect(attendance.error).toBeNull();expect(attendance.data).toHaveLength(0);
 await page.screenshot({path:info.outputPath('photo-next-step.png'),fullPage:true});
 await page.getByRole('link',{name:'Revisar asistencia',exact:true}).click();
 await expect(page).toHaveURL(new RegExp(`/classes/${session}\\?location=${actor.location}#attendance`));
 await expect(page.getByRole('heading',{name:'Pasar lista',exact:true})).toBeVisible();
});

test('mobile account and installation return to the same task without offering an unsafe return',async({page})=>{
 const actor=await academy(),session=randomUUID();await page.setViewportSize({width:320,height:740});
 expect((await actor.db.rpc('save_session',{p_org:actor.org.id,p_location:actor.location,p_id:session,p_title:'Clase para consulta',p_discipline:'BJJ',p_local_start:'2026-10-18T18:00',p_duration:60})).error).toBeNull();
 const task=`${actor.base}/students?location=${actor.location}&status=active`;
 await login(page,actor,task);await page.getByRole('button',{name:'Menú',exact:true}).click();
 const menu=page.getByRole('dialog');await expect(menu.getByRole('button',{name:'Cerrar sesión',exact:true})).toBeVisible();
 await menu.getByRole('link',{name:'Mi cuenta',exact:true}).click();await expect(page.locator('#account')).toHaveAttribute('open','');
 await page.getByRole('link',{name:'Instalar en mi móvil',exact:true}).click();
 await page.getByRole('link',{name:'Volver a gymindex',exact:true}).click();await expect(page).toHaveURL(new RegExp(`/settings\\?location=${actor.location}#account$`));await expect(page.locator('#account')).toHaveAttribute('open','');
 await page.goto(task);await page.getByRole('button',{name:'Menú',exact:true}).click();
 await menu.getByRole('link',{name:'Instalar gymindex',exact:true}).click();
 await page.getByRole('link',{name:'Volver a gymindex',exact:true}).click();await expect(page).toHaveURL(new RegExp(`/students\\?location=${actor.location}&status=active$`));
 for(const unsafe of ['https://example.test','//example.test',`${actor.base}\\evil`]){
  await page.goto('/es/install?next='+encodeURIComponent(unsafe));
  await expect(page.getByRole('link',{name:'Volver a gymindex',exact:true})).toHaveAttribute('href','/es/app');
 }
 // View-only accounts retain the photo and attendance records without upload controls.
 maintenance(`update public.saas_accounts set trial_ends_at=now()-interval '1 day' where organization_id='${actor.org.id}'`);
 await page.goto(`${actor.base}/photos?session=${session}`);await expect(page.getByRole('heading',{name:'Clase para consulta',exact:true})).toBeVisible();
 await expect(page.getByRole('button',{name:'Guardar foto',exact:true})).toHaveCount(0);
 await expect(page.getByRole('button',{name:'Usar cámara',exact:true})).toHaveCount(0);
 await expect(page.getByRole('link',{name:'Ver asistencia',exact:true})).toBeVisible();
});

test('installation from student sign-in keeps the personal area and translates its return',async({page})=>{
 await page.goto('/es/login?next=%2Fes%2Ftraining');
 await page.getByRole('link',{name:'Instalar gymindex en mi móvil',exact:true}).click();
 await expect(page.locator('.install-page>a.button')).toHaveAttribute('href','/es/training');
 await page.getByRole('link',{name:'PT',exact:true}).click();
 await expect(page.locator('.install-page>a.button')).toHaveAttribute('href','/pt/training');
 await page.locator('.install-page>a.button').click();
 await expect(page.locator('input[name=next]').first()).toHaveValue('/pt/training');
 await expect(page.locator('.auth-area-choice a[aria-current]')).toHaveText('Sou aluno');
});
