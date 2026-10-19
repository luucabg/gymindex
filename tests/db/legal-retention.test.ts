import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {database,identity,asUser,createOrg} from './harness.ts';

test('Migration keeps every existing trial deadline and only new enrolled teams receive 30 days',async()=>{
 const db=await database('202610190072');try{
  const owner=await identity(db,'legacy-policy@example.test');await asUser(db,owner);
  const excluded=await createOrg(db,'Excluded team');await db.exec('reset role;select public.configure_trial_policy(true)');
  const legacyOwner=await identity(db,'old-trial@example.test');await asUser(db,legacyOwner);const legacy=await createOrg(db,'14 day team');await db.exec('reset role');
  const before=(await db.query('select * from public.trial_retention order by organization_id')).rows;
  await db.exec(readFileSync('supabase/migrations/202610190073_legal_acceptance_retention.sql','utf8'));
  assert.deepEqual((await db.query('select * from public.trial_retention order by organization_id')).rows,before);
  assert.equal((await db.query('select * from public.account_terms_acceptances')).rows.length,0);
  const freshOwner=await identity(db,'new-trial@example.test');await asUser(db,freshOwner);const fresh=await createOrg(db,'30 day team');await db.exec('reset role');
  const days=async(id:string)=>(await db.query<{days:number}>("select extract(epoch from(delete_after-trial_ends_at))/86400 days from public.trial_retention where organization_id=$1",[id])).rows;
  assert.deepEqual(await days(excluded),[]);assert.equal(Number((await days(legacy))[0].days),14);assert.equal(Number((await days(fresh))[0].days),30);
 }finally{await db.close();}
});

test('Acceptance evidence records database time, is private and immutable, and ignores later metadata changes',async()=>{
 const db=await database();try{
  const id=randomUUID(),session=randomUUID();
  await db.query("insert into auth.users(id,email,email_confirmed_at,raw_user_meta_data) values($1,'terms@example.test',now(),$2)",[id,{locale:'pt',terms_version:'2026-10-19',terms_accepted:true}]);
  await db.query('insert into auth.sessions(id,user_id) values($1,$2)',[session,id]);
  const original=(await db.query<{locale:string;scope:string}>('select * from public.account_terms_acceptances')).rows;
  assert.equal(original.length,1);assert.equal(original[0].locale,'pt');assert.equal(original[0].scope,'account');
  await db.query("update auth.users set raw_user_meta_data='{}' where id=$1",[id]);
  await asUser(db,{id,session});
  assert.deepEqual((await db.query('select * from public.account_terms_acceptances')).rows,original);
  for(const sql of ["update public.account_terms_acceptances set locale='en'","delete from public.account_terms_acceptances","insert into public.account_terms_acceptances(user_id,version,scope,locale) values(auth.uid(),'2026-10-19','academy','es')"]){await assert.rejects(db.exec(sql),/permission denied/);}
  await assert.rejects(db.exec("select public.accept_academy_terms('old','es')"),/invalid_terms/);
  await db.exec("select public.accept_academy_terms('2026-10-19','pt');select public.accept_academy_terms('2026-10-19','en')");
  const own=(await db.query<{locale:string}>('select * from public.account_terms_acceptances')).rows;assert.equal(own.length,2);assert.ok(own.every(r=>r.locale==='pt'));
  await db.exec('reset role');const other=await identity(db,'other-terms@example.test');await asUser(db,other);
  assert.equal((await db.query('select * from public.account_terms_acceptances')).rows.length,0);
  await db.exec('reset role');const unverified=await identity(db,'unverified-terms@example.test',false);await asUser(db,unverified);
  await assert.rejects(db.exec("select public.accept_academy_terms('2026-10-19','es')"),/access_denied/);
 }finally{await db.close();}
});
