import {test} from 'node:test';
import assert from 'node:assert/strict';
import {database,identity,asUser,createOrg,location} from './harness.ts';

test('team rename preserves locations and trial, is audited and rejects foreign, staff and unverified access',async()=>{
 const db=await database();try{
  const owner=await identity(db,'team-owner@example.test'),other=await identity(db,'team-other@example.test'),staff=await identity(db,'team-staff@example.test'),pending=await identity(db,'team-pending@example.test',false);
  await asUser(db,owner);const org=await createOrg(db,'Original team');
  await location(db,org,'Cork','Europe/Dublin');await location(db,org,'Mislata');
  const before=(await db.query<Record<string,unknown>>('select * from public.organizations where id=$1',[org])).rows[0];
  const trial=(await db.query('select * from public.saas_accounts where organization_id=$1',[org])).rows[0];
  const places=(await db.query('select * from public.locations order by created_at,id')).rows;
  await db.query("select public.save_organization_name($1,'  Team FM synthetic  ')",[org]);
  assert.deepEqual((await db.query('select * from public.organizations where id=$1',[org])).rows[0],{...before,name:'Team FM synthetic'});
  assert.deepEqual((await db.query('select * from public.saas_accounts where organization_id=$1',[org])).rows[0],trial);
  assert.deepEqual((await db.query('select * from public.locations order by created_at,id')).rows,places);
  assert.equal((await db.query("select * from public.audit_events where action='organization.renamed' and organization_id=$1 and actor_id=$2",[org,owner.id])).rows.length,1);
  for(const name of ['', ' ', 'a','x'.repeat(101),null])await assert.rejects(db.query('select public.save_organization_name($1,$2)',[org,name]),/invalid_input/);
  await db.exec('reset role');await db.query("insert into public.organization_memberships values($1,$2,'instructor','active'),($1,$3,'admin','active')",[org,staff.id,pending.id]);
  for(const actor of [other,staff,pending]){await asUser(db,actor);await assert.rejects(db.query("select public.save_organization_name($1,'Forbidden')",[org]),/access_denied/);}
  await db.exec('reset role');await db.query("update public.saas_accounts set trial_ends_at=now()-interval '1 day' where organization_id=$1",[org]);
  await asUser(db,owner);await assert.rejects(db.query("select public.save_organization_name($1,'Expired')",[org]),/trial_expired/);
 }finally{await db.close();}
});
