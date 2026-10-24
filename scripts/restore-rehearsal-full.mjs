// Disposable native Supabase stacks, real Auth, synthetic data and staging R2.
// Never reads a hosted database or restores over an existing project.
import assert from 'node:assert/strict';
import {spawn,execFileSync} from 'node:child_process';
import {randomUUID,randomBytes,createHash,createCipheriv,createDecipheriv} from 'node:crypto';
import {readFileSync,writeFileSync,mkdirSync,readdirSync,copyFileSync,existsSync,symlinkSync} from 'node:fs';
import {resolve,join,sep} from 'node:path';
import {pathToFileURL} from 'node:url';
import {parseEnv} from 'node:util';
import {gzipSync,gunzipSync} from 'node:zlib';
import {createClient} from '@supabase/supabase-js';
import {objectStore,storageConfig} from '../src/lib/storage/store.ts';

export function assertRecoveryTarget(project,origin){
 assert.match(project,/^gymindex-recovery-(source|target)-[a-f0-9]{12}$/);
 const url=new URL(origin);assert.equal(url.hostname,'127.0.0.1');assert.equal(url.protocol,'http:');
 assert.ok(['55321','56321'].includes(url.port));assert.equal(url.pathname,'/');
 assert.equal(url.username+url.password+url.search+url.hash,'');
}
export function sealRecoverySnapshot(snapshot,key){
 assert.equal(key.length,32);const iv=randomBytes(12),cipher=createCipheriv('aes-256-gcm',key,iv);
 cipher.setAAD(Buffer.from('gymindex-synthetic-recovery-v1'));
 const encrypted=Buffer.concat([cipher.update(gzipSync(JSON.stringify(snapshot))),cipher.final()]);
 return Buffer.concat([Buffer.from('GIR1'),iv,cipher.getAuthTag(),encrypted]);
}
export function openRecoverySnapshot(bytes,key){
 assert.equal(bytes.subarray(0,4).toString(),'GIR1');assert.ok(bytes.length>32&&bytes.length<32*1024*1024);
 const cipher=createDecipheriv('aes-256-gcm',key,bytes.subarray(4,16));cipher.setAAD(Buffer.from('gymindex-synthetic-recovery-v1'));cipher.setAuthTag(bytes.subarray(16,32));
 return JSON.parse(gunzipSync(Buffer.concat([cipher.update(bytes.subarray(32)),cipher.final()]),{maxOutputLength:64*1024*1024}).toString());
}
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');

async function rehearse(){
 assert.ok(process.argv.includes('--synthetic-only'),'Explicit --synthetic-only required');
 const root=resolve('.local/recovery'),runId=randomUUID().replaceAll('-','').slice(0,12),dir=join(root,runId);
 assert.ok(dir.startsWith(root+sep));mkdirSync(dir,{recursive:true});
 const cli=resolve('node_modules/supabase/dist/supabase.js'),stacks=[],createdKeys=[],password=randomBytes(24).toString('base64url'),archiveKey=randomBytes(32);
 const r2env=parseEnv(readFileSync('.env.r2-staging.local','utf8')),config=storageConfig({...r2env,OBJECT_STORAGE_PROVIDER:'r2'});
 assert.equal(config?.provider,'r2');assert.equal(config.bucket,'gymindex-staging-private');const store=objectStore(config);
 const run=(cmd,args,options={})=>execFileSync(cmd,args,{encoding:'utf8',timeout:240000,maxBuffer:32*1024*1024,stdio:['pipe','pipe','pipe'],...options});
 const supa=(stack,args)=>run(process.execPath,[cli,...args,'--workdir',stack.dir]);
 const sql=(stack,text)=>run('docker',['exec','-i',`supabase_db_${stack.project}`,'psql','-X','-v','ON_ERROR_STOP=1','-U','postgres','-d','postgres','-tA'],{input:text}).trim();
 const q=value=>"'"+value.replaceAll("'","''")+"'";
 const rpc=async(client,name,args)=>{const r=await client.rpc(name,args);assert.equal(r.error,null,`${name}: ${r.error?.code}`);return r.data;};
 const account=async(stack,email)=>{const made=await stack.admin.auth.admin.createUser({email,password,email_confirm:true});assert.equal(made.error,null,'Synthetic Auth creation');const client=createClient(stack.origin,stack.env.ANON_KEY,{auth:{persistSession:false,autoRefreshToken:false}});const login=await client.auth.signInWithPassword({email,password});assert.equal(login.error,null,'Synthetic password sign-in');return{id:made.data.user.id,email,client};};
 let app;
 try{
  for(const [kind,base] of [['source',55320],['target',56320]]){
   const project=`gymindex-recovery-${kind}-${runId}`,work=join(dir,kind),origin=`http://127.0.0.1:${base+1}`;assertRecoveryTarget(project,origin);
   mkdirSync(join(work,'supabase','migrations'),{recursive:true});
   writeFileSync(join(work,'supabase','config.toml'),`project_id = "${project}"\n[api]\nenabled = true\nport = ${base+1}\nschemas = ["public", "graphql_public"]\nextra_search_path = ["public", "extensions"]\nauto_expose_new_tables = false\n[db]\nport = ${base+2}\nshadow_port = ${base}\nmajor_version = 17\n[db.seed]\nenabled = false\n[auth]\nsite_url = "http://127.0.0.1:3034"\nadditional_redirect_urls = ["http://127.0.0.1:3034/**"]\n[auth.email]\nenable_confirmations = false\n[studio]\nenabled = false\n[realtime]\nenabled = false\n[storage]\nenabled = false\n[inbucket]\nenabled = true\nport = ${base+4}\n[analytics]\nenabled = false\n[edge_runtime]\nenabled = false\n`);
   for(const file of readdirSync('supabase/migrations').filter(f=>f.endsWith('.sql')))copyFileSync(join('supabase/migrations',file),join(work,'supabase','migrations',file));
   const stack={project,dir:work,origin};
   assert.equal(run('docker',['ps','-a','--filter',`name=^/supabase_db_${project}$`,'--format','{{.Names}}']).trim(),'','Fresh local project required');
   stacks.push(stack);
   console.log(`Starting isolated ${kind} services`);
   try{supa(stack,['start','--exclude','realtime,storage-api,imgproxy,postgres-meta,studio,edge-runtime,logflare,vector,supavisor']);writeFileSync(join(dir,`${kind}-start.log`),'Native local stack started; credentials omitted.');}catch(error){writeFileSync(join(dir,`${kind}-start-error.log`),String(error.stderr||error.stdout||error.message),{mode:0o600});throw Error(`${kind}_stack_start_failed`);}
   stack.env=parseEnv(supa(stack,['status','--output','env']));assert.equal(stack.env.API_URL,origin);
   stack.admin=createClient(origin,stack.env.SERVICE_ROLE_KEY,{auth:{persistSession:false,autoRefreshToken:false}});
   assert.equal(sql(stack,"select count(*) from auth.users"),'0','Only fresh synthetic Auth allowed');
  }
  const [source,target]=stacks;
  const owner=await account(source,`owner-${runId}@example.test`),outsider=await account(source,`other-${runId}@example.test`);
  const org=await rpc(owner.client,'create_organization',{p_name:'Academia Norte. Recuperación',p_country:'ES',p_timezone:'Europe/Madrid',p_locale:'es',p_disciplines:['BJJ']});
  const foreign=await rpc(outsider.client,'create_organization',{p_name:'Academia Río. Aislamiento',p_country:'IE',p_timezone:'Europe/Dublin',p_locale:'en',p_disciplines:['BJJ']});
  const loc=randomUUID();await rpc(owner.client,'save_location',{p_org:org,p_id:loc,p_name:'Sede de prueba',p_timezone:'Europe/Madrid'});
  await rpc(owner.client,'save_student',{p_org:org,p_location:loc,p_id:randomUUID(),p_name:'Alumno sintético recuperado',p_discipline:'BJJ',p_grade:'white',p_active:true});
  await rpc(owner.client,'invite_member',{p_org:org,p_email:`invite-${runId}@example.test`,p_role:'admin',p_locations:[]});
  sql(source,`insert into public.provider_events(provider,environment,account_id,event_id,event_type,object_id) values('square','sandbox','recovery-synthetic','recovery-${runId}','test','synthetic');`);
  const sharp=(await import('sharp')).default,bytes=await sharp({create:{width:64,height:64,channels:3,background:'#3048d8'}}).webp().toBuffer(),files=[];
  for(const expired of [false,true]){
   const id=randomUUID(),key=`private/${org}/${id}`,staging=`staging/${org}/${id}`;await store.put(key,bytes);createdKeys.push(key);
   sql(source,`insert into public.stored_objects(id,organization_id,location_id,uploaded_by,purpose,staging_key,final_key,expected_bytes,bytes,mime,width,height,status,expires_at) values('${id}','${org}','${loc}','${owner.id}','logo','${staging}','${key}',${bytes.length},${bytes.length},'image/webp',64,64,'ready',now()+interval '${expired?'-1':'1'} day');`);
   files.push({id,key,expired,bytes:expired?null:(await store.get(key)).toString('base64'),hash:hash(bytes)});
   if(!expired)sql(source,`update public.organizations set logo_id='${id}' where id='${org}';`);
  }
  const fixtureSecret=randomBytes(32).toString('hex');sql(source,`select vault.create_secret(${q(fixtureSecret)},'recovery_synthetic_only');`);
  assert.equal(sql(source,'select count(*) from auth.users'),'2');
  // Restore managed Auth dependencies too. Network dispatches and schedules are
  // not copied; Vault values are re-encrypted from the authenticated archive.
  const dump=run('docker',['exec',`supabase_db_${source.project}`,'pg_dump','-U','supabase_admin','-Fc','--exclude-schema=net','--exclude-schema=cron','--exclude-table-data=vault.secrets','postgres'],{encoding:null});
  const revision=run('git',['rev-parse','HEAD']).trim(),snapshot={version:1,syntheticOnly:true,revision,dump:dump.toString('base64'),dumpHash:hash(dump),files:files.filter(f=>!f.expired),expiredIds:files.filter(f=>f.expired).map(f=>f.id),vault:[{name:'recovery_synthetic_only',value:fixtureSecret}],app:{R2_ENDPOINT:config.endpoint,R2_BUCKET_NAME:config.bucket,R2_ACCESS_KEY_ID:config.accessKeyId,R2_SECRET_ACCESS_KEY:config.secretAccessKey,CRON_SECRET:randomBytes(32).toString('hex')},auth:{JWT_SECRET:source.env.JWT_SECRET,ANON_KEY:source.env.ANON_KEY,SERVICE_ROLE_KEY:source.env.SERVICE_ROLE_KEY},owner:{id:owner.id,email:owner.email,password},organization:org,foreign};
  const sealed=sealRecoverySnapshot(snapshot,archiveKey),backupObject=`private/${org}/${randomUUID()}`;await store.put(backupObject,sealed);createdKeys.push(backupObject);writeFileSync(join(dir,'recovery-key.local'),archiveKey,{mode:0o600});
  for(const file of files)await store.remove(file.key);
  const recovered=openRecoverySnapshot(await store.get(backupObject),readFileSync(join(dir,'recovery-key.local')));assert.equal(recovered.syntheticOnly,true);assert.equal(recovered.revision,revision);assert.equal(hash(Buffer.from(recovered.dump,'base64')),recovered.dumpHash);
  console.log('Encrypted remote snapshot recovered; restoring into fresh local target');
  const paused=['auth','rest'].map(service=>`supabase_${service}_${target.project}`);
  run('docker',['stop',...paused]);
  try{run('docker',['exec','-i',`supabase_db_${target.project}`,'pg_restore','-U','supabase_admin','--clean','--if-exists','--exit-on-error','--single-transaction','--dbname','postgres'],{input:Buffer.from(recovered.dump,'base64')});}catch(error){writeFileSync(join(dir,'restore-error.log'),String(error.stderr||error.message));throw Error('target_restore_failed');}
  // Quarantine before exposing Auth or REST. No workers or provider APIs run.
  sql(target,`update public.email_outbox set available_at='infinity',locked_at='infinity' where status in('pending','processing','failed');update public.provider_events set available_at='infinity',locked_at='infinity' where status in('pending','processing','failed');update public.stored_objects set cleanup_locked_until='infinity' where status<>'deleted';update public.recognition_settings set enabled=false;update public.recognition_locations set enabled=false,analysis_remaining=0;update public.stored_objects set status='deleted' where expires_at<=now();`);
  for(const secret of recovered.vault)sql(target,`select vault.create_secret(${q(secret.value)},${q(secret.name)});`);
  assert.equal(sql(target,"select decrypted_secret from vault.decrypted_secrets where name='recovery_synthetic_only'"),fixtureSecret);
  const recoveredStore=objectStore({provider:'r2',endpoint:recovered.app.R2_ENDPOINT,bucket:recovered.app.R2_BUCKET_NAME,accessKeyId:recovered.app.R2_ACCESS_KEY_ID,secretAccessKey:recovered.app.R2_SECRET_ACCESS_KEY});
  for(const file of recovered.files){const value=Buffer.from(file.bytes,'base64');assert.equal(hash(value),file.hash);await recoveredStore.put(file.key,value);assert.equal(hash(await recoveredStore.get(file.key)),file.hash);}
  for(const file of files.filter(f=>f.expired)){await assert.rejects(store.get(file.key));assert.equal(sql(target,`select status from public.stored_objects where id='${file.id}'`),'deleted');}
  run('docker',['start',...paused]);
  await new Promise(resolve=>setTimeout(resolve,1500));
  const ownerClient=createClient(target.origin,target.env.ANON_KEY,{auth:{persistSession:false,autoRefreshToken:false}}),otherClient=createClient(target.origin,target.env.ANON_KEY,{auth:{persistSession:false,autoRefreshToken:false}});
  const login=await ownerClient.auth.signInWithPassword({email:recovered.owner.email,password:recovered.owner.password});assert.equal(login.error,null,'Restored password sign-in');assert.equal(login.data.user.id,recovered.owner.id);
  const otherLogin=await otherClient.auth.signInWithPassword({email:outsider.email,password});assert.equal(otherLogin.error,null);
  const wrong=await createClient(target.origin,target.env.ANON_KEY).auth.signInWithPassword({email:owner.email,password:'incorrect-synthetic-password'});assert.ok(wrong.error);
  const own=await ownerClient.from('organizations').select('id');assert.equal(own.error,null);assert.deepEqual(own.data.map(r=>r.id),[org]);
  const hidden=await otherClient.from('students').select('id').eq('organization_id',org);assert.equal(hidden.error,null);assert.equal(hidden.data.length,0);
  assert.equal((await rpc(target.admin,'claim_email',{p_provider:'local'})).length,0);assert.equal((await rpc(target.admin,'claim_next_billing_event',{p_providers:['square','stripe']})).length,0);
  assert.equal(sql(target,"select count(*) from public.email_outbox where available_at='infinity'"),'1');assert.equal(sql(target,"select count(*) from public.provider_events where available_at='infinity'"),'1');
  const env={...process.env};for(const file of ['.env','.env.local','.env.services.local'])if(existsSync(file))for(const line of readFileSync(file,'utf8').split(/\r?\n/)){const key=line.match(/^\s*([A-Z][A-Z0-9_]*)\s*=/)?.[1];if(key)env[key]='';}
  for(const key of Object.keys(env))if(/^(SUPABASE_|NEXT_PUBLIC_SUPABASE_|STRIPE_|SQUARE_|AWS_|RESEND_|R2_)/.test(key))env[key]='';
  Object.assign(env,recovered.app,{APP_ENV:'development',APP_URL:'http://127.0.0.1:3034',NEXT_PUBLIC_SUPABASE_URL:target.origin,NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:target.env.ANON_KEY,SUPABASE_SECRET_KEY:target.env.SERVICE_ROLE_KEY,MAIL_PROVIDER:'local',PAYMENTS_PROVIDER:'disabled',SAAS_PAYMENTS_PROVIDER:'disabled',TUITION_PAYMENTS_PROVIDER:'disabled',FACIAL_RECOGNITION_ENABLED:'false',OBJECT_STORAGE_PROVIDER:'r2',NEXT_DIST_DIR:'.next'});
  // Next generates types and can update tsconfig. Keep its entire workspace in
  // the disposable directory so the real checkout is never changed by the drill.
  const appRoot=join(dir,'app');mkdirSync(appRoot,{recursive:true});
  for(const file of run('git',['ls-files','-z']).split('\0').filter(f=>/^(src\/|public\/)/.test(f)||['package.json','package-lock.json','next.config.ts','tsconfig.json','next-env.d.ts'].includes(f))){
   const destination=join(appRoot,file);assert.ok(destination.startsWith(appRoot+sep));mkdirSync(resolve(destination,'..'),{recursive:true});copyFileSync(file,destination);
  }
  symlinkSync(resolve('node_modules'),join(appRoot,'node_modules'),'junction');
  app=spawn(process.execPath,[resolve('node_modules/next/dist/bin/next'),'dev','--hostname','127.0.0.1','--port','3034','--webpack'],{cwd:appRoot,env,stdio:['ignore','pipe','pipe']});let appLog='';app.stdout.on('data',b=>{appLog+=b;});app.stderr.on('data',b=>{appLog+=b;});
  for(let i=0;i<60;i++){try{if((await fetch('http://127.0.0.1:3034/es/login')).status===200)break;}catch{}await new Promise(r=>setTimeout(r,1000));}
  const {chromium}=await import('@playwright/test'),browser=await chromium.launch({channel:'chrome'});
  try{const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});await page.goto('http://127.0.0.1:3034/es/login');await page.getByLabel('Correo electrónico',{exact:true}).first().fill(owner.email);await page.getByLabel('Contraseña',{exact:true}).fill(password);await page.getByRole('button',{name:'Entrar',exact:true}).click();await page.waitForURL(/\/es\/app(?:\/|$)/,{timeout:30000});const slug=sql(target,`select slug from public.organizations where id='${org}'`);await page.goto(`http://127.0.0.1:3034/es/app/o/${slug}/students`);await page.getByText('Alumno sintético recuperado',{exact:true}).first().waitFor();assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);await page.evaluate(()=>document.fonts.ready);await page.screenshot({path:join(dir,'restored-mobile.png'),animations:'disabled'});}finally{await browser.close();writeFileSync(join(dir,'app.log'),appLog.replaceAll(password,'[redacted]'));}
  const report={at:new Date().toISOString(),revision,syntheticOnly:true,localAuthReal:true,passwordAndIdentityRestored:true,wrongPasswordRejected:true,tenantIsolation:true,queuesQuarantined:true,appMobileLogin:true,vaultRehydrated:true,realR2:true,encryptedRemoteBackup:true,fileHashVerified:true,expiredFileNotResurrected:true,positivePayments:0,biometricCalls:0,managedCloudProjectRestore:false};
  writeFileSync(join(dir,'result.json'),JSON.stringify(report,null,2));writeFileSync(join(root,'latest.json'),JSON.stringify({directory:dir,...report},null,2));console.log(JSON.stringify(report));
 }finally{
  if(app)app.kill();
  let cleanupFailures=0;
  for(const key of createdKeys)try{await store.remove(key);}catch{cleanupFailures++;}
  for(const stack of stacks.reverse()){
   assertRecoveryTarget(stack.project,stack.origin);assert.ok(stack.dir.startsWith(dir+sep));
   try{supa(stack,['stop','--no-backup','--project-id',stack.project]);}catch{cleanupFailures++;console.error('Disposable stack cleanup requires review: '+stack.project);}
  }
  writeFileSync(join(dir,'cleanup.json'),JSON.stringify({createdObjects:createdKeys.length,cleanupFailures,onlyDisposableProjects:true}));
  if(cleanupFailures)throw Error('drill_cleanup_requires_review');
 }
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)rehearse().catch(error=>{console.error(error.message);process.exitCode=1;});
