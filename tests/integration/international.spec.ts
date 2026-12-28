import {test, expect} from '@playwright/test';
import {LEGAL_VERSION} from '../../src/content/legal/version';
import {mkdir} from 'node:fs/promises';
import {identity, login} from './fixtures';
import {academyCountries, countryTimezones} from '../../src/lib/geography';

test('country selection updates the editable timezone, survives a save error and persists the academy region', async ({page}, info) => {
 const actor = await identity('international');
 await login(page, actor);
 const country = page.getByRole('combobox', {name: 'País de la academia que contrata', exact: true});
 const timezone = page.getByRole('combobox', {name: 'Tu hora local', exact: true});
 for (const code of academyCountries) {
  await country.selectOption(code);
  await expect(page.locator('.legal-acceptance a[href*="/processing"]')).toHaveAttribute('href',`/es/legal/processing?version=${LEGAL_VERSION}&country=${code}`);
  await expect(timezone).toHaveValue(countryTimezones[code][0]);
  await expect(page.getByRole('link', {name: 'Contratación y datos en tu país'})).toHaveAttribute('href', `/es/legal/countries?country=${code}`);
 }
 await country.selectOption('US');
 await timezone.selectOption('America/Phoenix');
 await page.getByLabel('Nombre del equipo', {exact: true}).fill('Academia internacional ficticia');
 await page.locator('input[name=terms_accepted]').check();
 // An interrupted submission must retain the country and the chosen local time.
 await page.route('**/onboarding**', route => route.request().method() === 'POST' ? route.abort('failed') : route.continue());
 await page.getByRole('button', {name: 'Continuar a mis sedes', exact: true}).click();
 await expect(page.getByRole('alert').filter({hasText: 'Guardado sin confirmar'})).toBeVisible();
 await expect(page.getByRole('button', {name: 'Continuar a mis sedes', exact: true})).toBeEnabled();
 await expect(country).toHaveValue('US');
 await expect(timezone).toHaveValue('America/Phoenix');
 await page.unrouteAll({behavior: 'wait'});
 const evidence = `.local/international-20261031/${info.project.name}`;
 await mkdir(evidence, {recursive: true});
 await page.screenshot({path: `${evidence}/onboarding.png`, fullPage: true, scale: 'css'});
 expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
 await page.getByRole('button', {name: 'Continuar a mis sedes', exact: true}).click();
 await expect(page.getByRole('heading', {name: 'Añadir sede 1', exact: true})).toBeVisible();
 await expect(page.getByRole('combobox', {name: 'Hora local de esta sede', exact: true})).toHaveValue('America/Phoenix');
 const saved = await actor.db.from('organizations').select('country,timezone').single();
 expect(saved.error).toBeNull();
 expect(saved.data).toEqual({country: 'US', timezone: 'America/Phoenix'});
 const acceptance = await actor.db.from('account_terms_acceptances').select('version').eq('scope', 'academy').single();
 expect(acceptance.error).toBeNull();
 expect(acceptance.data?.version).toBe(LEGAL_VERSION);
 await page.getByLabel('Nombre de la sede', {exact: true}).fill('Sede internacional ficticia');
 await page.getByRole('button', {name: 'Guardar sede 1', exact: true}).click();
 await page.getByRole('button', {name: 'Configurar horario semanal', exact: true}).click();
 await page.getByRole('button', {name: 'Terminar y abrir mi panel', exact: true}).click();
 const organization = await actor.db.from('organizations').select('id,slug').single();
 expect(organization.error).toBeNull();
 await page.goto(`/es/app/o/${organization.data!.slug}/payments?setup=collections`);
 await expect(page.getByRole('combobox', {name: 'País del titular', exact: true})).toHaveValue('US');
 await page.getByLabel('Nombre del titular', {exact: true}).fill('Titular internacional ficticio');
 await page.getByRole('button', {name: 'Guardar titular', exact: true}).click();
 await expect(page.getByRole('heading', {name: 'Titular internacional ficticio', exact: true})).toBeVisible();
 const recipient = await actor.db.from('billing_entities').select('country').eq('organization_id', organization.data!.id).single();
 expect(recipient.error).toBeNull();
 expect(recipient.data?.country).toBe('US');
 await expect(page.getByText('Square no está habilitado en gymindex para este país.', {exact: false})).toBeVisible();
});

test('country information works on mobile with native language sections and archived accepted documents', async ({page}, info) => {
 const errors: string[] = [];
 page.on('pageerror', error => errors.push(error.message));
 const evidence = `.local/international-20261031/${info.project.name}`;
 await mkdir(evidence, {recursive: true});
 for (const code of ['DE', 'BR', 'GE', 'US', 'FR', 'PL', 'IT', 'NL']) {
  const response = await page.goto(`/es/legal/countries?country=${code}`);
  expect(response?.status()).toBe(200);
  await expect(page.locator('section[lang]')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({path: `${evidence}/country-${code}.png`, fullPage: true, scale: 'css'});
 }
 await page.getByLabel('País', {exact: true}).selectOption('GE');
 await page.getByRole('button', {name: 'Consultar', exact: true}).click();
 await expect(page).toHaveURL(/country=GE/);
 await page.getByRole('link', {name: 'EN', exact: true}).click();
 await expect(page).toHaveURL(/en\/legal\/countries\?country=GE/);
 await expect(page.locator('section[lang=ka]')).toBeVisible();
 for (const locale of ['es', 'en', 'pt']) {
  for (const version of ['2026-10-19', '2026-10-31','2026-12-28',LEGAL_VERSION]) {
   for (const kind of ['terms', 'processing']) {
    const response = await page.goto(`/${locale}/legal/${kind}?version=${version}`);
    expect(response?.status()).toBe(200);
    await expect(page.locator('h1')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
   }
  }
 }
 expect((await page.goto('/es/legal/countries?country=__proto__'))?.status()).toBe(404);
 expect(errors).toEqual([]);
});
