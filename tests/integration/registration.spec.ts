import {LEGAL_VERSION} from '../../src/content/legal/version';
import {test, expect} from '@playwright/test';
import {randomBytes, randomUUID} from 'node:crypto';
import {client} from './fixtures';
import {privateCopy} from '../../src/content/private-app';
import {copy as publicCopy} from '../../src/content/public-site';

for (const locale of ['es', 'en', 'pt'] as const) {
test(`${locale}: public signup, delivered confirmation, scanner-safe link and seven days without a card`, async ({page, browser, request, baseURL}, testInfo) => {
 test.skip(process.env.NEXT_PUBLIC_SUPABASE_URL !== 'http://127.0.0.1:54321', 'Requires isolated local Auth and Mailpit');
 const email = `signup-${randomUUID()}@example.test`, password = randomBytes(24).toString('base64url');
 const db = client();
 const copy = privateCopy[locale];
 const labels = {
  es: ['Confirmar y continuar', 'Tu equipo', 'Nombre del equipo', 'Continuar a mis sedes', 'Nombre de la sede', 'Guardar sede 1', 'Continuar a los horarios', 'Terminar y abrir mi panel'],
  en: ['Confirm and continue', 'Your team', 'Team name', 'Continue to my locations', 'Location name', 'Save location 1', 'Continue to timetables', 'Finish and open my dashboard'],
  pt: ['Confirmar e continuar', 'A sua equipa', 'Nome da equipa', 'Continuar para os meus locais', 'Nome do local', 'Guardar local 1', 'Continuar para os horários', 'Terminar e abrir o meu painel'],
 }[locale];
 await page.goto(`/${locale}`);
 await page.locator('.hero-actions').getByRole('link',{name:publicCopy[locale].primary,exact:true}).click();
 await expect(page).toHaveURL(`${baseURL}/${locale}/register`);
 await expect(page.getByText(/7 (días|days|dias)|7-day/).first()).toBeVisible();
 await page.getByLabel(copy.email, {exact: true}).fill(email);
 await page.getByLabel(copy.password, {exact: true}).fill(password);
 await expect(page.locator('[name="terms_accepted"]')).not.toBeChecked();
 // Bypass native validation: the server must still reject absent acceptance.
 await page.locator('form').first().evaluate(form=>(form as HTMLFormElement).noValidate=true);
 await page.getByRole('button', {name: copy.register, exact: true}).click();
 await expect(page.locator('form').first().getByRole('alert')).toContainText(/condiciones|terms|condições/);
 await page.locator('[name="terms_accepted"]').check();
 await page.getByRole('button', {name: copy.register, exact: true}).click();
 await expect(page.getByRole('status')).toHaveText(copy.checkEmail);
 expect((await db.auth.signInWithPassword({email, password})).error?.code).toBe('email_not_confirmed');
 let messageId = '';
 await expect.poll(async () => {
  const response = await request.get('http://127.0.0.1:54324/api/v1/messages');
  const inbox = await response.json();
  messageId = inbox.messages.find((message: {ID: string; To: {Address: string}[]}) => message.To.some(recipient => recipient.Address === email))?.ID ?? '';
  return Boolean(messageId);
 }).toBe(true);
 const mail = await (await request.get(`http://127.0.0.1:54324/api/v1/message/${messageId}`)).json();
 const html = mail.HTML as string;
 expect(html.includes('/images/email-logo.png')).toBe(true);
 const href = html.match(/href="([^"]*token_hash=[^"]*)"/)?.[1]?.replaceAll('&amp;', '&');
 expect(Boolean(href)).toBe(true);
 const confirmation = new URL(href!);
 // Assert booleans so failed assertions never print the bearer token.
 expect(confirmation.origin === new URL(baseURL!).origin).toBe(true);
 expect(confirmation.pathname === `/${locale}/auth/confirm`).toBe(true);
 await page.goto(confirmation.href);
 await page.reload();
 await expect(page.getByRole('button', {name: labels[0], exact: true})).toBeVisible();
 expect((await db.auth.signInWithPassword({email, password})).error?.code).toBe('email_not_confirmed');
 // The email may be opened in a different browser from the registration form.
 const other = await browser.newContext({baseURL, viewport: page.viewportSize()!});
 try {
  const confirmed = await other.newPage();
  await confirmed.goto(confirmation.href);
  await expect(confirmed.getByRole('button',{name:labels[0],exact:true})).toBeEnabled();
  const gap=await confirmed.evaluate(()=>{
   const description=document.querySelector('.confirmation-description')!.getBoundingClientRect();
   const button=document.querySelector('.auth-confirm button')!.getBoundingClientRect();
   return button.top-description.bottom;
  });
  expect(gap).toBeGreaterThanOrEqual(28);
  expect(await confirmed.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  if(locale==='es')await confirmed.screenshot({path:testInfo.outputPath('confirmation.png'),fullPage:true});
  await confirmed.getByRole('button', {name: labels[0], exact: true}).click();
  await expect(confirmed.getByRole('heading', {name: labels[1], exact: true})).toBeVisible();
  expect(await confirmed.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  if (locale === 'es') await confirmed.screenshot({path: testInfo.outputPath('onboarding.png'), fullPage: true});
  await confirmed.getByLabel(labels[2], {exact: true}).fill('Registro público sintético');
  await confirmed.locator('[name="terms_accepted"]').check();
  await confirmed.getByRole('button', {name: labels[3], exact: true}).click();
  await confirmed.getByLabel(labels[4], {exact: true}).fill('Sede de prueba');
  await confirmed.getByRole('button', {name: labels[5], exact: true}).click();
  await confirmed.getByRole('button', {name: labels[6], exact: true}).click();
  await confirmed.getByRole('button', {name: labels[7], exact: true}).click();
  expect((await db.auth.signInWithPassword({email, password})).error).toBeNull();
  const acceptances=await db.from('account_terms_acceptances').select('version,scope,locale,accepted_at');
  expect(acceptances.error).toBeNull();expect(acceptances.data).toHaveLength(2);
  for(const acceptance of acceptances.data!){expect(acceptance.version).toBe(LEGAL_VERSION);expect(acceptance.locale).toBe(locale);expect(Date.parse(acceptance.accepted_at)).toBeGreaterThan(Date.now()-120000);}
  const {data: account, error} = await db.from('saas_accounts').select('*').single();
  expect(error).toBeNull();
  expect(account.status).toBe('trialing');
  expect(account.stripe_customer_id).toBeNull();
  expect(account.stripe_subscription_id).toBeNull();
  const remaining = Date.parse(account.trial_ends_at) - Date.now();
  expect(remaining).toBeGreaterThan(7 * 86400000 - 120000);
  expect(remaining).toBeLessThanOrEqual(7 * 86400000);
  await confirmed.reload();
  await expect.poll(() => new URL(confirmed.url()).pathname.includes('/app/o/')).toBe(true);
  expect((await db.from('saas_accounts').select('*').single()).data).toEqual(account);
 } finally { await other.close(); }
});
}
