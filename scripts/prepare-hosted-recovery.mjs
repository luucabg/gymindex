// Exports only newly created synthetic tenants from the approved hosted staging.
// A different, empty hosted target is required before any restoration is allowed.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdirSync,existsSync,unlinkSync,readdirSync} from 'node:fs';
import {resolve,join,sep} from 'node:path';
import {pathToFileURL} from 'node:url';
import {parseEnv} from 'node:util';
import {spawnSync} from 'node:child_process';
import {randomUUID,randomBytes,createHash,createHmac} from 'node:crypto';
import {createClient} from '@supabase/supabase-js';
import sharp from 'sharp';
import {objectStore,storageConfig} from '../src/lib/storage/store.ts';
import {sealRecoverySnapshot,openRecoverySnapshot} from './restore-rehearsal-full.mjs';

export const hostedRecoverySource='qvwxeownfajlfqtkrdtr';
const protectedRefs=new Set([hostedRecoverySource,'wittvlzhyhxenabconnd']);
export function assertHostedRecoveryTarget(target,project){
 assert.equal(target.syntheticOnly,true);assert.equal(target.quarantine,true);
 assert.match(target.ref,/^[a-z]{20}$/);assert.ok(!protectedRefs.has(target.ref),'Existing application projects are forbidden');
 assert.match(target.name,/^gymindex-recovery(?:-[a-f0-9]{8})?$/);
 const url=new URL(target.origin);assert.equal(url.origin,target.origin);assert.equal(url.protocol,'https:');
 assert.match(url.hostname,/^gymindex-recovery(?:-[a-f0-9]{8})?[.]vercel[.]app$/);
 assert.equal(project.id,target.ref);assert.equal(project.name,target.name);assert.equal(project.status,'ACTIVE_HEALTHY');
 assert.equal(project.region,'eu-central-1');
}
export function validateHostedRecoveryRows(snapshot){
 assert.equal(snapshot.kind,'hosted-synthetic-recovery');assert.equal(snapshot.sourceRef,hostedRecoverySource);
 assert.equal(snapshot.syntheticOnly,true);assert.equal(snapshot.accounts.length,2);
 const users=new Set(snapshot.accounts.map(a=>a.user)),orgs=new Set(snapshot.accounts.map(a=>a.org));
 assert.equal(users.size,2);assert.equal(orgs.size,2);
 for(const a of snapshot.accounts){assert.match(a.email,/^recovery-[a-f0-9-]{36}@example[.]test$/);for(const id of [a.user,a.org,a.location,a.student])assert.match(id,/^[a-f0-9-]{36}$/);}
 for(const t of snapshot.tables){
  assert.match(t.name,/^(?:public|private|auth|supabase_migrations)[.][a-z_]+$/);
  for(const row of t.rows){
   if(t.name==='auth.users'){assert.ok(users.has(row.id));assert.equal(row.email,snapshot.accounts.find(a=>a.user===row.id).email);}
   else if(t.name==='auth.identities'||t.name==='auth.mfa_factors'||t.name==='public.platform_roles')assert.ok(users.has(row.user_id));
   else if(t.name==='public.organizations')assert.ok(orgs.has(row.id));
   else if(t.name.startsWith('supabase_migrations.'))assert.equal(t.name,'supabase_migrations.schema_migrations');
   else assert.ok(orgs.has(row.organization_id),'Row does not belong to a synthetic tenant: '+t.name);
  }
 }
 for(const f of snapshot.files){assert.ok(orgs.has(f.org));assert.equal(f.key,`private/${f.org}/${f.id}`);if(f.expired)assert.equal(f.bytes,null,'Expired bytes must not be exported');else assert.ok(typeof f.bytes==='string'&&f.bytes.length>0);}
}
// Recheck retention at restoration time. A file can expire after the backup.
export function hostedRecoveryFiles(snapshot,restoredAt=Date.now()){
 validateHostedRecoveryRows(snapshot);assert.ok(Number.isFinite(restoredAt));
 const objects=snapshot.tables.find(t=>t.name==='public.stored_objects')?.rows||[];
 return snapshot.files.filter(file=>{
  const row=objects.find(row=>row.id===file.id);assert.ok(row,'Missing stored object');
  assert.equal(row.organization_id,file.org);assert.equal(row.final_key,file.key);
  const expiry=row.expires_at==null||row.expires_at==='infinity'?Infinity:Date.parse(row.expires_at);
  assert.ok(!Number.isNaN(expiry),'Invalid file expiry');
  if(file.expired||row.status!=='ready'||expiry<=restoredAt)return false;
  const bytes=Buffer.from(file.bytes,'base64');assert.equal(bytes.length,row.bytes);
  assert.equal(createHash('sha256').update(bytes).digest('hex'),file.hash,'File hash mismatch');
  return true;
 });
}
export function recoveryTotp(secret,time=Date.now()){
 assert.match(secret,/^[A-Z2-7]{16,}={0,6}$/i);assert.ok(Number.isFinite(time)&&time>=0);
 const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZ234567',bits=Array.from(secret.toUpperCase().replace(/=+$/,'')).map(c=>alphabet.indexOf(c).toString(2).padStart(5,'0')).join('');
 const key=Buffer.from(bits.match(/.{8}/g).map(b=>parseInt(b,2))),counter=Buffer.alloc(8);counter.writeBigUInt64BE(BigInt(Math.floor(time/30000)));
 const h=createHmac('sha1',key).update(counter).digest(),o=h[h.length-1]&15;return String((h.readUInt32BE(o)&0x7fffffff)%1000000).padStart(6,'0');
}

// The schema is from the encrypted hosted export. Keep restored queues inert
// in the same transaction as the data, before exposing Auth or the application.
export function hostedRecoverySchemaSql(schema){
 assert.equal(typeof schema,'string');assert.ok(schema.length);
 // pg_dump restores source grants, but cannot remove extra grants inherited
 // when objects are created under the new managed project's default ACLs.
 // Reset those defaults first; the dump restores its own defaults afterwards.
 return `do $recovery_defaults$declare namespace text;object_kind text;begin
 for namespace in select nspname from pg_namespace where nspname in('public','private') loop
 foreach object_kind in array array['TABLES','SEQUENCES','FUNCTIONS'] loop
 execute format('alter default privileges in schema %I revoke all on %s from anon,authenticated,service_role',namespace,object_kind);
 end loop;end loop;end$recovery_defaults$;\n`+schema;
}
export function hostedRecoverySql(snapshot){
 validateHostedRecoveryRows(snapshot);
 assert.equal(createHash('sha256').update(snapshot.schema).digest('hex'),snapshot.schemaHash);
 assert.equal(snapshot.tables.find(t=>t.name==='auth.users')?.rows.length,2);
 const q=value=>"'"+String(value).replaceAll("'","''")+"'";
 const identifier=value=>{assert.match(value,/^[a-z_][a-z_0-9]*$/);return '"'+value+'"';};
 const insert=(name,rows)=>{
  const [schema,table]=name.split('.'),type=[schema,table].map(identifier).join('.');
  const columns=snapshot.columns.find(c=>c.schema===schema&&c.name===table)?.columns;
  assert.ok(Array.isArray(columns)&&columns.length,'Non-generated columns required: '+name);
  const fields=columns.map(identifier).join(',');
  return `insert into ${type}(${fields}) overriding system value select ${fields} from jsonb_populate_recordset(null::${type},${q(JSON.stringify(rows))}::jsonb);`;
 };
 const lines=[`begin; do $$begin
 if exists(select 1 from auth.users) or exists(select 1 from pg_tables where schemaname in('public','private')) then raise exception 'empty_recovery_target_required';end if;
 end$$;`,hostedRecoverySchemaSql(snapshot.schema),'set local session_replication_role=replica;'];
 for(const table of snapshot.tables)if(table.rows.length)lines.push(insert(table.name,table.rows));
 assert.equal(snapshot.heldEvent.account_id,'recovery-synthetic');assert.equal(snapshot.heldEvent.event_id,snapshot.run);
 assert.equal(snapshot.heldEvent.provider,'square');assert.equal(snapshot.heldEvent.environment,'sandbox');
 lines.push(insert('public.provider_events',[snapshot.heldEvent]));
 lines.push(`insert into private.trial_policy(id,enabled) values(true,false);
 insert into private.saas_provider_policy(id,environment,checkout_enabled) values(true,'sandbox',false);
 insert into private.square_provider_policy(id,environment,live_authorized) values(true,'sandbox',false);
 update public.email_outbox set available_at='infinity',locked_at='infinity' where status in('pending','processing','failed');
 update public.provider_events set available_at='infinity',locked_at='infinity' where status in('pending','processing','failed');
 update public.stored_objects set cleanup_locked_until='infinity';
 update public.stored_objects set status='deleted' where expires_at<=now();
 update public.recognition_settings set enabled=false;
 update public.recognition_locations set enabled=false,analysis_remaining=0;
 do $$declare r record;maximum bigint;sequence_name text;begin
 for r in select table_schema,table_name,column_name from information_schema.columns where table_schema in('public','private') and is_identity='YES' loop
 sequence_name=pg_get_serial_sequence(format('%I.%I',r.table_schema,r.table_name),r.column_name);
 execute format('select max(%I) from %I.%I',r.column_name,r.table_schema,r.table_name) into maximum;
 perform setval(sequence_name::regclass,coalesce(maximum,1),maximum is not null);
 end loop;end$$;
 set local session_replication_role=origin;`);
 assert.match(snapshot.vaultName,/^recovery_[a-f0-9]{32}$/);assert.match(snapshot.vaultValue,/^[a-f0-9]{64}$/);
 lines.push(`select vault.create_secret(${q(snapshot.vaultValue)},${q(snapshot.vaultName)});commit;`);
 return lines.join('\n');
}

async function prepare(){
 assert.ok(process.argv.includes('--synthetic-only'));
 const option=name=>{const index=process.argv.indexOf(name);return index<0?undefined:process.argv[index+1];},base=resolve('.local/hosted-recovery'),root=resolve(option('--output')||base),reuse=option('--reuse');
 assert.ok(root===base||root.startsWith(base+sep));if(reuse)assert.ok(resolve(reuse).startsWith(base+sep));
 const manifest=join(root,'source.local.json');mkdirSync(root,{recursive:true});
 const e=parseEnv(readFileSync('.env.payment-staging.local','utf8'));assert.equal(e.APP_ENV,'staging');assert.equal(e.NEXT_PUBLIC_SUPABASE_URL,`https://${hostedRecoverySource}.supabase.co`);
 const workdir=resolve('.local/payment-staging');assert.equal(readFileSync(join(workdir,'supabase/.temp/project-ref'),'utf8').trim(),hostedRecoverySource);
 const dbPassword=JSON.parse(readFileSync('.local/payment-staging/database.local.json')).password;
 const env={...process.env,SUPABASE_DB_PASSWORD:dbPassword},cli=resolve('node_modules/supabase/dist/supabase.js');
 const run=(label,args)=>{const r=spawnSync(process.execPath,[cli,...args],{env,encoding:'utf8',timeout:180000,maxBuffer:16*1024*1024});
  if(r.status!==0){let msg=r.stderr||'';for(const value of [dbPassword,e.SUPABASE_SECRET_KEY])if(value)msg=msg.replaceAll(value,'[redacted]');writeFileSync(join(root,label+'-error.log'),msg,{mode:0o600});throw Error(label+'_failed');}return r.stdout;};
 const sql=text=>{const file=join(root,'query-'+randomUUID()+'.sql');writeFileSync(file,text,{mode:0o600});try{return JSON.parse(run('query',['db','query','--linked','--project-ref',hostedRecoverySource,'--workdir',workdir,'-o','json','--file',file])).rows;}finally{unlinkSync(file);}};
 const admin=createClient(e.NEXT_PUBLIC_SUPABASE_URL,e.SUPABASE_SECRET_KEY,{auth:{persistSession:false,autoRefreshToken:false}});
 const rpc=async(db,name,args)=>{const r=await db.rpc(name,args);assert.equal(r.error,null,name+' failed');return r.data;};
 const config=storageConfig({...parseEnv(readFileSync('.env.r2-staging.local','utf8')),OBJECT_STORAGE_PROVIDER:'r2'});assert.equal(config.bucket,'gymindex-staging-private');const store=objectStore(config);
 const q=v=>"'"+String(v).replaceAll("'","''")+"'",hash=b=>createHash('sha256').update(b).digest('hex');
 let s=existsSync(manifest)?JSON.parse(readFileSync(manifest)):null;
 if(reuse){const prior=JSON.parse(readFileSync(reuse));validateHostedRecoveryRows(prior);if(!s)s={kind:prior.kind,sourceRef:prior.sourceRef,syntheticOnly:true,at:prior.at,accounts:prior.accounts,files:prior.files,run:prior.run};assert.equal(s.run,prior.run);s.vaultName=prior.vaultName;s.vaultValue=prior.vaultValue;}
 const save=()=>writeFileSync(manifest,JSON.stringify(s,null,2),{mode:0o600});
 if(!s){s={kind:'hosted-synthetic-recovery',sourceRef:hostedRecoverySource,syntheticOnly:true,at:new Date().toISOString(),accounts:[],files:[],run:randomUUID()};save();}
 assert.equal(s.sourceRef,hostedRecoverySource);assert.ok(!s.prepared,'A prepared snapshot is immutable');
 for(let i=0;i<2;i++){
  let a=s.accounts[i];if(!a){a={email:'recovery-'+randomUUID()+'@example.test',password:randomBytes(24).toString('base64url'),location:randomUUID(),student:randomUUID(),due:randomUUID(),payment:randomUUID()};s.accounts.push(a);save();}
  assert.match(a.email,/^recovery-[a-f0-9-]{36}@example[.]test$/);for(const key of ['user','org','location','student','due','payment','entity','factor','session'])if(a[key])assert.match(a[key],/^[a-f0-9-]{36}$/);
  if(!a.user){const r=await admin.auth.admin.createUser({email:a.email,password:a.password,email_confirm:true});assert.equal(r.error,null);a.user=r.data.user.id;save();}
  const db=createClient(e.NEXT_PUBLIC_SUPABASE_URL,e.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,{auth:{persistSession:false,autoRefreshToken:false}});const login=await db.auth.signInWithPassword({email:a.email,password:a.password});assert.equal(login.error,null);a.sourceAccessToken=login.data.session.access_token;save();
  assert.equal(login.data.user.id,a.user);
  if(!a.org){a.org=await rpc(db,'create_organization',{p_name:i?'Academia Río. Recuperación alojada':'Academia Norte. Recuperación alojada',p_country:i?'IE':'ES',p_timezone:i?'Europe/Dublin':'Europe/Madrid',p_locale:'es',p_disciplines:['BJJ']});save();}
  assert.equal((await db.from('organizations').select('name').eq('id',a.org).single()).data?.name,i?'Academia Río. Recuperación alojada':'Academia Norte. Recuperación alojada');
  assert.equal((await db.from('organization_memberships').select('role').eq('organization_id',a.org).eq('user_id',a.user).single()).data?.role,'owner');
  const existingStudent=await db.from('students').select('name').eq('id',a.student).eq('organization_id',a.org).maybeSingle();assert.equal(existingStudent.error,null);if(existingStudent.data)assert.equal(existingStudent.data.name,'Alumno ficticio recuperable '+(i+1));
  await rpc(db,'save_location',{p_org:a.org,p_id:a.location,p_name:'Sede ficticia de recuperación',p_timezone:i?'Europe/Dublin':'Europe/Madrid'});
  await rpc(db,'save_onboarding',{p_org:a.org,p_step:5});
  await rpc(db,'save_student',{p_org:a.org,p_location:a.location,p_id:a.student,p_name:'Alumno ficticio recuperable '+(i+1),p_discipline:'BJJ',p_grade:'white',p_active:true});
  a.entity??=randomUUID();save();await rpc(db,'save_billing_entity',{p_org:a.org,p_location:a.location,p_id:a.entity,p_name:'Entidad ficticia de recuperación',p_country:i?'IE':'ES'});
  await rpc(db,'create_due',{p_org:a.org,p_location:a.location,p_id:a.due,p_student:a.student,p_concept:'Recibo ficticio de recuperación',p_amount:1200,p_due:'2026-10-24'});
  await rpc(db,'record_payment',{p_due:a.due,p_id:a.payment,p_amount:1200,p_method:'cash',p_paid_at:'2026-10-24T12:00:00Z',p_reference:'Dato sintético, no representa dinero recibido'});
  a.invitedEmail??='recovery-invite-'+randomUUID()+'@example.test';a.session??=randomUUID();save();
  assert.match(a.invitedEmail,/^recovery-invite-[a-f0-9-]{36}@example[.]test$/);
  if(!sql(`select exists(select 1 from public.organization_invitations where organization_id=${q(a.org)} and email=${q(a.invitedEmail)}) present`)[0].present)await rpc(db,'invite_member',{p_org:a.org,p_email:a.invitedEmail,p_role:'admin',p_locations:[]});
  sql(`update public.email_outbox set available_at='infinity',locked_at='infinity' where organization_id=${q(a.org)} and status in('pending','processing','failed')`);
  await rpc(db,'save_session',{p_org:a.org,p_location:a.location,p_id:a.session,p_title:'Clase ficticia recuperable',p_discipline:'BJJ',p_local_start:'2026-10-25T18:00',p_duration:60,p_status:'scheduled'});
  if(i===0&&!a.factor){const enrolled=await db.auth.mfa.enroll({factorType:'totp',friendlyName:'Recuperación ficticia',issuer:'gymindex'});assert.equal(enrolled.error,null);a.factor=enrolled.data.id;a.totp=enrolled.data.totp.secret;save();}
  if(i===0&&!a.mfaVerified){const result=await db.auth.mfa.challengeAndVerify({factorId:a.factor,code:recoveryTotp(a.totp)});assert.equal(result.error,null);a.mfaVerified=true;a.sourceAccessToken=result.data.access_token;save();}
 }
 const orgs=s.accounts.map(a=>q(a.org)).join(','),users=s.accounts.map(a=>q(a.user)).join(',');
 // A synthetic held event exercises restored queue safety without a provider call.
 sql(`insert into public.provider_events(provider,environment,account_id,event_id,event_type,object_id,available_at,locked_at) values('square','sandbox','recovery-synthetic',${q(s.run)},'test','synthetic','infinity','infinity') on conflict do nothing;`);
 const bytes=await sharp({create:{width:32,height:32,channels:3,background:'#3048d8'}}).webp().toBuffer();
 for(const expired of [false,true]){
  let f=s.files.find(f=>f.expired===expired);if(!f){const a=s.accounts[0],id=randomUUID();f={id,org:a.org,key:`private/${a.org}/${id}`,expired};s.files.push(f);save();await store.put(f.key,bytes);}
  if(expired)await store.remove(f.key);
  const a=s.accounts[0];sql(`insert into public.stored_objects(id,organization_id,location_id,uploaded_by,purpose,staging_key,final_key,status,expected_bytes,bytes,mime,width,height,expires_at,cleanup_locked_until) values('${f.id}','${a.org}','${a.location}','${a.user}','logo','staging/${a.org}/${f.id}','${f.key}','${expired?'deleted':'ready'}',${bytes.length},${bytes.length},'image/webp',32,32,now()+interval '${expired?'-1':'1'} day','infinity') on conflict(id) do nothing;`);
  f.hash=hash(bytes);f.bytes=expired?null:(await store.get(f.key)).toString('base64');save();
  if(!expired)sql(`update public.organizations set logo_id='${f.id}' where id='${a.org}'`);
 }
 const names=sql("select n.nspname schema,c.relname name from pg_class c join pg_namespace n on n.oid=c.relnamespace where c.relkind='r' and n.nspname in('public','private') and exists(select 1 from pg_attribute a where a.attrelid=c.oid and a.attname='organization_id' and not a.attisdropped) order by n.nspname,c.relname");
 const tables=[];
 const selects=names.map(({schema,name})=>{assert.match(name,/^[a-z_]+$/);const qualified=schema+'.'+name;return `select '${qualified}' name,coalesce(jsonb_agg(to_jsonb(t)),'[]') rows from ${qualified} t where organization_id in(${orgs})`;});
 for(const result of sql(selects.join(' union all ')))if(result.rows.length)tables.push(result);
 for(const [name,filter] of [['public.organizations',`id in(${orgs})`],['auth.users',`id in(${users})`],['auth.identities',`user_id in(${users})`],['auth.mfa_factors',`user_id in(${users})`],['supabase_migrations.schema_migrations','true']])tables.push({name,rows:sql(`select coalesce(jsonb_agg(to_jsonb(t)),'[]') rows from ${name} t where ${filter}`)[0].rows});
 s.tables=tables;
 s.columns=sql("select table_schema schema,table_name name,jsonb_agg(column_name order by ordinal_position) columns from information_schema.columns where table_schema in('public','private','auth','supabase_migrations') and is_generated='NEVER' group by table_schema,table_name");
 s.policyConfiguration=sql("select 'private.trial_policy' name,coalesce(jsonb_agg(to_jsonb(t)),'[]') rows from private.trial_policy t union all select 'private.saas_provider_policy',coalesce(jsonb_agg(to_jsonb(t)),'[]') from private.saas_provider_policy t union all select 'private.square_provider_policy',coalesce(jsonb_agg(to_jsonb(t)),'[]') from private.square_provider_policy t");
 const event=sql(`select to_jsonb(t) row from public.provider_events t where provider='square' and account_id='recovery-synthetic' and event_id=${q(s.run)}`)[0].row;
 s.heldEvent=event;
 s.vaultName='recovery_'+s.run.replaceAll('-','');s.vaultValue??=randomBytes(32).toString('hex');save();
 sql(`do $$begin if not exists(select 1 from vault.secrets where name=${q(s.vaultName)}) then perform vault.create_secret(${q(s.vaultValue)},${q(s.vaultName)});end if;end$$;`);
 assert.equal(sql(`select decrypted_secret value from vault.decrypted_secrets where name=${q(s.vaultName)}`)[0].value,s.vaultValue);
 const schema=join(root,'schema.local.sql');run('dump',['db','dump','--linked','--workdir',workdir,'--schema','public,private,supabase_migrations','--file',schema]);
 s.schema=readFileSync(schema,'utf8');s.schemaHash=hash(Buffer.from(s.schema));s.storage=config;
 const settingsResponse=await fetch(e.NEXT_PUBLIC_SUPABASE_URL+'/auth/v1/settings',{headers:{apikey:e.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY}});assert.equal(settingsResponse.status,200);
 const templateRoot='.local/facial-pilot-input/auth-stage/supabase/templates';
 s.authConfiguration={sourcePublicSettings:await settingsResponse.json(),minimumPasswordLength:10,mfaTotp:true,signup:false,templates:Object.fromEntries(readdirSync(templateRoot).filter(f=>f.endsWith('.html')).map(f=>[f,readFileSync(join(templateRoot,f),'utf8')])),mailDelivery:'disabled_until_reviewed'};
 s.cliVersion=run('version',['--version']).trim();s.preparedAt=new Date().toISOString();validateHostedRecoveryRows(s);
 const key=randomBytes(32),sealed=sealRecoverySnapshot(s,key);writeFileSync(join(root,'snapshot-key.local'),key,{mode:0o600});writeFileSync(join(root,'snapshot.enc'),sealed,{mode:0o600});
 assert.equal(openRecoverySnapshot(sealed,key).schemaHash,s.schemaHash);
 const backupKey=`private/${s.accounts[0].org}/${randomUUID()}`;await store.put(backupKey,sealed);s.archiveKey=backupKey;save();
 assert.equal(hash(await store.get(backupKey)),hash(sealed));s.prepared=true;save();
 const report={at:s.preparedAt,sourceRef:hostedRecoverySource,syntheticOnly:true,academies:2,authUsers:2,mfaFactors:tables.find(t=>t.name==='auth.mfa_factors').rows.length,tables:tables.length,objects:s.files.length,encryptedRemoteBackup:true,sourceSchemaDumped:true,targetRestored:false,externalPayments:0,biometricCalls:0};writeFileSync(join(root,'prepared.json'),JSON.stringify(report,null,2));console.log(report);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)prepare().catch(e=>{mkdirSync('.local/hosted-recovery',{recursive:true});writeFileSync('.local/hosted-recovery/preparation-error.local.json',JSON.stringify({code:e.code,message:e.message,stack:e.stack}),{mode:0o600});console.error(e.code||'preparation_failed');process.exitCode=1;});
