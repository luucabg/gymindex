import {test,expect} from '@playwright/test';
import {randomUUID} from 'node:crypto';
import {mkdirSync,writeFileSync,readFileSync,readdirSync} from 'node:fs';
import {academy,login,identity,invitation,maintenance} from './fixtures';
import {drainMail} from '../../src/lib/mail/worker';

test('V3 local Auth, debt by period, payer QR, verified cancellation and retained coverage',async({page,browser},info)=>{
 const actor=await academy(),s=randomUUID(),plan=randomUUID(),contract=randomUUID();
 const now=new Date(),month=new Date(Date.UTC(now.getUTCFullYear(),now.getUTCMonth(),1)),previous=new Date(Date.UTC(now.getUTCFullYear(),now.getUTCMonth()-1,1)),next=new Date(Date.UTC(now.getUTCFullYear(),now.getUTCMonth()+1,1));
 const day=(d:Date)=>d.toISOString().slice(0,10);
 const rpc=async(name:string,args:Record<string,unknown>)=>{const r=await actor.db.rpc(name,args);expect(r.error).toBeNull();return r.data;};
 await rpc('save_billing_entity',{p_org:actor.org.id,p_location:actor.location,p_id:randomUUID(),p_name:'Entidad V3 sintética',p_country:'ES'});
 await rpc('create_plan',{p_org:actor.org.id,p_location:actor.location,p_id:plan,p_name:'BJJ mensual',p_amount:12000});
 await rpc('save_student',{p_org:actor.org.id,p_location:actor.location,p_id:s,p_name:'Alumno sintético V3',p_discipline:'BJJ',p_grade:'Blanco',p_active:true});
 await rpc('create_student_contract',{p_id:contract,p_plan:plan,p_student:s,p_payer_name:'Pagador sintético V3',p_payer_email:`payer-${s}@example.test`,p_start:day(previous),p_terms:'Cuota mensual sintética. Puede comunicar su baja al terminar el período.',p_provider:'manual'});
 const current=randomUUID();for(const [id,start,end]of[[randomUUID(),previous,month],[current,month,next]] as const)await rpc('create_service_due',{p_id:id,p_contract:contract,p_start:day(start),p_end:day(end),p_due:day(start)});

 await login(page,actor);await expect(page).toHaveURL(new URL(actor.base,'http://127.0.0.1:3001').href);await page.goto(`${actor.base}/payments?due=${current}#payment`);await page.locator('#payment').getByLabel('Importe (EUR)',{exact:true}).fill('120');await page.locator('#payment').getByLabel('Fecha del pago',{exact:true}).fill(day(month));await page.getByRole('button',{name:'Confirmar registro',exact:true}).click();await expect(page.locator('#payment').getByRole('status')).toHaveText('Guardado');await page.goto(`${actor.base}/students/${s}`);
 await expect(page.locator('#billing')).toContainText('120,00');await expect(page.locator('#billing')).toContainText('Acceso autorizado');
 await page.getByText('Enlace para el pagador',{exact:true}).click();await page.getByRole('button',{name:'Crear enlace y QR',exact:true}).click();
 const personal=page.getByLabel('Enlace personal',{exact:true});await expect(personal).toBeVisible();const link=await personal.inputValue();
 expect(new URL(link).hash.length).toBe(65);await expect(page.getByAltText('QR individual del pagador')).toBeVisible();
 mkdirSync('.local/qa',{recursive:true});await page.screenshot({path:`.local/qa/v3-student-${info.project.name}.png`,fullPage:true});
 // Store only the local synthetic inspection account, never screenshots of provider keys.
 await page.context().storageState({path:'.local/v3-owner-state.json'});
 writeFileSync('.local/v3-browser.json',JSON.stringify({email:actor.email,password:actor.password,base:actor.base,student:s,link}),{mode:0o600});
 const context=await browser.newContext(),payer=await context.newPage();await payer.goto(link);
 await expect(payer.getByRole('heading',{name:'Tu cuota',exact:true})).toBeVisible();await expect(payer.getByText('BJJ mensual',{exact:true})).toBeVisible();
 await expect(payer.getByText('Realiza el pago por el medio acordado con tu academia.',{exact:true})).toHaveCount(0);
 await expect.poll(()=>new URL(payer.url()).hash).toBe('');await expect(payer.locator('body')).not.toContainText('Alumno sintético V3');
 expect((await context.request.post('/api/payer',{headers:{Origin:'https://invalid.example'},data:{action:'offer'}})).status()).toBe(403);
 await payer.getByText('Gestionar mi cuota',{exact:true}).click();await payer.getByRole('button',{name:'Enviar código',exact:true}).click();await expect(payer.getByLabel('Código del correo')).toBeVisible();
 const mail=await drainMail(actor.admin,{provider:'local',directory:'.local-data/mail'},'http://127.0.0.1:3001',actor.org.id,10);expect(mail.failed).toBe(0);
 const messages=readdirSync('.local-data/mail').map(file=>JSON.parse(readFileSync(`.local-data/mail/${file}`,'utf8')));const code=messages.find(m=>m.to===`payer-${s}@example.test`&&m.subject==='Tu código de verificación')?.text.match(/Código: (\d{6})/)?.[1];expect(code).toBeTruthy();
 await payer.getByLabel('Código del correo').fill('xxxxxx');expect(await payer.getByLabel('Código del correo').evaluate((input:HTMLInputElement)=>input.validity.valid)).toBe(false);
  await payer.getByLabel('Código del correo').fill(code);await payer.getByRole('button',{name:'Verificar',exact:true}).click();await expect(payer.getByRole('combobox',{name:'Solicitud',exact:true})).toBeVisible();
 // Expiry between verification and submission must reopen verification, never
 // pretend a cancellation succeeded or strand the user behind a generic error.
 maintenance(`update public.payer_identity_codes set verified_until=now()-interval '1 second',created_at=now()-interval '2 minutes' where link_id in(select id from public.payer_links where contract_id='${contract}');`);
 await payer.getByRole('button',{name:'Confirmar comunicación',exact:true}).click();await expect(payer.getByRole('main').getByRole('alert')).toContainText('La verificación ha caducado.');
 await expect(payer.getByRole('combobox',{name:'Solicitud',exact:true})).toHaveCount(0);expect((await actor.db.from('student_contracts').select('renews').eq('id',contract).single()).data?.renews).toBe(true);
 const previousMail=new Set(readdirSync('.local-data/mail'));
 await payer.getByRole('button',{name:'Enviar código',exact:true}).click();await expect(payer.getByLabel('Código del correo')).toBeVisible();
 expect((await drainMail(actor.admin,{provider:'local',directory:'.local-data/mail'},'http://127.0.0.1:3001',actor.org.id,10)).failed).toBe(0);
 const fresh=readdirSync('.local-data/mail').filter(file=>!previousMail.has(file)).map(file=>JSON.parse(readFileSync(`.local-data/mail/${file}`,'utf8'))).find(m=>m.to===`payer-${s}@example.test`&&m.subject==='Tu código de verificación')?.text.match(/Código: (\d{6})/)?.[1];expect(fresh).toBeTruthy();
 await payer.getByLabel('Código del correo').fill(fresh);await payer.getByRole('button',{name:'Verificar',exact:true}).click();
 await payer.getByRole('button',{name:'Confirmar comunicación',exact:true}).click();await expect(payer.getByRole('status')).toContainText('Baja recibida');
 expect((await drainMail(actor.admin,{provider:'local',directory:'.local-data/mail'},'http://127.0.0.1:3001',actor.org.id,10)).failed).toBe(0);
 await expect.poll(()=>readdirSync('.local-data/mail').map(file=>JSON.parse(readFileSync(`.local-data/mail/${file}`,'utf8'))).filter(m=>m.to===`payer-${s}@example.test`&&m.subject==='Hemos recibido tu baja').length).toBe(1);
 await page.reload();await expect(page.locator('#billing')).toContainText('Baja programada');await expect(page.locator('#billing')).toContainText('120,00');
 await page.goto(actor.base);await expect(page.getByRole('region',{name:'2 avisos pendientes',exact:true})).toBeVisible();await page.getByRole('link',{name:'Revisar avisos',exact:true}).click();await expect(page.locator('.billing-attention')).toContainText('Cuotas vencidas');await expect(page.locator('.billing-attention')).toContainText('Baja comunicada');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await page.screenshot({path:`.local/qa/v3-attention-${info.project.name}.png`,fullPage:true});
 await payer.screenshot({path:`.local/qa/v3-payer-${info.project.name}.png`,fullPage:true});await context.close();
});

test('Local instructor records actual attendance without finance access; inactive pupils remain recordable',async({page})=>{
 const owner=await academy(),teacher=await identity('v3-instructor'),student=randomUUID(),session=randomUUID();
 const result=await owner.db.rpc('save_student',{p_org:owner.org.id,p_location:owner.location,p_id:student,p_name:'Alumno sin cobertura',p_discipline:'BJJ',p_grade:'Blanco',p_active:true});expect(result.error).toBeNull();
 expect((await owner.db.rpc('save_session',{p_org:owner.org.id,p_location:owner.location,p_id:session,p_title:'Clase V3',p_discipline:'BJJ',p_local_start:new Date().toISOString().slice(0,16),p_duration:60,p_status:'scheduled'})).error).toBeNull();
 expect((await owner.db.rpc('invite_member',{p_org:owner.org.id,p_email:teacher.email,p_role:'instructor',p_locations:[owner.location]})).error).toBeNull();
 expect((await teacher.db.rpc('accept_invitation',{p_token:await invitation(teacher)})).error).toBeNull();
 await login(page,teacher);await expect(page).toHaveURL(new URL(owner.base,'http://127.0.0.1:3001').href);await page.goto(`${owner.base}/classes/${session}`);
 await expect(page.getByText('Revisar en recepción',{exact:true})).toBeVisible();await expect(page.locator('main')).not.toContainText('Deuda vencida');
 await page.getByRole('button',{name:'Marcar presente',exact:true}).click();await expect(page.getByRole('button',{name:'Quitar presencia',exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Terminar lista',exact:true}).click();await expect(page.getByRole('button',{name:'Guardar cambios',exact:true})).toBeDisabled();
 await page.reload();await expect(page.getByRole('button',{name:'Quitar presencia',exact:true})).toBeVisible();
 expect((await teacher.db.from('billing_incidents').select('id')).data).toEqual([]);expect((await teacher.db.rpc('student_financial_position',{p_student:student})).error).not.toBeNull();
 expect((await owner.db.from('billing_incidents').select('id').eq('student_id',student).eq('kind','attendance')).data).toHaveLength(1);
 expect((await owner.db.rpc('save_student',{p_org:owner.org.id,p_location:owner.location,p_id:student,p_name:'Alumno sin cobertura',p_discipline:'BJJ',p_grade:'Blanco',p_active:false})).error).toBeNull();
 await page.reload();await expect(page.getByText('No autorizado',{exact:true})).toBeVisible();
 for(const toggle of ['Quitar presencia','Marcar presente']){
  await page.getByRole('button',{name:toggle,exact:true}).click();
  await page.getByRole('button',{name:'Guardar cambios',exact:true}).click();await expect(page.getByRole('button',{name:'Guardar cambios',exact:true})).toBeDisabled();
 }
 await page.reload();await expect(page.getByRole('button',{name:'Quitar presencia',exact:true})).toBeVisible();
 const outside=await academy();expect((await outside.db.rpc('student_access_status',{p_org:owner.org.id,p_students:[student]})).data).toEqual([]);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
