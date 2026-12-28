import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {database,identity,asUser,createOrg,location} from './harness.ts';
import {academyCountries} from '../../src/lib/geography.ts';
import {defaultDocumentLanguage} from '../../src/modules/recognition/consent-jurisdiction.ts';
import {consentDeclaration} from '../../src/modules/recognition/consent-text.ts';
const terms='Synthetic conditions for database tests only. Optional attendance recognition, manual alternative, separate consent, deletion, rights and contact. Not an approved legal policy.';
const signature='data:image/png;base64,'+'A'.repeat(100);
async function setup(db:Awaited<ReturnType<typeof database>>){
 await db.exec('reset role');
 const user=await identity(db,`${randomUUID()}@example.test`);await asUser(db,user);
 const org=await createOrg(db,'Synthetic consent team'),loc=await location(db,org,'Synthetic location'),student=randomUUID();
 await db.query("select public.save_student($1,$2,$3,'Synthetic Student','Judo','White',true)",[org,loc,student]);
 return {user,org,loc,student};
}
async function publish(db:Awaited<ReturnType<typeof database>>,loc:string,id=randomUUID(),locale='es'){
 await db.query("select public.publish_biometric_policy($1,$2,$3,'Synthetic Controller','Synthetic Address 10','privacy@example.test',$4,12,true)",[id,loc,locale,terms]);return id;
}
async function sign(db:Awaited<ReturnType<typeof database>>,student:string,policy:string,id=randomUUID(),explicit=true){
 await db.query("select public.sign_biometric_consent($1,$2,$3,'Synthetic Student','adult','123A','Synthetic Witness',$4,$5,true)",[id,student,policy,signature,explicit]);return id;
}
async function continuing(db:Awaited<ReturnType<typeof database>>,loc:string,id=randomUUID(),mode='until_withdrawn'){
 await db.query("select public.publish_biometric_policy_v2($1,$2,'es','Synthetic Controller','Synthetic Address 10','privacy@example.test',$3,2,true,'ES','','',$4)",[id,loc,terms,mode]);return id;
}

test('venue policies keep regional evidence across upgrades without activating biometric processing',async()=>{
 const db=await database('202612280114');
 try {
  const f=await setup(db);
  const local=(country:string,language:string,authority='')=>db.query("select public.publish_biometric_policy_v3($1,$2,$3,'Synthetic Controller','Synthetic Address 10','privacy@example.test',$4,12,true,$5,'',$6,'until_withdrawn',false)",[randomUUID(),f.loc,language,terms,country,authority]);
  const id=await sign(db,f.student,await publish(db,f.loc));
  const evidence=async()=>(await db.query("select snapshot from public.biometric_consents where id=$1",[id])).rows;
  const before=await evidence();
  assert.equal(before.length,1);
  await db.exec('reset role');
  await db.exec(await readFile('supabase/migrations/202612280115_academy_markets.sql','utf8'));
  await asUser(db,f.user);
  assert.deepEqual(await evidence(),before);
  await assert.rejects(local('RU','en'),/country_required/);
  for(const country of ['DE','US'])await assert.rejects(local(country,'en'),/local_authority_required/);
  for(const country of academyCountries){
   await local(country,defaultDocumentLanguage[country],'Synthetic local office');
   const {rows}=await db.query("select country_code,supervisory_authority from public.biometric_policies where location_id=$1 and active",[f.loc]);
   assert.deepEqual(rows,[{country_code:country,supervisory_authority:['DE','US'].includes(country)?'Synthetic local office':null}]);
  }
  assert.deepEqual(await evidence(),before);
  assert.equal((await db.query<{n:number}>("select count(*)::int n from public.biometric_consents")).rows[0].n,1);
 }finally{await db.close();}
});

test('continuing-consent migration preserves old signed snapshots, hashes and fixed deadlines',async()=>{
 const db=await database('202610200084');try{
  const f=await setup(db),policy=await publish(db,f.loc),id=await sign(db,f.student,policy);
  const before=(await db.query('select snapshot,record_hash,expires_at::text from public.biometric_consents where id=$1',[id])).rows[0];
  await db.exec('reset role');await db.exec(await readFile('supabase/migrations/202610200085_continuing_biometric_consent.sql','utf8'));await asUser(db,f.user);
  assert.deepEqual((await db.query('select snapshot,record_hash,expires_at::text from public.biometric_consents where id=$1',[id])).rows[0],before);
  assert.equal((await db.query<{same:boolean}>('select valid_until=expires_at as same from public.biometric_consents where id=$1',[id])).rows[0].same,true);
  assert.equal((await db.query<{mode:string}>('select validity_mode as mode from public.biometric_policies where id=$1',[policy])).rows[0].mode,'fixed');
  await continuing(db,f.loc);await db.query('select public.withdraw_biometric_consent($1)',[id]);
  assert.deepEqual((await db.query('select snapshot,record_hash,expires_at::text from public.biometric_consents where id=$1',[id])).rows[0],before);
 }finally{await db.close();}
});

test('continuing consent has no monthly expiry, is scoped and starts evidence retention only after withdrawal',async()=>{
 const db=await database();try{
  const f=await setup(db),policy=await continuing(db,f.loc);await continuing(db,f.loc,policy);
  await assert.rejects(continuing(db,f.loc,policy,'fixed'),/retry_conflict/);await assert.rejects(continuing(db,f.loc,randomUUID(),'unknown'),/consent_validity_required/);
  const id=await sign(db,f.student,policy);await sign(db,f.student,policy,id);await assert.rejects(sign(db,f.student,policy),/already_signed/);
  const signed=(await db.query<{snapshot:Record<string,unknown>;record_hash:string;expires_at:null;valid_until:null}>('select snapshot,record_hash,expires_at,valid_until from public.biometric_consents where id=$1',[id])).rows[0];
  assert.equal(signed.expires_at,null);assert.equal(signed.valid_until,null);assert.equal(signed.snapshot.expires_at,null);assert.equal(signed.snapshot.valid_until,null);
  assert.equal((signed.snapshot.policy as {validity_mode:string}).validity_mode,'until_withdrawn');
  await db.exec('reset role');await db.query("insert into public.recognition_settings values($1,true,'rekognition',now())",[f.org]);await asUser(db,f.user);
  await db.query("select public.set_recognition_permission($1,'granted','signed ongoing record')",[f.student]);
  await assert.rejects(db.query('update public.biometric_consents set valid_until=now() where id=$1',[id]),/permission denied/);
  await setup(db);assert.equal((await db.query('select id from public.biometric_consents where id=$1',[id])).rows.length,0);
  await assert.rejects(db.query('select public.withdraw_biometric_consent($1)',[id]),/access_denied/);await assert.rejects(continuing(db,f.loc),/access_denied/);
  await db.exec('reset role');await db.query("update public.saas_accounts set status='cancelled',trial_ends_at=now()-interval '1 day' where organization_id=$1",[f.org]);await asUser(db,f.user);
  await db.query('select public.withdraw_biometric_consent($1)',[id]);
  const ended=(await db.query<{snapshot:unknown;record_hash:string;valid_until:string;expires_at:string}>('select snapshot,record_hash,valid_until,expires_at from public.biometric_consents where id=$1',[id])).rows[0];
  assert.deepEqual(ended.snapshot,signed.snapshot);assert.equal(ended.record_hash,signed.record_hash);assert.ok(ended.valid_until);assert.ok(ended.expires_at);
  assert.equal((await db.query<{same:boolean}>("select expires_at=valid_until+interval '2 months' as same from public.biometric_consents where id=$1",[id])).rows[0].same,true);
  await db.query('select public.withdraw_biometric_consent($1)',[id]);assert.deepEqual((await db.query('select snapshot,record_hash,valid_until,expires_at from public.biometric_consents where id=$1',[id])).rows[0],ended);
  await db.exec('reset role');assert.equal((await db.query<{valid:boolean}>('select private.has_current_biometric_consent($1) as valid',[f.student])).rows[0].valid,false);
  assert.equal((await db.query<{state:string}>('select state from public.recognition_permissions where student_id=$1',[f.student])).rows[0].state,'revoked');
  await db.exec('set role service_role');assert.equal((await db.query<{n:number}>('select public.purge_expired_biometric_consents() n')).rows[0].n,0);
  await db.exec('reset role');await db.query("update public.biometric_consents set expires_at=now()-interval '1 second' where id=$1",[id]);await db.exec('set role service_role');
  assert.equal((await db.query<{n:number}>('select public.purge_expired_biometric_consents() n')).rows[0].n,1);
  await asUser(db,f.user);assert.equal((await db.query('select id from public.biometric_consents where id=$1',[id])).rows.length,0);
 }finally{await db.close();}
});

test('changed conditions and pupil departure end continuing consent without restoring it on reactivation',async()=>{
 const db=await database();try{
  const f=await setup(db),policy=await continuing(db,f.loc),id=await sign(db,f.student,policy);
  const before=(await db.query('select snapshot,record_hash from public.biometric_consents where id=$1',[id])).rows[0];
  const next=await continuing(db,f.loc);
  assert.deepEqual((await db.query('select snapshot,record_hash from public.biometric_consents where id=$1',[id])).rows[0],before);
  assert.equal((await db.query<{ended:boolean}>('select valid_until<=now() and expires_at>now() as ended from public.biometric_consents where id=$1',[id])).rows[0].ended,true);
  await assert.rejects(sign(db,f.student,policy),/policy_changed/);const newId=await sign(db,f.student,next);
  const snapshot=(await db.query('select snapshot,record_hash from public.biometric_consents where id=$1',[newId])).rows[0];
  for(const active of [false,true])await db.query("select public.save_student($1,$2,$3,'Synthetic Student','Judo','White',$4)",[f.org,f.loc,f.student,active]);
  assert.deepEqual((await db.query('select snapshot,record_hash from public.biometric_consents where id=$1',[newId])).rows[0],snapshot);
  assert.equal((await db.query<{ended:boolean}>('select valid_until<=now() and expires_at>now() as ended from public.biometric_consents where id=$1',[newId])).rows[0].ended,true);
  const exported=(await db.query<{data:Record<string,unknown>[]}>('select public.export_organization_page($1,$2) data',[f.org,'biometric_consents'])).rows[0].data;
  assert.ok(exported.every(row=>Object.hasOwn(row,'valid_until')));
  await db.exec('reset role');assert.equal((await db.query<{valid:boolean}>('select private.has_current_biometric_consent($1) valid',[f.student])).rows[0].valid,false);
  await asUser(db,f.user);await sign(db,f.student,next);
 }finally{await db.close();}
});
test('local policy binds country independently of language, validates authority and freezes the German signature',async()=>{
 const db=await database();try{
  const f=await setup(db);
  const local=(country:string|null,language:string,authority:string|null='',name:string|null='',id:string=randomUUID(),loc=f.loc)=>db.query<{id:string}>("select public.publish_local_biometric_policy($1,$2,$3,'Synthetic controller','Synthetic address 10','privacy@example.test',$4,12,true,$5,$6,$7) id",[id,loc,language,terms,country,name,authority]);
  await assert.rejects(local(null,'es'),/country_required/);
  await assert.rejects(local('XX','en'),/country_required/);
  await assert.rejects(local('DE','de'),/local_authority_required/);
  await assert.rejects(local('OTHER','en','Synthetic authority'),/country_required/);
  await assert.rejects(local('IE','fr'),/document_language_required/);
  const policy=(await local('DE','de','Synthetic Land authority')).rows[0].id;
  await local('DE','de','Synthetic Land authority','',policy);
  await assert.rejects(local('DE','de','Changed authority','',policy),/retry_conflict/);
  const id=await sign(db,f.student,policy),saved=(await db.query<{snapshot:{policy:{country_code:string;supervisory_authority:string;locale:string};declaration:string};record_hash:string}>('select snapshot,record_hash from public.biometric_consents where id=$1',[id])).rows[0];
  assert.equal(saved.snapshot.policy.country_code,'DE');assert.equal(saved.snapshot.policy.supervisory_authority,'Synthetic Land authority');assert.equal(saved.snapshot.policy.locale,'de');assert.equal(saved.snapshot.declaration,consentDeclaration('de'));
  await local('IE','es');assert.deepEqual((await db.query('select snapshot,record_hash from public.biometric_consents where id=$1',[id])).rows[0],saved);
  const custom=(await local('OTHER','pt','Synthetic authority','Brazil')).rows[0].id;
  assert.equal((await db.query<{country_name:string}>('select country_name from public.biometric_policies where id=$1',[custom])).rows[0].country_name,'Brazil');
  await setup(db);await assert.rejects(local('IE','en'),/access_denied/);
 }finally{await db.close();}
});
test('Consent is explicit, scoped, immutable, idempotent and does not enable recognition',async()=>{
 const db=await database();try{
  const f=await setup(db),policy=await publish(db,f.loc);
  await assert.rejects(sign(db,f.student,policy,randomUUID(),false),/consent_required/);
  const id=await sign(db,f.student,policy);await sign(db,f.student,policy,id);
  await assert.rejects(sign(db,f.student,policy),/already_signed/);
  const saved=(await db.query<{snapshot:Record<string,unknown>;record_hash:string}>("select snapshot,record_hash from public.biometric_consents where id=$1",[id])).rows[0];
  assert.equal(saved.snapshot.student_name,'Synthetic Student');assert.equal(saved.record_hash.length,64);
  assert.equal(saved.snapshot.student_id,f.student);assert.equal(saved.snapshot.organization_id,f.org);assert.equal(saved.snapshot.location_id,f.loc);assert.equal(saved.snapshot.policy_id,policy);assert.equal(saved.snapshot.evidence_format,2);assert.ok(saved.snapshot.expires_at);
  assert.equal((await db.query('select * from public.recognition_permissions')).rows.length,0);
  assert.equal((await db.query('select * from public.recognition_settings where enabled')).rows.length,0);
  await assert.rejects(db.query("update public.biometric_consents set signer_name='Tampered' where id=$1",[id]),/permission denied/);
  await assert.rejects(db.query("delete from public.biometric_policies where id=$1",[policy]),/permission denied/);
  const newer=await publish(db,f.loc);
  assert.deepEqual((await db.query('select snapshot,record_hash from public.biometric_consents where id=$1',[id])).rows[0],saved);
  await assert.rejects(sign(db,f.student,policy),/policy_changed/);
  await sign(db,f.student,newer);
  assert.equal((await db.query('select id from public.biometric_consents where revoked_at is null')).rows.length,1);
  const other=await setup(db);
  assert.equal((await db.query('select id from public.biometric_consents where id=$1',[id])).rows.length,0);
  await assert.rejects(sign(db,other.student,newer),/policy_changed/);
  await assert.rejects(db.query('select public.withdraw_biometric_consent($1)',[id]),/access_denied/);
 }finally{await db.close();}
});

test('new countries and declarations persist without rewriting old signed evidence or enabling biometrics',async()=>{
 const db=await database();try{
  const f=await setup(db),old=await publish(db,f.loc),oldId=await sign(db,f.student,old);
  const before=(await db.query('select snapshot,record_hash from public.biometric_consents where id=$1',[oldId])).rows[0];
  for(const [country,locale] of [['PT','pt'],['BR','pt-BR'],['GE','ka']] as const){
   const policy=randomUUID();const args=[policy,f.loc,locale,terms,country];
   await db.query("select public.publish_local_biometric_policy($1,$2,$3,'Synthetic Controller','Synthetic Address 10','privacy@example.test',$4,12,true,$5,'','')",args);
   await db.query("select public.publish_local_biometric_policy($1,$2,$3,'Synthetic Controller','Synthetic Address 10','privacy@example.test',$4,12,true,$5,'','')",args);
   const signed=await sign(db,f.student,policy);
   const record=(await db.query<{snapshot:{policy:{country_code:string;locale:string};declaration:string};record_hash:string}>('select snapshot,record_hash from public.biometric_consents where id=$1',[signed])).rows[0];
   assert.equal(record.snapshot.policy.country_code,country);assert.equal(record.snapshot.policy.locale,locale);assert.equal(record.snapshot.declaration,consentDeclaration(locale));assert.equal(record.record_hash.length,64);
   await assert.rejects(publish(db,f.loc,randomUUID(),locale==='pt'?'ka':locale),/biometric_policy_jurisdiction_check/);
  }
  assert.deepEqual((await db.query('select snapshot,record_hash from public.biometric_consents where id=$1',[oldId])).rows[0],before);
  assert.equal((await db.query('select * from public.recognition_settings where enabled')).rows.length,0);
 }finally{await db.close();}
});
test('correcting a pupil name withdraws active permission while preserving the exact signed evidence',async()=>{
 const db=await database();try{
  const f=await setup(db),policy=await publish(db,f.loc),id=await sign(db,f.student,policy);
  const before=(await db.query('select snapshot,record_hash from public.biometric_consents where id=$1',[id])).rows[0];
  await db.query("select public.save_student($1,$2,$3,'Synthetic corrected name','Judo','White',true)",[f.org,f.loc,f.student]);
  assert.deepEqual((await db.query('select snapshot,record_hash from public.biometric_consents where id=$1',[id])).rows[0],before);
  assert.equal((await db.query('select id from public.biometric_consents where id=$1 and revoked_at is null',[id])).rows.length,0);
 }finally{await db.close();}
});
test('Withdrawing is available in read-only subscriptions and expiry purges evidence',async()=>{
 const db=await database();try{
  const f=await setup(db),policy=await publish(db,f.loc),id=await sign(db,f.student,policy);
  await db.exec('reset role');
  await db.query("insert into public.recognition_settings values($1,true,'fixture',now())",[f.org]);await asUser(db,f.user);
  await db.query("select public.set_recognition_permission($1,'granted','fixture')",[f.student]);
  await db.exec('reset role');await db.query("update public.saas_accounts set status='cancelled',trial_ends_at=now()-interval '1 day' where organization_id=$1",[f.org]);await asUser(db,f.user);
  await db.query('select public.withdraw_biometric_consent($1)',[id]);await db.query('select public.withdraw_biometric_consent($1)',[id]);
  assert.equal((await db.query<{state:string}>('select state from public.recognition_permissions')).rows[0].state,'revoked');
  await assert.rejects(db.query('select public.purge_expired_biometric_consents()'),/permission denied/);
  await db.exec('reset role');await db.query("update public.biometric_consents set expires_at=now()-interval '1 second' where id=$1",[id]);
  await db.exec('set role service_role');assert.equal((await db.query<{n:number}>('select public.purge_expired_biometric_consents() n')).rows[0].n,1);
  await asUser(db,f.user);assert.equal((await db.query('select * from public.biometric_consents')).rows.length,0);
 }finally{await db.close();}
});
test('Real-provider permissions require signed current evidence, unlike test fixtures',async()=>{
 const db=await database();try{
  const f=await setup(db);await db.exec('reset role');await db.query("insert into public.recognition_settings values($1,true,'rekognition',now())",[f.org]);await asUser(db,f.user);
  await assert.rejects(db.query("select public.set_recognition_permission($1,'granted','arbitrary evidence')",[f.student]),/signed_consent_required/);
  const policy=await publish(db,f.loc);await sign(db,f.student,policy);
  await db.query("select public.set_recognition_permission($1,'granted','signed record')",[f.student]);
  await publish(db,f.loc);assert.equal((await db.query<{state:string}>('select state from public.recognition_permissions')).rows[0].state,'revoked');
  await assert.rejects(db.query("select public.set_recognition_permission($1,'granted','outdated record')",[f.student]),/signed_consent_required/);
 }finally{await db.close();}
});
test('The exact declaration shown in ES, EN and PT is frozen in the signed evidence',async()=>{
 const db=await database();try{
  const f=await setup(db);
  for(const locale of ['es','en','pt'] as const){
   const policy=await publish(db,f.loc,randomUUID(),locale),id=await sign(db,f.student,policy);
   assert.equal((await db.query<{text:string}>("select snapshot->>'declaration' text from public.biometric_consents where id=$1",[id])).rows[0].text,consentDeclaration(locale));
  }
 }finally{await db.close();}
});
test('Staff permissions isolate consent by location and keep documents away from instructors',async()=>{
 const db=await database();try{
  const f=await setup(db),policy=await publish(db,f.loc),id=await sign(db,f.student,policy),otherLoc=await location(db,f.org,'Another location');
  await db.exec('reset role');const manager=await identity(db,`${randomUUID()}@example.test`);
  await db.query("insert into public.organization_memberships values($1,$2,'manager','active')",[f.org,manager.id]);
  await db.query('insert into public.staff_location_scopes values($1,$2,$3)',[f.org,manager.id,otherLoc]);await asUser(db,manager);
  assert.equal((await db.query('select id from public.biometric_consents')).rows.length,0);
  await assert.rejects(db.query('select public.withdraw_biometric_consent($1)',[id]),/access_denied/);
  await assert.rejects(publish(db,otherLoc),/access_denied/);
  await db.exec('reset role');await db.query('insert into public.staff_location_scopes values($1,$2,$3)',[f.org,manager.id,f.loc]);await asUser(db,manager);
  assert.equal((await db.query('select id from public.biometric_consents')).rows.length,1);
  await db.exec('reset role');await db.query("update public.organization_memberships set role='instructor' where user_id=$1",[manager.id]);await asUser(db,manager);
  assert.equal((await db.query('select id from public.biometric_consents')).rows.length,0);
  assert.equal((await db.query('select id from public.biometric_policies')).rows.length,0);
  await assert.rejects(sign(db,f.student,policy),/access_denied/);
 }finally{await db.close();}
});
test('Expired consent is rejected at worker completion and human review before cleanup runs',async()=>{
 const db=await database();try{
  const f=await setup(db),session=randomUUID(),object=randomUUID();
  await db.query("select public.save_student_details($1,$2,$3,'Synthetic Student','Judo','White',true,'1990-01-01','')",[f.org,f.loc,f.student]);
  const policy=await continuing(db,f.loc,randomUUID(),'fixed'),id=await sign(db,f.student,policy);
  await db.query("select public.save_session($1,$2,$3,'Synthetic class','Judo','2026-10-17T18:00',60,'scheduled')",[f.org,f.loc,session]);
  await db.exec('reset role');await db.query("insert into public.recognition_settings values($1,true,'rekognition',now())",[f.org]);
  await db.query("insert into public.recognition_locations(location_id,organization_id,enabled,match_threshold,reviewed_at,analysis_remaining,analysis_expires_at) values($1,$2,true,99,now(),10,now()+interval '1 hour')",[f.loc,f.org]);
  const approval=randomUUID();
  await db.query("insert into private.facial_pilot_approvals(id,location_id,privacy_review_ref,technical_review_ref,capture_protocol_ref,expires_at) values($1,$2,'test-only-privacy','test-only-tech','test-only-capture',now()+interval '1 hour')",[approval,f.loc]);
  await db.query("insert into public.stored_objects(id,organization_id,location_id,session_id,uploaded_by,purpose,staging_key,final_key,status,expected_bytes,expires_at) values($1,$2,$3,$4,$5,'face_reference',$6,$7,'ready',100,now()+interval '1 day')",[object,f.org,f.loc,session,f.user.id,`staging/${f.org}/${object}`,`private/${f.org}/${object}`]);
  await db.query("insert into private.facial_capture_checks(object_id,approval_id,kind,content_sha256,consent_ids) values($1,$2,'class',$3,$4)",[object,approval,'a'.repeat(64),[id]]);
  await db.exec('update private.facial_pilot_control set enabled=true');
  await asUser(db,f.user);await db.query("select public.set_recognition_permission($1,'granted','signed record')",[f.student]);
  const job=(await db.query<{id:string}>('select public.queue_recognition($1) id',[object])).rows[0].id;
  await db.exec('reset role');await db.query('update public.recognition_jobs set group_consent_confirmed_at=now() where id=$1',[job]);
  await db.exec('reset role;set role service_role');assert.equal((await db.query("select * from public.claim_recognition('rekognition')")).rows.length,1);
  await db.exec('reset role');await db.query("update public.biometric_consents set expires_at=now()-interval '1 second' where id=$1",[id]);await db.exec('set role service_role');
  const candidates=JSON.stringify([{face_index:0,student_id:null,confidence:null}]);
  await assert.rejects(db.query('select public.finish_recognition($1,1,$2)',[job,candidates]),/recognition_disabled/);
  await db.exec('reset role');await db.query("update public.biometric_consents set expires_at=now()+interval '1 hour' where id=$1",[id]);await db.exec('set role service_role');await db.query('select public.finish_recognition($1,1,$2)',[job,candidates]);
  await db.exec('reset role');await db.query("update public.biometric_consents set expires_at=now()-interval '1 second' where id=$1",[id]);await asUser(db,f.user);
  await assert.rejects(db.query('select public.review_recognition_faces($1,$2)',[job,JSON.stringify([{face_index:0,student_id:f.student,decision:'assigned'}])]),/recognition_disabled/);
  assert.equal((await db.query('select * from public.attendance_records')).rows.length,0);
 }finally{await db.close();}
});
test('Class photos expire after 72 hours, early removal preserves attendance and other assets',async()=>{
 const db=await database();try{
  const f=await setup(db),session=randomUUID(),object=randomUUID();
  await db.query("select public.save_session($1,$2,$3,'Synthetic class','Judo','2026-10-17T18:00',60,'scheduled')",[f.org,f.loc,session]);
  await db.query('select public.record_attendance($1,$2,true)',[session,f.student]);
  await db.exec('reset role');
  await db.query("insert into public.stored_objects(id,organization_id,location_id,session_id,uploaded_by,purpose,staging_key,status,expected_bytes,expires_at) values($1,$2,$3,$4,$5,'class_photo',$6,'processing',100,now()+interval '1 hour')",[object,f.org,f.loc,session,f.user.id,`staging/${f.org}/${object}`]);
  await db.query("update public.stored_objects set status='ready',expires_at=now()+interval '7 days' where id=$1",[object]);
  const hours=(await db.query<{hours:number}>("select extract(epoch from(expires_at-now()))/3600 hours from public.stored_objects where id=$1",[object])).rows[0].hours;
  assert.ok(Number(hours)>71.99&&Number(hours)<=72);
  await asUser(db,f.user);await db.query('select public.remove_class_photo($1)',[object]);
  assert.equal((await db.query<{expired:boolean}>('select expires_at<=now() expired from public.stored_objects where id=$1',[object])).rows[0].expired,true);
  assert.equal((await db.query('select * from public.attendance_records')).rows.length,1);
 }finally{await db.close();}
});
