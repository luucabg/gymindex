import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {database, identity, asUser} from './harness.ts';
import {academyCountries, countryTimezones} from '../../src/lib/geography.ts';

test('International terms preserve old evidence and record the new version with private immutable access', async () => {
 const db = await database('202610310101');
 try {
  const owner = await identity(db, 'international-owner@example.test');
  await asUser(db, owner);
  await db.exec("select public.accept_academy_terms('2026-10-19','es');reset role");
  const original = (await db.query('select * from public.account_terms_acceptances')).rows;
  await db.exec(readFileSync('supabase/migrations/202610310102_international_terms.sql', 'utf8'));
  assert.deepEqual((await db.query('select * from public.account_terms_acceptances')).rows, original);
  await asUser(db, owner);
  await db.exec("select public.accept_academy_terms('2026-10-31','pt');select public.accept_academy_terms('2026-10-31','en')");
  assert.equal((await db.query<{locale: string}>("select locale from public.account_terms_acceptances where version='2026-10-31'")).rows[0].locale, 'pt');
  await assert.rejects(db.exec("select public.accept_academy_terms('2027-01-01','es')"), /invalid_terms/);
  await assert.rejects(db.exec("update public.account_terms_acceptances set locale='en'"), /permission denied/);
  await db.exec('reset role');
  const other = await identity(db, 'international-other@example.test');
  await asUser(db, other);
  assert.equal((await db.query('select * from public.account_terms_acceptances')).rows.length, 0);
  await db.exec('reset role');
  const id = randomUUID();
  await db.query("insert into auth.users(id,email,email_confirmed_at,raw_user_meta_data) values($1,'international-signup@example.test',now(),$2)", [id, {terms_version: '2026-10-31', terms_accepted: true, locale: 'en'}]);
  assert.equal((await db.query<{version: string}>('select version from public.account_terms_acceptances where user_id=$1', [id])).rows[0].version, '2026-10-31');
  const unverified = await identity(db, 'international-unverified@example.test', false);
  await asUser(db, unverified);
  await assert.rejects(db.exec("select public.accept_academy_terms('2026-10-31','en')"), /access_denied/);
 } finally { await db.close(); }
});

test('Academies can save every advertised country and timezone through the authenticated creation entry point', async () => {
 const db = await database();
 try {
  for (const country of academyCountries) {
   await db.exec('reset role');
   const owner = await identity(db, `international-${country}@example.test`);
   await asUser(db, owner);
   const result = await db.query<{id: string}>("select public.create_organization($1,$2,$3,'en',array['BJJ']) id", [`Synthetic ${country}`, country, countryTimezones[country][0]]);
   const rows = (await db.query('select country,timezone from public.organizations where id=$1', [result.rows[0].id])).rows;
   assert.deepEqual(rows, [{country, timezone: countryTimezones[country][0]}]);
  }
  await db.exec('reset role');
  for (const zone of Object.values(countryTimezones).flat()) {
   assert.equal((await db.query<{n: number}>('select count(*)::integer n from pg_timezone_names where name=$1', [zone])).rows[0].n, 1);
  }
 } finally { await db.close(); }
});
