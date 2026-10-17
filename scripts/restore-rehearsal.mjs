// Synthetic PostgreSQL dump/restore drill. Never restores into an existing DB.
import {execFileSync} from 'node:child_process';
import {readFileSync,readdirSync,mkdirSync,writeFileSync} from 'node:fs';
import {randomUUID} from 'node:crypto';
const container='supabase_db_gymindex-local',suffix=randomUUID().replaceAll('-',''),source=`v5_source_${suffix}`,target=`v5_restore_${suffix}`,created=new Set();
const run=(args,input)=>execFileSync('docker',['exec',...(input?['-i']:[]),container,...args],{input,maxBuffer:32*1024*1024,stdio:['pipe','pipe','pipe'],timeout:120000});
const sql=(db,input)=>run(['psql','-X','-v','ON_ERROR_STOP=1','-U','postgres','-d',db,'-tA'],input).toString().trim();
const check=(condition)=>{if(!condition)throw new Error('restore_rehearsal_assertion_failed');};
try{
 for(const name of [source,target]){
  check(/^v5_(source|restore)_[a-f0-9]{32}$/.test(name));
  check(sql('postgres',`select count(*) from pg_database where datname='${name}'`)==='0');
  run(['createdb','-U','postgres','--template=template0',name]);created.add(name);
 }
 sql(source,`create schema auth;create schema extensions;
 create table auth.users(id uuid primary key,email text,email_confirmed_at timestamptz,banned_until timestamptz);
 create table auth.sessions(id uuid primary key,user_id uuid references auth.users(id),not_after timestamptz);
 create function auth.jwt() returns jsonb language sql stable as $$select coalesce(nullif(current_setting('request.jwt.claims',true),''),'{}')::jsonb$$;
 create function auth.uid() returns uuid language sql stable as $$select (auth.jwt()->>'sub')::uuid$$;
 grant usage on schema public,auth to authenticated,anon;grant execute on all functions in schema auth to authenticated,anon;`);
 for(const file of readdirSync('supabase/migrations').filter(f=>f.endsWith('.sql')).sort())sql(source,readFileSync(`supabase/migrations/${file}`,'utf8'));
 const owner=randomUUID(),session=randomUUID(),stranger=randomUUID(),otherSession=randomUUID();
 sql(source,`insert into auth.users values('${owner}','restore@example.test',now(),null),('${stranger}','stranger@example.test',now(),null);insert into auth.sessions values('${session}','${owner}',null),('${otherSession}','${stranger}',null);`);
 const auth=(id,sid)=>`select set_config('request.jwt.claims','{"sub":"${id}","session_id":"${sid}","aal":"aal1"}',false);set role authenticated;`;
 sql(source,`${auth(owner,session)}select public.create_organization('Restore synthetic','ES','Europe/Madrid','es',array['BJJ']);`);
 const org=sql(source,'select id from public.organizations');
 sql(source,`${auth(owner,session)}select public.invite_member('${org}','restore-invite@example.test','admin',array[]::uuid[]);`);
 const dump=run(['pg_dump','-U','postgres','--format=custom','--no-owner',source]);
 mkdirSync('.local/v5',{recursive:true});writeFileSync('.local/v5/restore-synthetic.dump',dump);
 run(['pg_restore','-U','postgres','--exit-on-error','--no-owner','--dbname',target],dump);
 check(sql(target,'select count(*) from public.organizations')==='1');
 check(sql(target,`${auth(owner,session)}select count(*) from public.organizations where id='${org}';`).split('\n').at(-1)==='1');
 check(sql(target,`${auth(stranger,otherSession)}select count(*) from public.organizations;`).split('\n').at(-1)==='0');
 check(sql(target,'select count(*) from public.email_outbox')==='1');
 // A restored queue is held for review; no mail worker or provider API is run.
 sql(target,"update public.email_outbox set available_at='infinity',locked_at='infinity' where status in ('pending','processing','failed');update public.provider_events set available_at='infinity',locked_at='infinity' where status in ('pending','processing','failed');");
 check(sql(target,"select count(*) from public.email_outbox where available_at<=now()") ==='0');
 console.log(JSON.stringify({restored:true,tenantIsolation:true,queueQuarantined:true,externalCalls:0,authScope:'schema fixture, not a Supabase Auth backup',filesScope:'bytes tested separately by operations-v5.test.ts'}));
}finally{
 for(const name of created){if(!/^v5_(source|restore)_[a-f0-9]{32}$/.test(name))throw new Error('invalid_cleanup_target');run(['dropdb','-U','postgres',name]);}
}
