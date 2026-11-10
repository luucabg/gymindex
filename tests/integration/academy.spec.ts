import {test,expect} from '@playwright/test';
import {createClient} from '@supabase/supabase-js';
import {randomUUID,randomBytes} from 'node:crypto';
import {mkdirSync} from 'node:fs';

// Real Supabase Auth and RLS. No network mocks. Run only with playwright.private.config.ts.
// Test users remain in the named development project for inspection. No reset or bulk deletion.
test('real identity, resumable onboarding, student, class, payments, panels and revoked instructor scope',async({page},testInfo)=>{
 const reportFrom=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid'}).format(new Date());
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL!,key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;
 const admin=createClient(url,process.env.SUPABASE_SECRET_KEY!,{auth:{persistSession:false,autoRefreshToken:false}});
 const tag=randomUUID().slice(0,8),email=`owner+${tag}@example.test`,password=randomBytes(24).toString('base64url');
 const created=await admin.auth.admin.createUser({email,password,email_confirm:true});if(created.error)throw new Error('Could not create the synthetic test identity');
 await page.goto('/es/login');await page.getByRole('textbox',{name:'Correo electrónico',exact:true}).fill(email);await page.getByLabel('Contraseña',{exact:true}).fill(password+'-wrong');await page.getByRole('button',{name:'Entrar',exact:true}).click();
 await expect(page.locator('.auth-panel').getByRole('alert')).toContainText('No hemos podido iniciar sesión');
 await expect(page.locator('.auth-panel').getByRole('alert')).toBeFocused();
 await expect(page.getByRole('textbox',{name:'Correo electrónico',exact:true})).toHaveValue(email);
 await page.getByLabel('Contraseña',{exact:true}).fill(password);await page.getByRole('button',{name:'Entrar',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Tu equipo',exact:true})).toBeVisible();await expect(page).toHaveURL(/onboarding/);
 await page.getByLabel('Nombre del equipo',{exact:true}).fill(`Academia E2E ${tag}`);await page.locator('input[name="terms_accepted"]').check();await page.getByRole('button',{name:'Continuar a mis sedes',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Tus sedes',exact:true})).toBeVisible();
 // An invalid step resumes the saved location stage instead of restarting.
 await page.goto('/es/onboarding?step=2.5');await expect(page.getByRole('heading',{name:'Tus sedes',exact:true})).toBeVisible();
 await page.getByRole('link',{name:'PT',exact:true}).click();await expect(page.getByRole('heading',{name:'Os seus locais',exact:true})).toBeVisible();
 await page.getByRole('link',{name:'ES',exact:true}).click();await page.getByLabel('Nombre de la sede',{exact:true}).fill('Sede sintética');await page.getByRole('button',{name:'Guardar y salir',exact:true}).click();await expect(page).toHaveURL(/login/);
 await page.getByRole('textbox',{name:'Correo electrónico',exact:true}).fill(email);await page.getByLabel('Contraseña',{exact:true}).fill(password);await page.getByRole('button',{name:'Entrar',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Tus sedes',exact:true})).toBeVisible();await page.getByRole('button',{name:'Continuar a los horarios',exact:true}).click();await page.getByRole('button',{name:'Terminar y abrir mi panel',exact:true}).click();
 await expect(page).toHaveURL(/\/app\/o\//);const base=page.url();
 await page.goto(`${base}/students`);await page.getByRole('button',{name:'Añadir alumno',exact:true}).first().click();const studentForm=page.getByRole('dialog');await studentForm.getByLabel('Nombre y apellidos',{exact:true}).fill('Alumno sintético');await studentForm.locator('select[name=discipline]').selectOption('BJJ');await studentForm.getByRole('button',{name:'Guardar y abrir ficha',exact:true}).click();await expect(page.getByRole('heading',{name:'Alumno sintético',exact:true})).toBeVisible();await page.reload();await expect(page.getByRole('heading',{name:'Alumno sintético',exact:true})).toBeVisible();
 await page.goto(`${base}/classes?view=new`);await page.getByLabel('Nombre de la clase',{exact:true}).fill('Clase sintética');await page.getByLabel('Fecha y hora',{exact:true}).fill('2026-10-20T18:00');await page.locator('#class-form select[name=discipline]').selectOption('BJJ');await page.locator('#class-form').getByRole('button',{name:'Guardar',exact:true}).click();await expect(page.getByRole('heading',{name:'Clase sintética',exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Marcar presente',exact:true}).click();await expect(page.getByRole('button',{name:'Quitar presencia',exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Terminar lista',exact:true}).click();await expect(page.getByRole('button',{name:'Guardar cambios',exact:true})).toBeDisabled();
 await page.reload();await expect(page.getByRole('button',{name:'Quitar presencia',exact:true})).toBeVisible();
 await page.goto(`${base}/payments`);
 await page.getByRole('link',{name:'Opciones de cobro',exact:true}).click();
 await page.getByLabel('Nombre del titular',{exact:true}).fill('Entidad sintética');await page.getByRole('combobox',{name:'País del titular',exact:true}).selectOption('ES');
 await page.getByRole('button',{name:'Guardar titular',exact:true}).click();await expect(page.getByRole('heading',{name:'Entidad sintética',exact:true})).toBeVisible();
 await page.goto(`${base}/payments`);
 await page.getByRole('link',{name:'Crear cuota',exact:true}).click();const due=page.locator('form').filter({has:page.locator('input[name="concept"]')});await due.locator('select[name=student_id]').selectOption({label:'Alumno sintético (Sede sintética)'});await due.getByLabel('Concepto',{exact:true}).fill('Cuota sintética');await due.getByLabel('Importe (EUR)',{exact:true}).fill('50');await due.getByLabel('Vencimiento',{exact:true}).fill('2026-10-20');await due.getByRole('button',{name:'Guardar cuota',exact:true}).click();
 await expect(due.getByRole('status')).toHaveText('Guardado');await page.getByRole('link',{name:'Volver a cuotas',exact:true}).click();
 await page.getByRole('row').filter({hasText:'Cuota sintética'}).getByRole('link',{name:'Alumno sintético',exact:true}).click();
 await page.locator('#payment').getByLabel('Importe (EUR)',{exact:true}).fill('50');await page.getByRole('button',{name:'Confirmar registro',exact:true}).click();
 await expect(page.getByRole('cell',{name:'Pagado',exact:true})).toBeVisible();await page.reload();await expect(page.getByRole('cell',{name:'Pagado',exact:true})).toBeVisible();
 await page.getByRole('link',{name:'Pagos recibidos',exact:true}).click();const refund=page.locator('details').filter({has:page.locator('input[value="refund"]')});
 await refund.locator('summary').click();await refund.getByLabel('Importe (EUR)',{exact:true}).fill('10');await refund.getByLabel('Motivo',{exact:true}).fill('Devolución de prueba');await refund.getByRole('button',{name:'Confirmar devolución',exact:true}).click();await expect(refund.getByRole('status')).toHaveText('Guardado');
 await page.getByRole('link',{name:'Cuotas',exact:true}).click();await expect(page).toHaveURL(/view=fees/);await page.reload();await expect(page.getByRole('cell',{name:'Pendiente',exact:true})).toBeVisible();
 const reportTo=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid'}).format(new Date());
 const csv=await page.request.get(`/api/reports?org=${new URL(base).pathname.split('/').at(-1)}&kind=payments&from=${reportFrom}&to=${reportTo}`);
 expect(csv.status()).toBe(200);expect(csv.headers()['content-type']).toContain('text/csv');expect(await csv.text()).toContain('5000');
 mkdirSync('.local/qa',{recursive:true});
 await page.screenshot({path:`.local/qa/payments-${testInfo.project.name}.png`,fullPage:true,caret:'initial'});
 for(const section of ['inventory','reports','team','settings','recognition','']){
  const response=await page.goto(`${base}${section?`/${section}`:''}`);expect(response?.status()).toBe(200);
  await expect(page.locator('main h1')).toBeVisible();
  await expect(page.locator('main')).not.toContainText(/Entorno de desarrollo|Development environment|Ambiente de desenvolvimento/);
  if(section==='settings'){await page.locator('.settings-group>summary').filter({hasText:'Suscripción a gymindex'}).click();await expect(page.getByText('La contratación online aún no está disponible.',{exact:false})).toBeVisible();}
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);
  if(await page.locator('.mobile-app-nav').isVisible())await page.getByRole('button',{name:'Menú',exact:true}).click();
  const navigation=await page.locator('.mobile-app-nav').isVisible()?page.locator('.app-menu nav'):page.locator('.desktop-app-nav');
  await expect(navigation.locator('[aria-current]')).toBeVisible();
  await expect.poll(()=>navigation.evaluate(nav=>{
   const active=nav.querySelector('[aria-current]')!.getBoundingClientRect(),bounds=nav.getBoundingClientRect();
   return active.left>=bounds.left-1&&active.right<=bounds.right+1;
  })).toBe(true);
  if(await page.locator('.mobile-app-nav').isVisible())await page.getByRole('button',{name:'Cerrar menú',exact:true}).click();
 }
 await page.screenshot({path:`.local/qa/dashboard-${testInfo.project.name}.png`,fullPage:true,caret:'initial'});
 for(const locale of ['pt','en','es']){
  await page.locator('.app-language-menu summary').click();
  await page.locator('.app-language-menu').getByRole('link',{name:{es:'Español',en:'English',pt:'Português'}[locale],exact:true}).click();
  await expect(page).toHaveURL(new RegExp(`/${locale}/app/o/`));await expect(page.locator('main h1')).toBeVisible();
 }
 const owner=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});expect((await owner.auth.signInWithPassword({email,password})).error).toBeNull();
 const org=(await owner.from('organizations').select('id').single()).data!;const loc=(await owner.from('locations').select('id').eq('organization_id',org.id).single()).data!;
 const balances=await owner.rpc('fee_balances',{p_org:org.id,p_limit:50,p_offset:0});expect(balances.error).toBeNull();expect(balances.data?.[0].outstanding).toBe(1000);
 const teacherEmail=`teacher+${tag}@example.test`,teacherPassword=randomBytes(24).toString('base64url');const teacher=(await admin.auth.admin.createUser({email:teacherEmail,password:teacherPassword,email_confirm:true})).data.user;if(!teacher)throw new Error('Could not create the synthetic instructor');
 const invite=await owner.rpc('invite_member',{p_org:org.id,p_email:teacherEmail,p_role:'instructor',p_locations:[loc.id]});expect(invite.error).toBeNull();
 const outbox=await admin.from('email_outbox').select('payload').eq('recipient',teacherEmail).single();if(outbox.error)throw new Error('Fixture invitation missing');
 const restricted=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});expect((await restricted.auth.signInWithPassword({email:teacherEmail,password:teacherPassword})).error).toBeNull();expect((await restricted.rpc('accept_invitation',{p_token:outbox.data.payload.token})).error).toBeNull();
 expect((await restricted.from('students').select('id')).data).toHaveLength(1);expect((await restricted.from('payments').select('id')).data).toHaveLength(0);
 expect((await restricted.rpc('save_student',{p_org:org.id,p_location:loc.id,p_id:randomUUID(),p_name:'Blocked',p_discipline:'BJJ',p_grade:'',p_active:true})).error).not.toBeNull();
 expect((await owner.rpc('revoke_membership',{p_org:org.id,p_user:teacher.id})).error).toBeNull();expect((await restricted.from('students').select('id')).data).toHaveLength(0);
 await owner.auth.signOut();await restricted.auth.signOut();
});
