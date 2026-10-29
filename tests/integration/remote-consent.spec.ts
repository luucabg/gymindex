import {test,expect,type Page} from '@playwright/test';
import {randomUUID} from 'node:crypto';
import {mkdirSync,writeFileSync} from 'node:fs';
import {academy,login,maintenance} from './fixtures';
import {drainMail} from '../../src/lib/mail/worker';
const terms='Documento sintético de prueba. La firma por correo requiere comprobar identidad y representación legal antes del uso biométrico. La asistencia manual sigue disponible sin penalización. No es una política jurídica revisada.';
async function draw(page:Page){const canvas=page.locator('.signature-field canvas');await canvas.scrollIntoViewIfNeeded();const box=(await canvas.boundingBox())!;
 for(let row=0;row<3;row++){for(let point=0;point<=180;point++){await page.mouse.move(box.x+box.width*(.08+.84*point/180),box.y+box.height*(.26+row*.22+Math.sin(point*.33)*.13+Math.cos(point*.12)*.04));if(point===0)await page.mouse.down();}await page.mouse.up();}
 expect(await page.locator('input[name="signature"]').inputValue()).toMatch(/^data:image\/png;base64,/);
}
async function read(page:Page){await page.getByRole('button',{name:'Leer documento',exact:true}).click();const dialog=page.getByRole('dialog');await expect(dialog.locator('.consent-reader-end')).toBeVisible();await dialog.getByRole('button',{name:'Leer con texto ampliado',exact:true}).click();await expect(dialog.locator('.consent-pdf-text')).toContainText('La academia recibirá la firma');await expect(dialog.locator('.consent-pdf-text')).not.toContainText('Comprueba la identidad con el responsable presente');await dialog.locator('.consent-reader-scroll').evaluate(el=>{el.scrollTop=el.scrollHeight;});const next=dialog.getByRole('button',{name:'Continuar a la firma',exact:true});await expect(next).toBeEnabled();await next.click();}

test('guardian email, exact PDF, mobile signature, staff verification and withdrawal work without an administrative account',async({page,browser},info)=>{
 const owner=await academy(),policy=randomUUID(),student=randomUUID(),errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 expect((await owner.db.rpc('save_student',{p_org:owner.org.id,p_location:owner.location,p_id:student,p_name:'Alumno menor sintético',p_discipline:'BJJ',p_grade:'Blanco',p_active:true})).error).toBeNull();
 maintenance(`insert into public.student_profiles(student_id,organization_id,location_id,birth_date) values('${student}','${owner.org.id}','${owner.location}','2012-01-01');`);
 expect((await owner.db.rpc('publish_biometric_policy_v3',{p_id:policy,p_location:owner.location,p_locale:'es',p_controller:'Responsable sintético',p_address:'Dirección sintética 10',p_email:'privacy@example.test',p_terms:terms,p_months:12,p_reviewed:true,p_country:'ES',p_country_name:'',p_authority:'',p_validity:'until_withdrawn',p_remote:true})).error).toBeNull();
 await login(page,owner,`${owner.base}/students/${student}#facial-consent`);
 const section=page.locator('.remote-consent');await expect(section).toBeVisible();await expect(section.getByLabel('Quién debe firmar',{exact:true})).toHaveValue('guardian');
 await section.getByLabel('Correo de esa persona',{exact:true}).fill('guardian@example.test');await section.getByRole('button',{name:'Enviar documento por correo',exact:true}).click();await expect(section).toContainText('Solicitud activa');
 const queued=await owner.admin.from('email_outbox').select('payload').eq('organization_id',owner.org.id).eq('template','biometric_invitation').single();expect(queued.error).toBeNull();const payload=queued.data!.payload as {token:string;request_id:string};
 const delivered=await drainMail(owner.admin,{provider:'local',directory:'.local-data/mail'},'http://127.0.0.1:3001',owner.org.id,1,undefined,'biometric-request:'+payload.request_id);expect(delivered.accepted).toBe(1);
 const mobile=!info.project.name.includes('desktop'),guest=await browser.newContext({baseURL:'http://127.0.0.1:3001',viewport:mobile?{width:320,height:740}:{width:1280,height:900},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:mobile?2:1}),signer=await guest.newPage();signer.on('pageerror',e=>errors.push(e.message));
 try{
  const opening=signer.waitForResponse(r=>r.url().endsWith('/api/consent-signature')&&r.request().method()==='POST');
  await signer.goto(`/es/consent#${payload.token}`);await expect(signer.getByRole('heading',{name:'Alumno menor sintético',exact:true})).toBeVisible();expect(new URL(signer.url()).hash).toBe('');
  // Assert the application wire contract, including on Windows WebKit whose
  // cookie jar drops SameSite even for a minimal independent HTTPS server.
  const cookieHeader=await(await opening).headerValue('set-cookie');expect(cookieHeader).toMatch(/SameSite=strict/i);expect(cookieHeader).toMatch(/HttpOnly/i);expect(cookieHeader).toMatch(/Path=\/api\/consent-signature/i);
  const cookies=await guest.cookies();expect(cookies.some(c=>c.name.startsWith('gymindex_consent_')&&c.httpOnly)).toBe(true);expect(cookies.some(c=>c.name.startsWith('sb-'))).toBe(false);
  expect(await signer.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);mkdirSync('.local/qa',{recursive:true});await signer.screenshot({path:`.local/qa/remote-consent-before-${info.project.name}.png`,fullPage:true});
  await read(signer);await signer.getByLabel('Tu nombre completo',{exact:true}).fill('Tutor sintético');await signer.getByLabel('Relación legal con el alumno',{exact:true}).fill('Representante legal');await signer.getByLabel('Últimos 4 caracteres de tu documento, incluida la letra',{exact:true}).fill('678Z');await signer.getByRole('checkbox',{name:/Consiento expresamente/}).check();await draw(signer);
  await guest.setOffline(true);await signer.getByRole('button',{name:'Firmar y enviar a la academia',exact:true}).click();await expect(signer.locator('.consent-signing-step').getByRole('alert')).toContainText('Sin conexión');await expect(signer.getByLabel('Tu nombre completo',{exact:true})).toHaveValue('Tutor sintético');await guest.setOffline(false);
  await signer.getByRole('button',{name:'Firmar y enviar a la academia',exact:true}).click();await expect(signer.locator('article').getByRole('status')).toContainText('Firma recibida');await signer.reload();await expect(signer.locator('article').getByRole('status')).toContainText('Firma recibida');
  expect((await owner.db.from('biometric_consents').select('id').eq('student_id',student)).data).toEqual([]);
  const pdfUrl=await signer.getByRole('link',{name:'Descargar tu documento',exact:true}).getAttribute('href')||'',pdf=await guest.request.get(pdfUrl);expect(pdf.status()).toBe(200);expect(pdf.headers()['cache-control']).toContain('no-store');expect((await pdf.body()).subarray(0,5).toString()).toBe('%PDF-');
  writeFileSync(`.local/qa/remote-consent-pending-${info.project.name}.pdf`,await pdf.body());
  expect((await guest.request.post('/api/consent-signature',{headers:{Origin:'https://example.test'},data:{action:'sign',reference:await signer.evaluate(()=>sessionStorage.getItem('gymindex_consent_reference'))}})).status()).toBe(403);
  expect((await guest.request.get(pdfUrl,{headers:{Origin:'https://example.test'}})).status()).toBe(403);
  await page.reload();await expect(section).toContainText('Firma recibida, pendiente de comprobar');await section.getByLabel('Tu nombre completo, como responsable de la comprobación',{exact:true}).fill('Profesor sintético');await section.getByLabel('Últimos 4 caracteres del documento que has comprobado',{exact:true}).fill('111A');await section.getByLabel('Cómo has comprobado la identidad y representación',{exact:true}).selectOption('video_call');await section.getByLabel('Qué has comprobado, sin copiar documentos completos',{exact:true}).fill('Identidad y representación comprobadas con documentación sintética.');await section.getByRole('checkbox',{name:/He comprobado la identidad/}).check();await section.getByRole('button',{name:'Comprobar y registrar permiso',exact:true}).click();await expect(section.getByRole('alert')).toContainText('cuatro caracteres');
  await section.getByLabel('Últimos 4 caracteres del documento que has comprobado',{exact:true}).fill('678Z');await section.getByRole('button',{name:'Comprobar y registrar permiso',exact:true}).click();await expect(page.locator('#facial-consent .status-pill')).toHaveText('Firmado');
  const evidence=await owner.db.from('biometric_consents').select('id,signed_at,snapshot,record_hash').eq('student_id',student).single();expect(evidence.error).toBeNull();expect((evidence.data!.snapshot as {signature_method:string}).signature_method).toBe('remote_reviewed');
  await signer.reload();await expect(signer.locator('article').getByRole('status')).toContainText('ha comprobado');await signer.screenshot({path:`.local/qa/remote-consent-approved-${info.project.name}.png`,fullPage:true});expect(await signer.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  const approvedPdf=await guest.request.get(await signer.getByRole('link',{name:'Descargar tu documento',exact:true}).getAttribute('href')||'');expect(approvedPdf.status()).toBe(200);writeFileSync(`.local/qa/remote-consent-approved-${info.project.name}.pdf`,await approvedPdf.body());
  await signer.getByText('Retirar mi permiso',{exact:true}).click();await signer.getByRole('button',{name:'Confirmar retirada',exact:true}).click();await expect(signer.locator('article').getByRole('status')).toContainText('Permiso retirado');
  const revoked=await owner.db.from('biometric_consents').select('revoked_at,valid_until,expires_at,record_hash').eq('id',evidence.data!.id).single();expect(revoked.data!.revoked_at).toBeTruthy();expect(revoked.data!.valid_until).toBeTruthy();expect(revoked.data!.expires_at).toBeTruthy();expect(revoked.data!.record_hash).toBe(evidence.data!.record_hash);
  const anonymous=await browser.newContext({baseURL:'http://127.0.0.1:3001'});try{const response=await anonymous.request.get('/api/consent-signature?reference='+'a'.repeat(24));expect(response.status()).toBe(404);const bad=await anonymous.request.post('/api/consent-signature',{headers:{Origin:'https://example.test'},data:{action:'open',token:payload.token}});expect(bad.status()).toBe(403);}finally{await anonymous.close();}
  expect(errors).toEqual([]);
 }finally{mkdirSync('.local/qa',{recursive:true});writeFileSync(`.local/qa/remote-consent-diagnostic-${info.project.name}.json`,JSON.stringify({errors,cookies:(await guest.cookies()).map(({name,httpOnly,sameSite,secure,path})=>({name,httpOnly,sameSite,secure,path})),pathname:new URL(signer.url()).pathname}));await signer.screenshot({path:`.local/qa/remote-consent-final-${info.project.name}.png`,fullPage:true}).catch(()=>{});await guest.close();await owner.db.auth.signOut();}
});

test('two child links keep separate scope in the same parent browser',async({browser})=>{
 const owner=await academy(),policy=randomUUID();
 expect((await owner.db.rpc('publish_biometric_policy_v3',{p_id:policy,p_location:owner.location,p_locale:'es',p_controller:'Responsable sintético',p_address:'Dirección sintética 10',p_email:'privacy@example.test',p_terms:terms,p_months:12,p_reviewed:true,p_country:'ES',p_country_name:'',p_authority:'',p_validity:'until_withdrawn',p_remote:true})).error).toBeNull();
 const tokens:string[]=[],ids:string[]=[];
 for(const name of ['Primer menor sintético','Segundo menor sintético']){
  const student=randomUUID(),id=randomUUID();ids.push(id);expect((await owner.db.rpc('save_student',{p_org:owner.org.id,p_location:owner.location,p_id:student,p_name:name,p_discipline:'BJJ',p_grade:'Blanco',p_active:true})).error).toBeNull();
  maintenance(`insert into public.student_profiles(student_id,organization_id,location_id,birth_date) values('${student}','${owner.org.id}','${owner.location}','2012-01-01');`);
  expect((await owner.db.rpc('issue_biometric_consent_request',{p_id:id,p_student:student,p_policy:policy,p_email:'guardian@example.test',p_role:'guardian',p_locale:'es'})).error).toBeNull();
  const result=await owner.admin.from('email_outbox').select('payload').eq('dedupe_key','biometric-request:'+id).single();expect(result.error).toBeNull();tokens.push((result.data!.payload as {token:string}).token);
 }
 const guest=await browser.newContext({baseURL:'http://127.0.0.1:3001',viewport:{width:390,height:844},isMobile:true,hasTouch:true}),first=await guest.newPage(),second=await guest.newPage();
 try{
  await first.goto('/es/consent#'+tokens[0]);await expect(first.getByRole('heading',{name:'Primer menor sintético',exact:true})).toBeVisible();await second.goto('/es/consent#'+tokens[1]);await expect(second.getByRole('heading',{name:'Segundo menor sintético',exact:true})).toBeVisible();
  await first.reload();await expect(first.getByRole('heading',{name:'Primer menor sintético',exact:true})).toBeVisible();expect((await guest.cookies()).filter(c=>c.name.startsWith('gymindex_consent_'))).toHaveLength(2);
  await first.getByText('No quiero autorizar',{exact:true}).click();await first.getByRole('button',{name:'Confirmar retirada',exact:true}).click();await expect(first.locator('article').getByRole('status')).toContainText('Permiso retirado');await second.reload();await expect(second.getByRole('button',{name:'Leer documento',exact:true})).toBeVisible();
  const requests=await owner.db.from('biometric_consent_requests').select('id,status').in('id',ids);expect(requests.error).toBeNull();expect(requests.data!.find(r=>r.id===ids[0])!.status).toBe('cancelled');expect(requests.data!.find(r=>r.id===ids[1])!.status).toBe('sent');
 }finally{await guest.close();await owner.db.auth.signOut();}
});
