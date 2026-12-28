import {test,expect} from '@playwright/test';
import {randomUUID} from 'node:crypto';
import {mkdir,writeFile} from 'node:fs/promises';
import {academy,identity,invitation,login} from './fixtures';
import {drainMail} from '../../src/lib/mail/worker';

test('an invited student sees their own attendance in two academies and can filter, paginate and disconnect',async({page},info)=>{
 const schools=[await academy(),await academy()],pupil=await identity('attendance-journey');
 const evidence=`.local/student-portal-20261031/${info.project.name}`;
 await mkdir(evidence,{recursive:true});
 const errors:string[]=[];page.on('pageerror',error=>errors.push(error.message));
 const students:string[]=[],tokens:string[]=[];
 for(const [index,school] of schools.entries()){
  await page.context().clearCookies();await login(page,school,school.base+'/students');
  await page.getByRole('button',{name:'Añadir alumno',exact:true}).first().click();
  const form=page.getByRole('dialog').locator('form');
  await form.getByLabel('Nombre y apellidos',{exact:true}).fill('Alumno ficticio de dos academias');
  await form.locator('select[name=location_id]').selectOption(school.location);
  await form.getByRole('combobox',{name:'Primer deporte',exact:true}).selectOption('BJJ');
  await form.getByLabel('Correo del alumno (opcional)',{exact:true}).fill(pupil.email);
  await expect(form.getByLabel('Fecha de nacimiento para invitar',{exact:true})).toHaveAttribute('required','');
  await form.getByLabel('Fecha de nacimiento para invitar',{exact:true}).fill('2000-01-01');
  await form.getByRole('button',{name:'Guardar y enviar invitación',exact:true}).scrollIntoViewIfNeeded();
  await page.screenshot({path:evidence+'/create-'+index+'.png',animations:'disabled',caret:'initial',scale:'css'});
  if(index===0){
   let interrupted=false;
   await page.route('**/*',async route=>{
    if(!interrupted&&route.request().method()==='POST'&&route.request().postData()?.includes('invite_email')){
     interrupted=true;await route.fetch();await route.abort('failed');
    }else await route.continue();
   });
   await form.getByRole('button',{name:'Guardar y enviar invitación',exact:true}).click();
   await expect(form.getByRole('alert')).toContainText('No hemos podido confirmar el guardado');
   await expect(form.getByLabel('Correo del alumno (opcional)',{exact:true})).toHaveValue(pupil.email);
   await page.unrouteAll({behavior:'wait'});
  }
  await form.getByRole('button',{name:'Guardar y enviar invitación',exact:true}).click();
  await expect(page.getByRole('heading',{name:'Alumno ficticio de dos academias',exact:true})).toBeVisible();
  await expect(page.getByRole('status').filter({hasText:'Alumno guardado.'})).toContainText('Su invitación está pendiente de envío');
  const saved=await school.db.from('students').select('id').eq('organization_id',school.org.id);
  expect(saved.data).toHaveLength(1);students.push(saved.data![0].id);
  tokens.push(await invitation(pupil));
  const queued=await school.admin.from('email_outbox').select('id,dedupe_key').eq('organization_id',school.org.id).eq('recipient',pupil.email).eq('template','student_invitation');
  expect(queued.data).toHaveLength(1);
  const mail=await drainMail(school.admin,{provider:'local',directory:evidence+'/mail'},'http://127.0.0.1:3001',school.org.id,1,queued.data![0].dedupe_key);
  expect(mail.accepted).toBe(1);
  expect((await school.db.rpc('save_location_details',{p_org:school.org.id,p_id:school.location,p_name:index?'Tatami Dublín':'Tatami Madrid',p_timezone:index?'Europe/Dublin':'Europe/Madrid'})).error).toBeNull();
  for(let n=0;n<(index?2:32);n++){
   const session=randomUUID();
   expect((await school.db.rpc('save_session',{p_org:school.org.id,p_location:school.location,p_id:session,p_title:`Clase ficticia ${index}-${n}`,p_discipline:'BJJ',p_local_start:'2026-03-29T09:30',p_duration:60,p_status:'completed'})).error).toBeNull();
   expect((await school.db.rpc('record_attendance',{p_session:session,p_student:students[index],p_present:n!==1})).error).toBeNull();
  }
 }
 await page.context().clearCookies();await login(page,pupil,'/es/student-invite?token='+tokens[0]);
 for(const [index,token] of tokens.entries()){
  if(index)await page.goto('/es/student-invite?token='+token);
  await page.getByRole('checkbox').check();await page.getByRole('button',{name:'Vincular mi ficha',exact:true}).click();
  await expect(page.getByRole('heading',{name:'Tu recorrido en el tatami',exact:true})).toBeVisible();
 }
 await expect(page.locator('.student-academies>article')).toHaveCount(2);
 await page.getByRole('link',{name:'Mis asistencias',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Mis asistencias',exact:true})).toBeVisible();
 await expect(page.locator('.attendance-summary')).toContainText('32 asistencias y 2 ausencias');
 await expect(page.locator('.personal-attendance-list>li')).toHaveCount(30);
 await page.getByRole('link',{name:'Siguiente',exact:true}).click();await expect(page.locator('.personal-attendance-list>li')).toHaveCount(4);
 await page.getByRole('combobox',{name:'Academia',exact:true}).selectOption(schools[1].org.id);await page.getByRole('button',{name:'Ver asistencias',exact:true}).click();
 await expect(page.locator('.personal-attendance-list>li')).toHaveCount(2);
 await expect(page.locator('.personal-attendance-list')).toContainText('Tatami Dublín');await expect(page.locator('.personal-attendance-list')).not.toContainText('Tatami Madrid');
 expect(new URL(page.url()).searchParams.has('page')).toBe(false);
 for(const [lang,heading] of [['EN','My attendance'],['PT','As minhas presenças'],['ES','Mis asistencias']] as const){
  if(info.project.name.includes('mobile'))await page.setViewportSize({width:320,height:740});
  await page.getByRole('link',{name:lang,exact:true}).click();await expect(page.getByRole('heading',{name:heading,exact:true})).toBeVisible();
  await page.evaluate(()=>document.fonts.ready);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  expect(await page.locator('.training-nav a span').evaluateAll(items=>items.every(item=>item.scrollWidth<=item.clientWidth+1))).toBe(true);
  const labels=page.locator('.personal-attendance-list .status-pill');
  await expect(labels.first()).toBeVisible();
  expect(await labels.evaluateAll(items=>items.every(item=>{
   const range=document.createRange();
   const text=Array.from(item.childNodes).find(node=>node.nodeType===Node.TEXT_NODE&&node.textContent?.trim());
   if(!text)return false;
   range.selectNodeContents(text);
   return range.getClientRects().length<=(text.textContent?.trim().split(/\s+/).length??0);
  }))).toBe(true);
  await page.screenshot({path:evidence+'/attendance-'+lang+'.png',animations:'disabled',caret:'initial',scale:'css',fullPage:true});
 }
 if(info.project.name.includes('mobile')){
  await page.setViewportSize({width:320,height:740});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await page.screenshot({path:evidence+'/attendance-320.png',animations:'disabled',caret:'initial',scale:'css',fullPage:true});
 }
 expect((await pupil.db.rpc('disconnect_student_account',{p_student:students[1]})).error).toBeNull();
 await page.reload();await expect(page.locator('.personal-attendance-list>li')).toHaveCount(0);
 await expect(page.getByText('Esta academia ya no está vinculada a tu cuenta.',{exact:true})).toBeVisible();
 await page.getByRole('link',{name:'Ver todas mis asistencias',exact:true}).click();await expect(page.locator('.attendance-summary')).toContainText('31 asistencias y 1 ausencia');
 expect((await schools[0].db.rpc('student_attendance')).data).toMatchObject({total:0,items:[]});
 expect(errors).toEqual([]);
 await writeFile(evidence+'/verified.json',JSON.stringify({twoAcademies:true,retryOneProfileOneEmail:true,mailLocallyDelivered:true,filters:true,pagination:true,disconnection:true,pageErrors:errors.length}));
});

test('student sign-in is visible on small phones and invitation validation preserves the draft',async({page},info)=>{
 const actor=await academy();
 await page.setViewportSize({width:320,height:740});
 for(const [lang,label] of [['es','Soy alumno'],['en','I am a student'],['pt','Sou aluno']] as const){
  await page.goto('/'+lang+'/login');const choice=page.getByRole('link',{name:label,exact:true});
  await expect(choice).toBeInViewport();expect((await choice.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await choice.click();await expect(choice).toHaveAttribute('aria-current','page');
  expect(new URL(page.url()).searchParams.get('next')).toBe('/'+lang+'/training');
  await expect(page.locator('input[name=next]').first()).toHaveValue('/'+lang+'/training');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await mkdir(`.local/student-portal-20261031/${info.project.name}`,{recursive:true});
  await page.screenshot({path:`.local/student-portal-20261031/${info.project.name}/login-${lang}.png`,animations:'disabled',caret:'initial',scale:'css'});
 }
 await login(page,actor,actor.base+'/students');await page.getByRole('button',{name:'Añadir alumno',exact:true}).first().click();const form=page.getByRole('dialog').locator('form');
 await form.getByLabel('Nombre y apellidos',{exact:true}).fill('Alumno ficticio menor');await form.locator('select[name=location_id]').selectOption(actor.location);
 await form.getByRole('combobox',{name:'Primer deporte',exact:true}).selectOption('BJJ');
 await form.getByLabel('Correo del alumno (opcional)',{exact:true}).fill('minor@example.test');await form.getByLabel('Fecha de nacimiento para invitar',{exact:true}).fill('2020-01-01');
 await form.getByRole('button',{name:'Guardar y enviar invitación',exact:true}).click();await expect(form.getByRole('alert')).toContainText('18 años o más');
 expect((await actor.db.from('students').select('id').eq('organization_id',actor.org.id)).data).toHaveLength(0);
 await expect(form.getByLabel('Nombre y apellidos',{exact:true})).toHaveValue('Alumno ficticio menor');
 await form.getByLabel('Correo del alumno (opcional)',{exact:true}).fill('');await expect(form.getByLabel('Fecha de nacimiento (opcional)',{exact:true})).not.toHaveAttribute('required','');
 await form.getByRole('button',{name:'Guardar y abrir ficha',exact:true}).click();await expect(page.getByRole('heading',{name:'Alumno ficticio menor',exact:true})).toBeVisible();
 expect((await actor.admin.from('email_outbox').select('id').eq('organization_id',actor.org.id).eq('template','student_invitation')).data).toHaveLength(0);
});
