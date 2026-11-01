import {test,expect} from '@playwright/test';
import {randomUUID} from 'node:crypto';
import {mkdirSync,writeFileSync} from 'node:fs';
import {academy,identity,login,maintenance} from './fixtures';

test('a handwritten signature with several strokes saves and can be withdrawn on mobile',async({page},info)=>{
 const owner=await academy(),student=randomUUID(),policy=randomUUID();
 expect((await owner.db.rpc('save_student',{p_org:owner.org.id,p_location:owner.location,p_id:student,p_name:'Alumna sintética',p_discipline:'BJJ',p_grade:'Blanco',p_active:true})).error).toBeNull();
 maintenance(`insert into public.student_profiles(student_id,organization_id,location_id,birth_date) values('${student}','${owner.org.id}','${owner.location}','1996-01-01');`);
 expect((await owner.db.rpc('publish_biometric_policy_v3',{p_id:policy,p_location:owner.location,p_locale:'es',p_controller:'Responsable sintético',p_address:'Dirección sintética 10',p_email:'privacy@example.test',p_terms:'Documento de prueba sintético. Reconocimiento opcional, con asistencia manual sin penalización. La persona puede retirar el permiso en cualquier momento. Sin análisis de fotografías reales.',p_months:12,p_reviewed:true,p_country:'ES',p_country_name:'',p_authority:'',p_validity:'until_withdrawn',p_remote:true})).error).toBeNull();
 await page.setViewportSize({width:320,height:740});
 await login(page,owner,`${owner.base}/students/${student}#facial-consent`);
 await page.getByRole('button',{name:'Leer documento',exact:true}).click();
 await page.locator('.consent-reader-end').scrollIntoViewIfNeeded();
 await page.getByRole('button',{name:'Continuar a la firma',exact:true}).click();
 await page.getByLabel('Documento de identidad: últimos 4 caracteres',{exact:true}).fill('123A');
 await expect(page.getByLabel('Nombre del responsable que comprueba la identidad',{exact:true})).toHaveValue('Responsable sintético');
 await page.getByLabel('Nombre del responsable que comprueba la identidad',{exact:true}).fill('Entrenador sintético');
 await page.getByLabel('He comprobado la identidad',{exact:false}).check();
 await page.getByLabel('Consiento expresamente',{exact:false}).check();
 await page.getByRole('button',{name:'Firmar y guardar permiso',exact:true}).click();
 await expect(page.locator('.consent-signing-step').getByRole('alert')).toHaveText('Dibuja la firma antes de guardar.');
 const canvas=page.locator('.signature-field canvas');await canvas.scrollIntoViewIfNeeded();
 const box=(await canvas.boundingBox())!;
 // Several joined letters and an underline, through the real pointer handlers.
 for(let row=0;row<3;row++){
  for(let point=0;point<=180;point++){
   const x=box.x+box.width*(.08+.84*point/180);
   const y=box.y+box.height*(.26+row*.22+Math.sin(point*.33)*.13+Math.cos(point*.12)*.04);
   await page.mouse.move(x,y);if(point===0)await page.mouse.down();
  }
  await page.mouse.up();
 }
 const signature=await page.locator('input[name="signature"]').inputValue();
 expect(signature).toMatch(/^data:image\/png;base64,/);
 console.log('Synthetic signature encoded length',signature.length);
 mkdirSync('.local/consent-usability-20261029',{recursive:true});
 await page.screenshot({path:`.local/consent-usability-20261029/signature-${info.project.name}.png`});
 await page.context().setOffline(true);await page.getByRole('button',{name:'Firmar y guardar permiso',exact:true}).click();
 await expect(page.locator('.consent-signing-step').getByRole('alert')).toContainText('Sin conexión');await expect(page.locator('input[name="signature"]')).toHaveValue(signature);
 await page.context().setOffline(false);
 await page.getByRole('button',{name:'Firmar y guardar permiso',exact:true}).click();
 await expect(page.locator('#facial-consent .status-pill')).toHaveText('Firmado');
 expect((await owner.db.from('biometric_consents').select('id').eq('student_id',student)).data).toHaveLength(1);
 const references=await owner.db.from('face_references').select('id').eq('student_id',student);
 expect(references.error).toBeNull();expect(references.data).toEqual([]);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await page.getByText('Retirar permiso',{exact:true}).click();
 await page.locator('.consent-withdrawal').scrollIntoViewIfNeeded();
 await page.screenshot({path:`.local/consent-usability-20261029/withdraw-${info.project.name}.png`});
 await page.getByRole('button',{name:'Confirmar retirada',exact:true}).click();
 await expect(page.locator('#facial-consent .status-pill')).toHaveText('Retirado');
 writeFileSync(`.local/consent-usability-20261029/fixture-${info.project.name}.local.json`,JSON.stringify({email:owner.email,password:owner.password,base:owner.base,student}));
 await page.context().storageState({path:`.local/consent-usability-20261029/state-${info.project.name}.local.json`});
 await owner.db.auth.signOut();
});

test('student entry is visible and preserves personal destination through login and account creation',async({page})=>{
 const actor=await identity('portal-entry');
 for(const locale of ['es','en','pt']){
  await page.setViewportSize({width:320,height:740});await page.goto(`/${locale}/login`);
  const studentLink=page.locator('.auth-area-choice a').nth(1);await studentLink.click();
  await expect(page.locator('input[name="next"]').first()).toHaveValue(`/${locale}/training`);
  await expect(page.locator('.auth-area-choice a[aria-current]')).toHaveAttribute('href',new RegExp('/training'.replace('/','%2F')));
  await page.locator('.auth-links a').last().click();
  await expect(page).toHaveURL(new RegExp(`/${locale}/register\\?`));
  await expect(page.locator('input[name="next"]').first()).toHaveValue(`/${locale}/training`);
  await expect(page.locator('.auth-panel')).not.toContainText('7 días');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
 await login(page,actor,'/es/training');
 await expect(page.getByRole('heading',{name:'Pide tu invitación a la academia'})).toBeVisible();
 await expect(page.getByRole('link',{name:'Vincular otra academia'})).toBeVisible();
 await expect(page.locator('.app-sidebar')).toHaveCount(0);
 await page.getByRole('link',{name:'Vincular otra academia'}).click();
 await expect(page.locator('#link-academy')).toContainText('No necesitas otra cuenta.');
 await actor.db.auth.signOut();
});
