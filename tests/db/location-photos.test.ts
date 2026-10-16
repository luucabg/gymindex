import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {database,identity,asUser,createOrg,location} from './harness.ts';

test('location photos enforce scope, atomic replacement, removal, retention and quotas',async()=>{
 const db=await database();try{
  const owner=await identity(db,'photo-owner@example.test'),teacher=await identity(db,'photo-teacher@example.test'),outsider=await identity(db,'photo-other@example.test');
  await asUser(db,owner);const org=await createOrg(db,'Synthetic photo team'),loc=await location(db,org,'First');
  await db.exec('reset role');
  await db.query('update public.saas_accounts set seat_limit=2 where organization_id=$1',[org]);
  await db.query("insert into public.organization_memberships(organization_id,user_id,role,status) values($1,$2,'instructor','active')",[org,teacher.id]);
  await db.query('insert into public.staff_location_scopes(organization_id,user_id,location_id) values($1,$2,$3)',[org,teacher.id,loc]);
  await asUser(db,owner);
  const secondLocation=await location(db,org,'Second');
  const reserve=async(locationId=loc)=> (await db.query<{id:string}>("select (public.reserve_file($1,$2,null,'logo',1000)).id",[org,locationId])).rows[0].id;
  const complete=async(id:string)=>{
   await asUser(db,owner);await db.query('select public.claim_file($1)',[id]);
   await db.exec('reset role');await db.exec('set role service_role');
   await db.query("select public.complete_file($1,$2,$3,1000,256,256,'image/webp')",[id,owner.id,`private/${org}/${randomUUID()}`]);
   await asUser(db,owner);
  };
  await assert.rejects(db.query("select public.reserve_file($1,$2,null,'logo',65537)",[org,loc]),/profile_image_too_large/);
  const first=await reserve();await complete(first);
  const otherPhoto=await reserve(secondLocation);await complete(otherPhoto);
  assert.equal((await db.query<{profile_photo_id:string}>('select profile_photo_id from public.locations where id=$1',[loc])).rows[0].profile_photo_id,first);
  assert.equal((await db.query<{active:boolean}>("select expires_at='infinity'::timestamptz as active from public.stored_objects where id=$1",[first])).rows[0].active,true);
  await asUser(db,teacher);assert.equal((await db.query('select id from public.stored_objects where id=$1',[first])).rows.length,1);
  assert.equal((await db.query('select id from public.stored_objects where id=$1',[otherPhoto])).rows.length,0);
  await assert.rejects(db.query('select public.remove_location_photo($1,$2,$3)',[org,loc,first]),/access_denied/);
  await assert.rejects(db.query("select public.reserve_file($1,$2,null,'logo',1000)",[org,loc]),/access_denied/);
  await asUser(db,outsider);assert.equal((await db.query('select id from public.stored_objects where id=$1',[first])).rows.length,0);
  await asUser(db,owner);const second=await reserve();await complete(second);
  assert.equal((await db.query<{expired:boolean}>('select expires_at<=now() as expired from public.stored_objects where id=$1',[first])).rows[0].expired,true);
  await assert.rejects(db.query('select public.remove_location_photo($1,$2,$3)',[org,loc,first]),/photo_changed/);
  await db.query('select public.remove_location_photo($1,$2,$3)',[org,loc,second]);
  await db.query('select public.remove_location_photo($1,$2,$3)',[org,loc,second]);
  assert.equal((await db.query<{profile_photo_id:string|null}>('select profile_photo_id from public.locations where id=$1',[loc])).rows[0].profile_photo_id,null);
  assert.equal((await db.query<{profile_photo_id:string}>('select profile_photo_id from public.locations where id=$1',[secondLocation])).rows[0].profile_photo_id,otherPhoto);
  assert.equal((await db.query<{expired:boolean}>('select expires_at<=now() as expired from public.stored_objects where id=$1',[second])).rows[0].expired,true);
 }finally{await db.close();}
});
