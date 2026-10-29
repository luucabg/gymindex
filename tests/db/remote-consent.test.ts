import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID,createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {database,identity,asUser,createOrg,location} from './harness.ts';
const terms='Synthetic optional biometric consent for permission tests. Remote signatures require independent identity and legal authority verification. Manual attendance remains available. Not a reviewed policy.';
const signature='data:image/png;base64,'+'A'.repeat(100);

test('larger signature evidence preserves the same approval and identity checks',async()=>{
 const db=await database();try{
  const f=await setup(db),id=await f.issue(),hash=await f.hash(id),large='data:image/png;base64,'+'A'.repeat(60000);
  await db.exec("reset role;set request.jwt.claims='{}';set role service_role");
  await db.query("select public.submit_remote_biometric_consent($1,'Synthetic Guardian','678Z','Legal guardian',$2,true,true)",[hash,large]);
  await asUser(db,f.user);assert.equal((await db.query('select id from public.biometric_consents where student_id=$1',[f.student])).rows.length,0);
  await f.approve(id);assert.equal((await db.query<{signature:string}>('select signature from public.biometric_consents where id=$1',[id])).rows[0].signature,large);
  await db.exec('reset role');await assert.rejects(db.query('update public.biometric_consents set signature=$1 where id=$2',['data:image/png;base64,'+'A'.repeat(262144),id]),/signature_check/);
 }finally{await db.close();}
});
async function setup(db:Awaited<ReturnType<typeof database>>,remote=true){
 await db.exec('reset role');const user=await identity(db,`${randomUUID()}@example.test`);await asUser(db,user);
 const org=await createOrg(db,'Synthetic remote consent academy'),loc=await location(db,org,'Synthetic location'),policy=randomUUID();
 await db.query("select public.publish_biometric_policy_v3($1,$2,'es','Synthetic Controller','Synthetic address 10','privacy@example.test',$3,12,true,'ES','','','until_withdrawn',$4)",[policy,loc,terms,remote]);
 const pupil=async(name:string,birth='2012-01-01')=>{const id=randomUUID();await db.query("select public.save_student($1,$2,$3,$4,'BJJ','White',true)",[org,loc,id,name]);await db.exec('reset role');await db.query('insert into public.student_profiles(student_id,organization_id,location_id,birth_date) values($1,$2,$3,$4)',[id,org,loc,birth]);await asUser(db,user);return id;};
 const student=await pupil('Synthetic Child');
 const issue=async(studentId=student,id=randomUUID(),email='guardian@example.test',role='guardian')=>{await db.query("select public.issue_biometric_consent_request($1,$2,$3,$4,$5,'es')",[id,studentId,policy,email,role]);return id;};
 const token=async(id:string)=>{await db.exec('reset role');const result=await db.query<{token:string}>("select payload->>'token' token from public.email_outbox where dedupe_key=$1",['biometric-request:'+id]);await asUser(db,user);return result.rows[0].token;};
 const hash=async(id:string)=>createHash('sha256').update(await token(id)).digest('hex');
 const submit=async(hash:string,signer='Synthetic Guardian',relationship='Legal guardian')=>{await db.exec("reset role;set request.jwt.claims='{}';set role service_role");await db.query('select public.submit_remote_biometric_consent($1,$2,\'678Z\',$3,$4,true,true)',[hash,signer,relationship,signature]);await asUser(db,user);};
 const approve=(id:string,method='video_call',id4='678Z')=>db.query("select public.review_remote_biometric_consent($1,true,'Synthetic Staff',$2,$3,'Identity and legal authority checked using synthetic documentation')",[id,id4,method]);
 return{user,org,loc,policy,student,pupil,issue,token,hash,submit,approve};
}

test('reviewed remote annex preserves witnessed consents, records exact future terms and cannot replace processing terms',async()=>{
 const db=await database();try{
  const f=await setup(db,false),signed=randomUUID(),annex=terms+' Email signing channel only; unchanged biometric purposes and retention.';
  await db.query("select public.sign_biometric_consent($1,$2,$3,'Synthetic Guardian','guardian','678Z','Synthetic Witness',$4,true,true)",[signed,f.student,f.policy,signature]);
  const before=(await db.query('select to_jsonb(c) value from public.biometric_consents c where id=$1',[signed])).rows;
  const policyBefore=(await db.query<{value:Record<string,unknown>}>('select to_jsonb(p) value from public.biometric_policies p where id=$1',[f.policy])).rows[0].value;
  const enable=(policy=f.policy,text=annex,reviewed=true)=>db.query('select public.enable_biometric_remote_signing($1,$2,$3)',[policy,text,reviewed]);
  await assert.rejects(enable(f.policy,annex,false),/policy_review_required/);await assert.rejects(enable(f.policy,'short'),/policy_review_required/);
  await db.exec('set role anon');await assert.rejects(enable(),/permission denied/);await asUser(db,f.user);
  await db.exec('reset role');const teacher=await identity(db,'annex-instructor@example.test');await db.query("insert into public.organization_memberships values($1,$2,'instructor','active')",[f.org,teacher.id]);await db.query('insert into public.staff_location_scopes values($1,$2,$3)',[f.org,teacher.id,f.loc]);await asUser(db,teacher);await assert.rejects(enable(),/access_denied/);await asUser(db,f.user);
  await assert.rejects(db.query('update public.biometric_policies set remote_signing_allowed=true where id=$1',[f.policy]),/permission denied/);
  await enable();await enable();await assert.rejects(enable(f.policy,annex+' changed'),/retry_conflict/);
  assert.deepEqual((await db.query('select to_jsonb(c) value from public.biometric_consents c where id=$1',[signed])).rows,before);
  const p=(await db.query<{value:Record<string,unknown>}>('select to_jsonb(p) value from public.biometric_policies p where id=$1',[f.policy])).rows[0].value;
  for(const key of Object.keys(policyBefore).filter(k=>!k.startsWith('remote_signing')))assert.deepEqual(p[key],policyBefore[key],key);
  assert.equal(p.remote_signing_addendum,annex);assert.equal(p.remote_signing_added_by,f.user.id);assert.ok(p.remote_signing_added_at);
  const exported=(await db.query<{data:Record<string,unknown>[]}>('select public.export_organization_page($1,\'biometric_policies\') data',[f.org])).rows[0].data;
  assert.equal(exported[0].remote_signing_addendum,annex);assert.equal(exported[0].remote_signing_added_by,f.user.id);
  const second=await f.pupil('Synthetic Future Signer'),request=await f.issue(second),hash=await f.hash(request);await f.submit(hash);await f.approve(request);
  const evidence=(await db.query<{snapshot:{policy:{remote_signing_addendum:string}}}>('select snapshot from public.biometric_consents where id=$1',[request])).rows[0];assert.equal(evidence.snapshot.policy.remote_signing_addendum,annex);
  await db.exec('reset role');assert.equal((await db.query<{valid:boolean}>('select private.has_current_biometric_consent($1) valid',[f.student])).rows[0].valid,true);
  assert.equal((await db.query('select * from public.recognition_locations where enabled')).rows.length,0);
  const other=await setup(db,false);await assert.rejects(enable(),/access_denied/);assert.notEqual(other.org,f.org);await asUser(db,f.user);
  await db.query("select public.publish_biometric_policy_v3($1,$2,'es','Synthetic Controller','Synthetic address 10','privacy@example.test',$3,12,true,'ES','','','until_withdrawn',true)",[randomUUID(),f.loc,terms+' New processing conditions.']);
  await assert.rejects(enable(),/policy_changed/);await db.exec('reset role');assert.equal((await db.query<{valid:boolean}>('select private.has_current_biometric_consent($1) valid',[f.student])).rows[0].valid,false);
 }finally{await db.close();}
});

test('remote annex migration leaves existing evidence and policies unchanged until reviewed',async()=>{
 const db=await database('202610290097');try{
  const f=await setup(db,false);await db.query("select public.sign_biometric_consent($1,$2,$3,'Synthetic Guardian','guardian','678Z','Synthetic Witness',$4,true,true)",[randomUUID(),f.student,f.policy,signature]);
  const before=(await db.query('select to_jsonb(c) value from public.biometric_consents c')).rows,policy=(await db.query('select to_jsonb(p) value from public.biometric_policies p')).rows;
  await db.exec('reset role');await db.exec(await readFile('supabase/migrations/202610290098_remote_signing_addendum.sql','utf8'));await asUser(db,f.user);
  assert.deepEqual((await db.query('select to_jsonb(c) value from public.biometric_consents c')).rows,before);
  assert.deepEqual((await db.query("select to_jsonb(p)-'remote_signing_addendum'-'remote_signing_added_at'-'remote_signing_added_by' value from public.biometric_policies p")).rows,policy);
 }finally{await db.close();}
});

test('remote requests preserve scope and retries; receiving email or signing never grants biometric permission',async()=>{
 const db=await database();try{
  const f=await setup(db),id=await f.issue(),hash=await f.hash(id);
  await f.issue(f.student,id);await assert.rejects(f.issue(f.student,id,'different@example.test'),/retry_conflict/);await assert.rejects(f.issue(),/request_pending/);
  await assert.rejects(db.query('select token_hash from public.biometric_consent_requests'),/permission denied/);
  await assert.rejects(db.query('select submission from public.biometric_consent_requests'),/permission denied/);
  await assert.rejects(db.query('select public.remote_biometric_consent($1)',[hash]),/permission denied/);
  await db.exec('set role anon');await assert.rejects(db.query('select public.submit_remote_biometric_consent($1,\'Synthetic Guardian\',\'678Z\',\'Guardian\',$2,true,true)',[hash,signature]),/permission denied/);
  await db.exec('set role service_role');await assert.rejects(db.query('select public.remote_biometric_consent($1)',['f'.repeat(64)]),/link_unavailable/);
  await assert.rejects(db.query('select public.submit_remote_biometric_consent($1,null,\'678Z\',\'Guardian\',$2,true,true)',[hash,signature]),/consent_required/);
  await assert.rejects(db.query('select public.submit_remote_biometric_consent($1,\'Synthetic Guardian\',\'678Z\',\'\',$2,true,true)',[hash,signature]),/guardian_required/);
  await assert.rejects(db.query('select public.submit_remote_biometric_consent($1,\'Synthetic Guardian\',\'678Z\',\'Guardian\',$2,false,true)',[hash,signature]),/consent_required/);
  await asUser(db,f.user);await f.submit(hash);await f.submit(hash);
  await assert.rejects(f.submit(hash,'A different person'),/retry_conflict/);await asUser(db,f.user);
  assert.equal((await db.query('select id from public.biometric_consents where student_id=$1',[f.student])).rows.length,0);
  await db.exec('reset role');assert.equal((await db.query<{valid:boolean}>('select private.has_current_biometric_consent($1) valid',[f.student])).rows[0].valid,false);
  assert.equal((await db.query<{n:number}>("select count(*)::integer n from public.email_outbox where dedupe_key=$1",['biometric-request:'+id])).rows[0].n,1);
  await asUser(db,f.user);await assert.rejects(f.approve(id,'','678Z'),/identity_check_required/);await assert.rejects(f.approve(id,'video_call','111A'),/identity_check_required/);
  await assert.rejects(db.query("select public.review_remote_biometric_consent($1,true,null,'678Z','video_call',null)",[id]),/identity_check_required/);
  await f.approve(id);await f.approve(id);
  const consent=(await db.query<{signed_at:string;snapshot:{signature_method:string;verified_at:string;declaration:string};record_hash:string}>('select signed_at,snapshot,record_hash from public.biometric_consents where id=$1',[id])).rows[0];
  const request=(await db.query<{signed_at:string}>('select signed_at from public.biometric_consent_requests where id=$1',[id])).rows[0];
  assert.equal(new Date(consent.signed_at).valueOf(),new Date(request.signed_at).valueOf());assert.equal(consent.snapshot.signature_method,'remote_reviewed');assert.ok(consent.snapshot.verified_at);assert.match(consent.snapshot.declaration,/Consiento expresamente/);assert.equal(consent.record_hash.length,64);
  await db.exec('reset role');assert.equal((await db.query<{valid:boolean}>('select private.has_current_biometric_consent($1) valid',[f.student])).rows[0].valid,true);
  await asUser(db,f.user);const foreign=await setup(db);assert.equal((await db.query('select id from public.biometric_consent_requests where id=$1',[id])).rows.length,0);await assert.rejects(f.approve(id),/access_denied/);await assert.rejects(db.query('select public.remote_biometric_review_document($1)',[id]),/access_denied/);
  assert.notEqual(foreign.org,f.org);
 }finally{await db.close();}
});

test('a guardian can sign separately for two children; withdrawal stops one permission and cleanup preserves accepted evidence',async()=>{
 const db=await database();try{
  const f=await setup(db),second=await f.pupil('Second Synthetic Child'),one=await f.issue(),two=await f.issue(second),hashOne=await f.hash(one),hashTwo=await f.hash(two);
  assert.notEqual(hashOne,hashTwo);await f.submit(hashOne);await f.approve(one);
  assert.equal((await db.query('select id from public.biometric_consents where student_id=$1',[second])).rows.length,0);
  await f.submit(hashTwo);await f.approve(two);
  await db.exec('set role service_role');await db.query('select public.withdraw_remote_biometric_consent($1)',[hashOne]);await db.exec('reset role');
  assert.equal((await db.query<{valid:boolean}>('select private.has_current_biometric_consent($1) valid',[f.student])).rows[0].valid,false);
  assert.equal((await db.query<{valid:boolean}>('select private.has_current_biometric_consent($1) valid',[second])).rows[0].valid,true);
  const before=(await db.query('select snapshot,record_hash from public.biometric_consents order by id')).rows;
  await db.query("update public.biometric_consent_requests set expires_at=now()-interval '1 second' where organization_id=$1",[f.org]);
  await db.exec('set role service_role');await assert.rejects(db.query('select public.remote_biometric_consent($1)',[hashTwo]),/link_unavailable/);await db.query('select public.purge_expired_biometric_consents()');await db.exec('reset role');
  assert.equal((await db.query('select id from public.biometric_consent_requests where organization_id=$1',[f.org])).rows.length,0);
  assert.deepEqual((await db.query('select snapshot,record_hash from public.biometric_consents order by id')).rows,before);
  assert.ok((await db.query<{payload:unknown}>('select payload from public.email_outbox where organization_id=$1',[f.org])).rows.every(row=>JSON.stringify(row.payload)==='{}'));
 }finally{await db.close();}
});

test('minor, missing birth date, changed policy, changed identity and revoked links cannot bypass remote review',async()=>{
 const db=await database();try{
  const f=await setup(db);await assert.rejects(f.issue(f.student,randomUUID(),'child@example.test','adult'),/guardian_required/);
  const unknown=await f.pupil('Age unknown');await db.exec('reset role');await db.query('update public.student_profiles set birth_date=null where student_id=$1',[unknown]);await asUser(db,f.user);await assert.rejects(f.issue(unknown),/birth_date_required/);
  const id=await f.issue(),hash=await f.hash(id);await f.submit(hash);
  await db.query("select public.review_remote_biometric_consent($1,false,'','','','')",[id]);await db.exec('set role service_role');await assert.rejects(db.query('select public.remote_biometric_consent($1)',[hash]),/link_unavailable/);await asUser(db,f.user);
  const next=await f.issue(),hashNext=await f.hash(next);await f.submit(hashNext);
  await db.query("select public.save_student($1,$2,$3,'Corrected Synthetic Child','BJJ','White',true)",[f.org,f.loc,f.student]);await assert.rejects(f.approve(next),/link_unavailable/);
  await db.query("select public.review_remote_biometric_consent($1,false,'','','','')",[next]);const changed=await f.issue();await f.submit(await f.hash(changed));
  await db.query("select public.publish_biometric_policy_v3($1,$2,'es','Synthetic Controller','Synthetic address 10','privacy@example.test',$3,12,true,'ES','','','until_withdrawn',true)",[randomUUID(),f.loc,terms+' Changed.']);await assert.rejects(f.approve(changed),/link_unavailable/);
 }finally{await db.close();}
});

test('the remote migration preserves existing signed rows and requires an explicit new policy for email signing',async()=>{
 const db=await database('202610200085');try{
  const user=await identity(db,'upgrade-remote@example.test');await asUser(db,user);const org=await createOrg(db,'Synthetic upgrade'),loc=await location(db,org,'Synthetic location'),student=randomUUID(),policy=randomUUID();
  await db.query("select public.save_student($1,$2,$3,'Synthetic Adult','Judo','White',true)",[org,loc,student]);
  await db.query("select public.publish_biometric_policy_v2($1,$2,'es','Synthetic Controller','Synthetic address 10','privacy@example.test',$3,12,true,'ES','','','until_withdrawn')",[policy,loc,terms]);
  await db.query("select public.sign_biometric_consent($1,$2,$3,'Synthetic Adult','adult','123A','Synthetic Witness',$4,true,true)",[randomUUID(),student,policy,signature]);
  const record=(await db.query('select to_jsonb(c) value from public.biometric_consents c')).rows,prior=(await db.query('select to_jsonb(p) value from public.biometric_policies p')).rows;
  await db.exec('reset role');await db.exec(await readFile('supabase/migrations/202610200086_remote_biometric_consent.sql','utf8'));await asUser(db,user);
  assert.deepEqual((await db.query('select to_jsonb(c) value from public.biometric_consents c')).rows,record);
  assert.deepEqual((await db.query("select to_jsonb(p)-'remote_signing_allowed' value from public.biometric_policies p")).rows,prior);
  await assert.rejects(db.query("select public.issue_biometric_consent_request($1,$2,$3,'adult@example.test','adult','es')",[randomUUID(),student,policy]),/policy_changed/);
 }finally{await db.close();}
});

for(const route of ['remote','staff'])test(`retrying ${route} withdrawal of an old signature cannot invalidate a newer verified permission`,async()=>{
 const db=await database();try{
  const f=await setup(db),id=await f.issue(),hash=await f.hash(id);await f.submit(hash);await f.approve(id);
  if(route==='remote'){await db.exec("reset role;set request.jwt.claims='{}';set role service_role");await db.query('select public.withdraw_remote_biometric_consent($1)',[hash]);await asUser(db,f.user);}else await db.query('select public.withdraw_biometric_consent($1)',[id]);
  await db.query("select public.sign_biometric_consent($1,$2,$3,'Synthetic Guardian','guardian','678Z','Synthetic Witness',$4,true,true)",[randomUUID(),f.student,f.policy,signature]);
  await db.exec('reset role');await db.query("insert into public.recognition_settings values($1,true,'rekognition',now())",[f.org]);await asUser(db,f.user);await db.query("select public.set_recognition_permission($1,'granted','newer verified permission')",[f.student]);
  if(route==='remote'){await db.exec("reset role;set request.jwt.claims='{}';set role service_role");await db.query('select public.withdraw_remote_biometric_consent($1)',[hash]);await asUser(db,f.user);}else await db.query('select public.withdraw_biometric_consent($1)',[id]);
  assert.equal((await db.query<{state:string}>('select state from public.recognition_permissions where student_id=$1',[f.student])).rows[0].state,'granted');
 }finally{await db.close();}
});
