import {test} from 'node:test';
import assert from 'node:assert/strict';
import {PGlite} from '@electric-sql/pglite';
import {hostedRecoverySchemaSql} from '../../scripts/prepare-hosted-recovery.mjs';

test('hosted recovery does not inherit managed target grants absent from the dump',async()=>{
 const db=new PGlite();try{
  await db.exec(`create role anon;create role authenticated;create role service_role;
   alter default privileges in schema public grant all on tables to anon,authenticated,service_role;
   alter default privileges in schema public grant all on sequences to anon,authenticated,service_role;
   alter default privileges in schema public grant all on functions to anon,authenticated,service_role;`);
  await db.exec(hostedRecoverySchemaSql(`
   create function public.server_secret() returns text language sql security definer as $$select 'synthetic-token'::text$$;
   revoke all on function public.server_secret() from public;
   grant execute on function public.server_secret() to service_role;
   create function public.member_action() returns boolean language sql as $$select true$$;
   revoke all on function public.member_action() from public;
   grant execute on function public.member_action() to authenticated;
   create table public.server_rows(id integer);
   grant select on public.server_rows to service_role;
   create sequence public.server_sequence;
   grant usage on sequence public.server_sequence to service_role;
   alter default privileges in schema public grant all on functions to anon,authenticated,service_role;`));
  const access=async(role:string,kind:string,name:string,privilege:string)=>(await db.query<{allowed:boolean}>(`select has_${kind}_privilege($1,$2,$3) allowed`,[role,'public.'+name,privilege])).rows[0].allowed;
  for(const role of ['anon','authenticated']){
   assert.equal(await access(role,'function','server_secret()','EXECUTE'),false,role+' cannot invoke server secret');
   assert.equal(await access(role,'table','server_rows','SELECT'),false);
   assert.equal(await access(role,'sequence','server_sequence','USAGE'),false);
  }
  assert.equal(await access('service_role','function','server_secret()','EXECUTE'),true);
  assert.equal(await access('service_role','table','server_rows','SELECT'),true);
  assert.equal(await access('service_role','table','server_rows','INSERT'),false,'dump grants only SELECT');
  assert.equal(await access('service_role','sequence','server_sequence','USAGE'),true);
  assert.equal(await access('service_role','sequence','server_sequence','UPDATE'),false);
  assert.equal(await access('authenticated','function','member_action()','EXECUTE'),true);
  assert.equal(await access('anon','function','member_action()','EXECUTE'),false);
  await db.exec('set role authenticated');await assert.rejects(db.query('select public.server_secret()'));await db.exec('reset role');
  await db.exec('create function public.later_function() returns boolean language sql as $$select true$$');
  assert.equal(await access('anon','function','later_function()','EXECUTE'),true,'dump restores its own defaults for future migrations');
 }finally{await db.close();}
});
