import {drainMail} from '../../src/lib/mail/worker';
import {test,expect} from '@playwright/test';
import {academy,identity,invitation,login,client} from './fixtures';
import {mkdir,writeFile,readFile} from 'node:fs/promises';
import {randomUUID,randomBytes} from 'node:crypto';

test('one student account, two academies, permissioned confirmed history and withdrawal on mobile',async({page,browser},info)=>{
 const source=await academy(),target=await academy(),pupil=await identity('personal'),wrong=await identity('personal-wrong');
 const studentA=randomUUID(),studentB=randomUUID(),errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 const evidence=`.local/student-accounts/${info.project.name}`;await mkdir(evidence,{recursive:true});
 const snap=async(name:string)=>{await page.waitForLoadState('networkidle');await expect(page.locator('.training-loading')).toHaveCount(0);await page.evaluate(()=>document.fonts.ready);await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));await page.screenshot({path:`${evidence}/${name}.png`,fullPage:true,scale:'css'});};
 for(const [actor,id] of [[source,studentA],[target,studentB]] as const){
  expect((await actor.db.rpc('save_student_details',{p_org:actor.org.id,p_location:actor.location,p_id:id,p_name:'Alumno sintético de recorrido',p_discipline:'BJJ',p_grade:'White',p_active:true,p_birth_date:'2000-01-01',p_identity:'SYNTHETIC-ONLY'})).error).toBeNull();
 }
 expect((await source.db.rpc('save_student_discipline',{p_student:studentA,p_discipline:'BJJ',p_grade:'Blue',p_degrees:2,p_since:'2025-01-01',p_active:true,p_revision:1})).error).toBeNull();
 await login(page,source,`${source.base}/students/${studentA}`);
 const levels=page.locator('details').filter({has:page.getByText('Historial de niveles',{exact:true})}).first();await levels.locator('summary').first().click();
 await page.getByText('Confirmar graduación y profesor',{exact:true}).click();await page.getByLabel('Profesor que realizó la graduación',{exact:true}).fill('Profesor sintético');await page.getByLabel('Confirmo el nivel, la fecha y el profesor en nombre de la academia.').check();await page.getByRole('button',{name:'Confirmar graduación',exact:true}).click();await expect(page.getByText('Graduación confirmada.',{exact:false})).toBeVisible();
 await page.getByLabel('Correo personal del alumno',{exact:true}).fill(pupil.email);await page.getByRole('button',{name:'Enviar invitación al alumno',exact:true}).click();await expect(page.getByText('Invitación guardada.',{exact:false})).toBeVisible();await snap('01-staff-invitation');
 const first=await invitation(pupil);
 const queued=await source.admin.from('email_outbox').select('id,dedupe_key').eq('recipient',pupil.email).eq('template','student_invitation').single();expect(queued.error).toBeNull();
 const delivery=await drainMail(source.admin,{provider:'local',directory:evidence+'/mail'},'http://127.0.0.1:3001',source.org.id,1,queued.data!.dedupe_key);expect(delivery.accepted).toBe(1);
 const mail=JSON.parse(await readFile(`${evidence}/mail/${queued.data!.id}.json`,'utf8'));expect(mail.html).toContain('/es/student-invite?token=');expect(mail.html).toContain('email-signature.png');
 await page.waitForLoadState('networkidle');await page.context().clearCookies();
 await page.goto(`/es/student-invite?token=${first}`);await expect(page.getByRole('link',{name:'Ya tengo cuenta',exact:true})).toBeVisible();
 await page.getByRole('link',{name:'Crear mi cuenta',exact:true}).click();await expect(page.getByText('Crea tu acceso personal con el correo de la invitación.',{exact:false})).toBeVisible();await expect(page.getByRole('link',{name:'condiciones del área de alumno',exact:true})).toBeVisible();
 await login(page,wrong,`/es/student-invite?token=${first}`);await expect(page.locator('p[role=alert]')).toContainText('corresponde a otro correo');await expect(page.getByRole('button',{name:'Vincular mi ficha',exact:true})).toHaveCount(0);
 await page.waitForLoadState('networkidle');await page.context().clearCookies();await login(page,pupil,`/es/student-invite?token=${first}`);await page.getByRole('checkbox').check();await page.getByRole('button',{name:'Vincular mi ficha',exact:true}).click();await expect(page).toHaveURL(/\/es\/training\?joined=1$/);await snap('02-first-academy');
 expect((await target.db.rpc('invite_student_account',{p_student:studentB,p_email:pupil.email,p_locale:'es'})).error).toBeNull();const second=await invitation(pupil);
 await page.goto(`/es/student-invite?token=${second}`);await page.getByRole('checkbox').check();await page.getByRole('button',{name:'Vincular mi ficha',exact:true}).click();await expect(page.locator('.student-academies>article')).toHaveCount(2);await page.reload();await expect(page.locator('.student-academies>article')).toHaveCount(2);await snap('03-two-academies');
 const exportResult=await page.request.get('/api/student-history');expect(exportResult.ok()).toBe(true);const exported=await exportResult.json();expect(exported.academies).toHaveLength(2);expect(exported.history).toHaveLength(3);expect(JSON.stringify(exported)).not.toContain('SYNTHETIC-ONLY');
 await page.getByRole('link',{name:'Compartir',exact:true}).click();await expect(page.getByText('No estás compartiendo tu historial con otras academias.')).toBeVisible();
 const grant=page.locator('details').filter({has:page.locator(`input[name=source][value="${studentA}"]`)});await grant.locator('summary').click();await grant.getByRole('combobox').selectOption(studentB);await grant.getByRole('checkbox').check();await grant.getByRole('button',{name:'Autorizar durante 30 días',exact:true}).click();await expect(page.getByRole('button',{name:'Retirar permiso',exact:true})).toBeVisible();await snap('04-sharing');
 const staffContext=await browser.newContext(info.project.use);const staff=await staffContext.newPage();await login(staff,target,`${target.base}/students/${studentB}`);await expect(staff.locator('.sports-history')).toContainText('Profesor sintético');await expect(staff.locator('.sports-history')).toContainText('Confirmado por la academia');
 await page.getByRole('button',{name:'Retirar permiso',exact:true}).click();await expect(page.getByText('No estás compartiendo tu historial con otras academias.')).toBeVisible();await staff.reload();await expect(staff.locator('.sports-history')).toHaveCount(0);await staffContext.close();
 await page.getByRole('link',{name:'Mi cuenta',exact:true}).click();await expect(page.getByRole('heading',{name:'Mi cuenta',exact:true})).toBeVisible();await expect(page.getByRole('link',{name:'Gestionar mis equipos',exact:true})).toHaveCount(0);await snap('05-account');
 for(const [language,title] of [['EN','My account'],['PT','A minha conta']] as const){await page.getByRole('link',{name:language,exact:true}).click();await expect(page.getByRole('heading',{name:title,exact:true})).toBeVisible();await snap(`06-account-${language}`);}
 await page.getByRole('link',{name:'ES',exact:true}).click();await page.getByText('Cerrar mi área de alumno',{exact:true}).click();await page.getByLabel('He guardado lo que necesito y quiero cerrar esta área.').check();await page.getByRole('button',{name:'Cerrar área de alumno',exact:true}).click();await expect(page.getByText('Área personal cerrada.',{exact:false})).toBeVisible();await expect(page.locator('.student-academies>article')).toHaveCount(0);
 expect(errors).toEqual([]);await writeFile(`${evidence}/result.json`,JSON.stringify({project:info.project.name,passed:true,consoleErrors:errors,exportCount:exported.history.length,permissionsWithdrawn:true}));
});

test('student registration confirms the real local Auth email and never creates an academy trial',async({page,request,baseURL})=>{
 const owner=await academy(),student=randomUUID(),email=`new-student-${randomUUID()}@example.test`,password=randomBytes(24).toString('base64url');
 expect((await owner.db.rpc('save_student_details',{p_org:owner.org.id,p_location:owner.location,p_id:student,p_name:'Alta personal sintética',p_discipline:'BJJ',p_grade:'White',p_active:true,p_birth_date:'2000-01-01',p_identity:''})).error).toBeNull();
 expect((await owner.db.rpc('invite_student_account',{p_student:student,p_email:email,p_locale:'es'})).error).toBeNull();
 const queued=await owner.admin.from('email_outbox').select('payload').eq('recipient',email).eq('template','student_invitation').single();expect(queued.error).toBeNull();const token=queued.data!.payload.token;
 await page.goto('/es/student-invite?token='+token);await page.getByRole('link',{name:'Crear mi cuenta',exact:true}).click();await page.getByLabel('Correo electrónico',{exact:true}).fill(email);await page.getByLabel('Contraseña',{exact:true}).fill(password);await page.locator('[name=terms_accepted]').check();await page.getByRole('button',{name:'Crear mi cuenta',exact:true}).click();await expect(page.locator('form').first().getByRole('status')).toBeVisible();
 let message='';await expect.poll(async()=>{const inbox=await(await request.get('http://127.0.0.1:54324/api/v1/messages')).json();message=inbox.messages.find((m:{ID:string;To:{Address:string}[]})=>m.To.some(r=>r.Address===email))?.ID||'';return Boolean(message);}).toBe(true);
 const mail=await(await request.get('http://127.0.0.1:54324/api/v1/message/'+message)).json();const href=mail.HTML.match(/href="([^"]*token_hash=[^"]*)"/)?.[1]?.replaceAll('&amp;','&');expect(Boolean(href)).toBe(true);expect(new URL(href).origin===new URL(baseURL!).origin).toBe(true);
 await page.goto(href);await page.getByRole('button',{name:'Confirmar y continuar',exact:true}).click();await expect(page.getByRole('heading',{name:'Tu acceso como alumno',exact:true})).toBeVisible();await page.getByRole('checkbox').check();await page.getByRole('button',{name:'Vincular mi ficha',exact:true}).click();await expect(page.getByRole('heading',{name:'Tu recorrido en el tatami',exact:true})).toBeVisible();
 const db=client();expect((await db.auth.signInWithPassword({email,password})).error).toBeNull();expect((await db.from('organization_memberships').select('*')).data).toEqual([]);expect((await db.from('account_terms_acceptances').select('*')).data).toEqual([]);expect((await db.from('student_accounts').select('accepted_version,accepted_locale')).data).toEqual([{accepted_version:'2026-10-19',accepted_locale:'es'}]);
 await page.goto('/es/app');await expect(page).toHaveURL(/\/es\/training$/);
});

test('administrator keeps both roles and selects their area after sign-in',async({page},info)=>{
 const owner=await academy(),other=await academy(),student=randomUUID();
 expect((await other.db.rpc('save_student_details',{p_org:other.org.id,p_location:other.location,p_id:student,p_name:'Administrador alumno sintético',p_discipline:'BJJ',p_grade:'White',p_active:true,p_birth_date:'2000-01-01',p_identity:''})).error).toBeNull();
 expect((await other.db.rpc('invite_student_account',{p_student:student,p_email:owner.email,p_locale:'es'})).error).toBeNull();const token=await invitation(owner);expect((await owner.db.rpc('accept_student_account',{p_token:token,p_version:'2026-10-19'})).error).toBeNull();
 await login(page,owner);await mkdir('.local/student-accounts/'+info.project.name,{recursive:true});await page.context().storageState({path:'.local/student-accounts/'+info.project.name+'/dual-role-state.local.json'});await expect(page.getByRole('heading',{name:'¿Qué quieres hacer?'})).toBeVisible();await page.getByRole('link',{name:'Gestionar mis equipos',exact:true}).click();await expect(page).toHaveURL(new RegExp(owner.base+'$'));await page.goto('/es/training/account');await page.getByRole('link',{name:'Gestionar mis equipos',exact:true}).click();await expect(page).toHaveURL(new RegExp(owner.base+'$'));
});


test('shared history pagination preserves location and return-to-list filters',async({page})=>{
 const source=await academy(),target=await academy(),pupil=await identity('history-pages'),a=randomUUID(),b=randomUUID();
 for(const [actor,id] of [[source,a],[target,b]] as const){
  expect((await actor.db.rpc('save_student_details',{p_org:actor.org.id,p_location:actor.location,p_id:id,p_name:'Historial sintético paginado',p_discipline:'BJJ',p_grade:'White',p_active:true,p_birth_date:'2000-01-01',p_identity:''})).error).toBeNull();
  expect((await actor.db.rpc('invite_student_account',{p_student:id,p_email:pupil.email,p_locale:'es'})).error).toBeNull();
  expect((await pupil.db.rpc('accept_student_account',{p_token:await invitation(pupil),p_version:'2026-10-19',p_locale:'es'})).error).toBeNull();
 }
 for(let i=1;i<=30;i++)expect((await source.db.rpc('save_student_discipline',{p_student:a,p_discipline:'BJJ',p_grade:'White',p_degrees:i%5,p_since:'2025-01-01',p_active:true,p_revision:i})).error).toBeNull();
 expect((await pupil.db.rpc('share_student_history',{p_source:a,p_target:b})).error).toBeNull();
 const list=new URLSearchParams({q:'Historial',location:target.location}).toString(),query=new URLSearchParams({location:target.location,list});
 await login(page,target,`${target.base}/students/${b}?${query}`);
 await expect(page.locator('.sports-timeline>li')).toHaveCount(30);
 await page.getByRole('navigation',{name:'Páginas del historial'}).getByRole('link',{name:'Siguiente',exact:true}).click();
 await expect(page.locator('.sports-timeline>li')).toHaveCount(1);
 expect(new URL(page.url()).searchParams.get('location')).toBe(target.location);expect(new URL(page.url()).searchParams.get('list')).toBe(list);
 await page.getByRole('link',{name:'Volver a alumnos',exact:true}).first().click();await expect(page).toHaveURL(`${new URL(page.url()).origin}${target.base}/students?${list}`);
});
