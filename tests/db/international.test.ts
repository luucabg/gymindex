import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {database, identity, asUser} from './harness.ts';
import {LEGAL_VERSION} from '../../src/content/legal/version.ts';
import {academyCountries, countryTimezones} from '../../src/lib/geography.ts';

test('new terms distinguish students from account holders without rewriting earlier decisions',async()=>{
 const db=await database();
 try {
  const signup=async(meta:Record<string,unknown>)=>{
   const id=randomUUID();
   await db.query('insert into auth.users(id,email,email_confirmed_at,raw_user_meta_data) values($1,$2,now(),$3)',[id,id+'@example.test',meta]);
   return id;
  };
  const version=LEGAL_VERSION,locale='pt';
  const terms={terms_version:version,locale,terms_accepted:true};
  const personal={...terms,terms_accepted:false,student_access:true,student_terms_accepted:true};
  const scope=async(id:string)=>(await db.query('select scope,version,locale from public.account_terms_acceptances where user_id=$1',[id])).rows;
  assert.deepEqual(await scope(await signup({...personal,terms_version:'2026-12-28'})),[{scope:'student',version:'2026-12-28',locale}]);
  const student=await signup(personal);
  assert.deepEqual(await scope(student),[{scope:'student',version,locale}]);
  await db.query("update auth.users set raw_user_meta_data='{}' where id=$1",[student]);
  assert.deepEqual(await scope(student),[{scope:'student',version,locale}]);
  assert.deepEqual(await scope(await signup(terms)),[{scope:'account',version,locale}]);
  for(const meta of [{...personal,student_terms_accepted:false},{...personal,terms_version:'2026-10-31'},{...personal,terms_accepted:true},{...terms,terms_accepted:false}]){
   assert.deepEqual(await scope(await signup(meta)),[]);
  }
  const actor=await identity(db,'legal-current@example.test');
  await asUser(db,actor);
  await db.exec("select public.accept_academy_terms('2026-10-31','en');select public.accept_academy_terms('2026-12-28','es');select public.accept_academy_terms('2026-12-28','pt')");
  for(const lang of ['es','pt'])await db.query("select public.accept_academy_terms($1,$2)",[version,lang]);
  assert.deepEqual((await db.query('select scope,version,locale from public.account_terms_acceptances order by version')).rows,[
   {scope:'academy',version:'2026-10-31',locale:'en'},{scope:'academy',version:'2026-12-28',locale:'es'},{scope:'academy',version,locale:'es'},
  ]);
 }finally{await db.close();}
});

test('country information alone never enables academy or pilot registration in Russia',async()=>{
 const db=await database();
 try{
  const actor=await identity(db,'legal-countries@example.test');
  await db.query('insert into public.platform_roles(user_id) values($1)',[actor.id]);
  await asUser(db,actor,'aal2');
  await assert.rejects(db.exec("select public.create_organization('Example RU','RU','Europe/Moscow','en',array['BJJ'])"),/country_unavailable/);
  await assert.rejects(db.exec("select public.create_pilot('Pilot RU','unavailable@example.test','RU','Europe/Moscow','en')"),/country_unavailable/);
  await db.exec("select public.create_pilot('Pilot GE','georgia@example.test','GE','Asia/Tbilisi','en');reset role");
  assert.deepEqual((await db.query('select country from public.organizations')).rows,[{country:'GE'}]);
 }finally{await db.close();}
});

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
