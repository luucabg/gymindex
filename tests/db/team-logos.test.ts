import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {database,identity,asUser,createOrg,location} from './harness.ts';

test('team logos are independent, small, replaceable and visible only to active members',async()=>{
 const db=await database();try{
  const owner=await identity(db,'team-logo-owner@example.test'),teacher=await identity(db,'team-logo-teacher@example.test'),other=await identity(db,'team-logo-other@example.test');
  await asUser(db,owner);const org=await createOrg(db,'Synthetic team'),loc=await location(db,org,'First');
  await db.exec('reset role');
  await db.query("insert into public.organization_memberships(organization_id,user_id,role,status) values($1,$2,'instructor','active')",[org,teacher.id]);
  await db.query('insert into public.staff_location_scopes(organization_id,user_id,location_id) values($1,$2,$3)',[org,teacher.id,loc]);
  await asUser(db,owner);
  const reserve=async()=> (await db.query<{id:string}>("select (public.reserve_file($1,null,null,'team_logo',1000)).id",[org])).rows[0].id;
  const complete=async(id:string)=>{
   await db.query('select public.claim_file($1)',[id]);
   await db.exec('reset role');await db.exec('set role service_role');
   await db.query("select public.complete_file($1,$2,$3,1000,256,256,'image/webp')",[id,owner.id,`private/${org}/${randomUUID()}`]);
   await asUser(db,owner);
  };
  await assert.rejects(db.query("select public.reserve_file($1,null,null,'team_logo',65537)",[org]),/invalid_profile_image/);
  await assert.rejects(db.query("select public.reserve_file($1,$2,null,'team_logo',1000)",[org,loc]),/object_location_kind/);
  await assert.rejects(db.query("select public.reserve_file($1,null,null,'logo',1000)",[org]),/object_location_kind/);
  const first=await reserve();
  await asUser(db,teacher);assert.equal((await db.query('select id from public.stored_objects where id=$1',[first])).rows.length,0);
  await assert.rejects(reserve(),/access_denied/);
  await asUser(db,owner);await complete(first);
  assert.equal((await db.query<{logo_id:string}>('select logo_id from public.organizations where id=$1',[org])).rows[0].logo_id,first);
  assert.equal((await db.query<{profile_photo_id:null}>('select profile_photo_id from public.locations where id=$1',[loc])).rows[0].profile_photo_id,null);
  await asUser(db,teacher);assert.equal((await db.query('select id from public.stored_objects where id=$1',[first])).rows.length,1);
  await assert.rejects(db.query('select public.remove_team_logo($1,$2)',[org,first]),/access_denied/);
  await asUser(db,other);assert.equal((await db.query('select id from public.stored_objects where id=$1',[first])).rows.length,0);
  await asUser(db,owner);const second=await reserve();await complete(second);
  await assert.rejects(db.query('select public.remove_team_logo($1,$2)',[org,first]),/photo_changed/);
  await asUser(db,teacher);assert.equal((await db.query('select id from public.stored_objects where id=$1',[first])).rows.length,0);
  assert.equal((await db.query('select id from public.stored_objects where id=$1',[second])).rows.length,1);
  await db.exec('reset role');await db.query("update public.organization_memberships set status='revoked' where user_id=$1",[teacher.id]);
  await asUser(db,teacher);assert.equal((await db.query('select id from public.stored_objects where id=$1',[second])).rows.length,0);
  await asUser(db,owner);
  await db.query('select public.remove_team_logo($1,$2)',[org,second]);await db.query('select public.remove_team_logo($1,$2)',[org,second]);
  assert.equal((await db.query<{logo_id:null}>('select logo_id from public.organizations where id=$1',[org])).rows[0].logo_id,null);
  assert.equal((await db.query('select id from public.stored_objects where id in ($1,$2) and expires_at<=now()',[first,second])).rows.length,2);
 }finally{await db.close();}
});
