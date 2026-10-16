import {test, expect} from '@playwright/test';
import {randomUUID} from 'node:crypto';
import {academy, identity, invitation, login, maintenance} from './fixtures';

test('invitation switches accounts, preserves unfinished onboarding, and enforces location and revoked access', async ({page,browser}) => {
 const owner = await academy(), recipient = await identity('manager');
 const ownOrg = await recipient.db.rpc('create_organization', {p_name: 'Academia propia sin terminar', p_country: 'ES', p_timezone: 'Europe/Madrid', p_locale: 'es', p_disciplines: ['Judo']});
 expect(ownOrg.error).toBeNull();
 maintenance(`update public.saas_accounts set seat_limit=2 where organization_id='${owner.org.id}' and exists(select 1 from public.organizations where id='${owner.org.id}' and created_by='${owner.id}')`);
 const second = randomUUID();
 expect((await owner.db.rpc('save_location', {p_org: owner.org.id, p_id: second, p_name: 'Sede restringida', p_timezone: 'Europe/Madrid'})).error).toBeNull();
 for (const [location, name] of [[owner.location, 'Alumno visible sintético'], [second, 'Alumno restringido sintético']]) {
  const student = randomUUID(), due = randomUUID();
  expect((await owner.db.rpc('save_student', {p_org: owner.org.id, p_location: location, p_id: student, p_name: name, p_discipline: 'BJJ', p_grade: 'Blanco', p_active: true})).error).toBeNull();
  expect((await owner.db.rpc('save_billing_entity', {p_org: owner.org.id, p_location: location, p_id: randomUUID(), p_name: 'Entidad sintética', p_country: 'ES'})).error).toBeNull();
  expect((await owner.db.rpc('create_due', {p_org: owner.org.id, p_location: location, p_id: due, p_student: student, p_concept: 'Cuota sintética', p_amount: 5000, p_due: '2026-10-20'})).error).toBeNull();
  expect((await owner.db.rpc('record_payment', {p_due: due, p_id: randomUUID(), p_amount: 5000, p_method: 'cash', p_paid_at: '2026-10-16T12:00:00Z', p_reference: name})).error).toBeNull();
 }
 await login(page, owner, `${owner.base}/team`);
 const inviteForm = page.locator('form').filter({has: page.locator('input[value="invite"]')});
 await inviteForm.getByLabel('Correo electrónico', {exact: true}).fill(recipient.email);
 await inviteForm.getByRole('combobox', {name: 'Rol', exact: true}).selectOption('manager');
 await inviteForm.getByRole('checkbox', {name: 'Sede sintética', exact: true}).check();
 await inviteForm.getByRole('button', {name: 'Invitar a una persona', exact: true}).click();
 await expect(inviteForm.getByRole('status')).toContainText('guardada');
 const token = await invitation(recipient), destination = `/es/invite?token=${token}`;
 await page.goto(destination);
 await page.getByRole('button', {name: 'Aceptar invitación', exact: true}).click();
 await expect(page.locator('main').getByRole('alert')).toContainText('no es válida para esta cuenta');
 await page.getByRole('button', {name: 'Usar otra cuenta', exact: true}).click();
 await expect.poll(() => new URL(page.url()).pathname).toBe('/es/login');
 // Compare only booleans so a failed test never prints the invitation token.
 expect(new URL(page.url()).searchParams.get('next') === destination).toBe(true);
 await page.getByRole('textbox', {name: 'Correo electrónico', exact: true}).fill(recipient.email);
 await page.getByLabel('Contraseña', {exact: true}).fill(recipient.password);
 await page.getByRole('button', {name: 'Entrar', exact: true}).click();
 await expect(page.getByRole('button', {name: 'Aceptar invitación', exact: true})).toBeVisible();
 await page.getByRole('button', {name: 'Aceptar invitación', exact: true}).click();
 await expect(page.locator('main h1')).toHaveText('Tu equipo, de un vistazo');
 expect(new URL(page.url()).pathname).toBe(owner.base);
 await page.goto(`${owner.base}/students`);
 await expect(page.getByRole('link', {name: 'Alumno visible sintético', exact: true})).toBeVisible();
 await expect(page.getByRole('link', {name: 'Alumno restringido sintético', exact: true})).toHaveCount(0);
 await expect(page.locator('.filter-form').getByRole('combobox', {name: 'Sede', exact: true}).locator('option')).toHaveCount(2);
 const report = `/api/reports?org=${owner.org.slug}&kind=payments&from=2026-10-01&to=2026-10-31`;
 const csv = await page.request.get(report);
 expect(csv.status()).toBe(200);
 const text = await csv.text();
 expect(text).toContain('Alumno visible sintético');
 expect(text).not.toContain('Alumno restringido sintético');
 await page.goto(`${owner.base}/team`);
 await expect(page.getByRole('heading', {name: '404', exact: true})).toBeVisible();
 await expect(page.getByRole('link', {name: 'Volver a mis academias', exact: true})).toBeVisible();
 await expect(page.getByRole('button', {name: 'Invitar a una persona', exact: true})).toHaveCount(0);
 await page.goto('/es/app');
 await expect(page.getByRole('heading', {name: 'Elige tu academia', exact: true})).toBeVisible();
 await expect(page.getByRole('link', {name: 'Continuar configuración', exact: true})).toBeVisible();
 const progress = await recipient.db.from('onboarding_progress').select('completed_at,step').eq('organization_id', ownOrg.data).single();
 expect(progress.data).toMatchObject({completed_at: null, step: 1});
 await page.goto(destination);
 await page.getByRole('button', {name: 'Aceptar invitación', exact: true}).click();
 await expect(page.locator('main').getByRole('alert')).toBeVisible();
 // Switching accounts signed the original owner out globally. Reauthenticate in a separate browser.
 expect((await owner.db.rpc('revoke_membership', {p_org: owner.org.id, p_user: recipient.id})).error?.code).toBe('42501');
 const ownerContext=await browser.newContext({baseURL:new URL(page.url()).origin,viewport:page.viewportSize()});
 try{
  const ownerPage=await ownerContext.newPage();
  await login(ownerPage,owner,`${owner.base}/team`);
  const member=ownerPage.getByRole('row').filter({hasText:recipient.email}).filter({has:ownerPage.locator('input[value="revoke"]')});
  await member.locator('summary').click();
  await member.getByRole('button',{name:'Confirmar revocación',exact:true}).click();
  await expect(ownerPage.getByRole('row').filter({hasText:recipient.email}).getByRole('cell',{name:'Inactivo',exact:true})).toBeVisible();
 }finally{await ownerContext.close();}
 await page.goto(`${owner.base}/students`);
 await expect(page.getByRole('heading', {name: '404', exact: true})).toBeVisible();
 await expect(page.getByRole('link', {name: 'Alumno visible sintético', exact: true})).toHaveCount(0);
 expect((await page.request.get(report)).status()).toBe(400);
 await owner.db.auth.signOut();
 await recipient.db.auth.signOut();
});
