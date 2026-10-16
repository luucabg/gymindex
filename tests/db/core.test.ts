import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { database,identity,asUser,createOrg,location } from "./harness.ts";

test("PostgreSQL: tenant isolation, scopes, verified identities, persistence and idempotency",async()=>{
 const db=await database();
 try {
  const a=await identity(db,"owner+a@example.test"),b=await identity(db,"owner+b@example.test"),teacher=await identity(db,"teacher@example.test"),unverified=await identity(db,"pending@example.test",false);
  await asUser(db,a);const orgA=await createOrg(db,"Academia A ficticia");assert.equal(await createOrg(db,"Repeated"),orgA);
  const mislata=await location(db,orgA,"Mislata"),cork=await location(db,orgA,"Cork","Europe/Dublin");
  const student=randomUUID(),session=randomUUID();
  await db.query("select public.save_student($1,$2,$3,$4,'BJJ','Blanco',true)",[orgA,mislata,student,"Álex D'Angelo"]);
  await db.query("select public.save_session($1,$2,$3,'BJJ tarde','BJJ','2026-10-20T18:00',60)",[orgA,mislata,session]);
  await db.query("select public.record_attendance($1,$2,true)",[session,student]);await db.query("select public.record_attendance($1,$2,true)",[session,student]);
  assert.equal((await db.query("select * from public.attendance_records")).rows.length,1);
  await asUser(db,b);const orgB=await createOrg(db,"Academia B ficticia");const locB=await location(db,orgB,"Centro");
  assert.equal((await db.query("select * from public.students")).rows.length,0);
  await assert.rejects(db.query("select public.save_student($1,$2,$3,'Intruso','BJJ','',true)",[orgA,mislata,randomUUID()]),/access_denied/);
  await assert.rejects(db.query("select public.save_student($1,$2,$3,'Intruso','BJJ','',true)",[orgB,mislata,randomUUID()]),/invalid_location/);
  await assert.rejects(db.query("select public.record_attendance($1,$2,true)",[session,student]),/access_denied/);
  await assert.rejects(db.query("insert into public.platform_roles(user_id) values($1)",[b.id]),/permission denied/);
  await db.exec("reset role");await db.query("insert into public.organization_memberships values($1,$2,'instructor','active')",[orgA,teacher.id]);
  await db.query("insert into public.staff_location_scopes values($1,$2,$3)",[orgA,teacher.id,mislata]);
  await asUser(db,teacher);assert.equal((await db.query("select * from public.locations")).rows.length,1);
  await assert.rejects(db.query("select public.save_student($1,$2,$3,'Forbidden','BJJ','',true)",[orgA,mislata,randomUUID()]),/access_denied/);
  await assert.rejects(db.query("select public.save_session($1,$2,$3,'Forbidden','BJJ','2026-10-20T19:00',60)",[orgA,cork,randomUUID()]),/access_denied/);
  await assert.rejects(db.query("update public.organization_memberships set role='owner' where user_id=$1",[teacher.id]),/permission denied/);
  await db.query("select public.record_attendance($1,$2,false)",[session,student]);
  await asUser(db,a);assert.equal((await db.query<{present:boolean}>("select present from public.attendance_records")).rows[0].present,false);
  await db.query("select public.revoke_membership($1,$2)",[orgA,teacher.id]);await asUser(db,teacher);
  assert.equal((await db.query("select * from public.students")).rows.length,0);
  await asUser(db,unverified);await assert.rejects(createOrg(db,"Unverified"),/access_denied/);
  await db.exec("reset role");await db.query("delete from auth.sessions where id=$1",[a.session]);await asUser(db,a);
  assert.equal((await db.query("select * from public.organizations")).rows.length,0);
  assert.ok(locB);
 }finally{await db.close();}
});

test("PostgreSQL: expired trial preserves reads, rejects writes and DST gaps",async()=>{
 const db=await database();try{
 const a=await identity(db,"trial@example.test");await asUser(db,a);const org=await createOrg(db,"Trial ficticia");const loc=await location(db,org,"Madrid");
 await assert.rejects(db.query("select public.save_session($1,$2,$3,'DST','BJJ','2026-03-29T02:30',60)",[org,loc,randomUUID()]),/invalid_dst_time/);
 await db.exec("reset role");await db.query("update public.saas_accounts set trial_ends_at=now()-interval '1 day' where organization_id=$1",[org]);
 await asUser(db,a);assert.equal((await db.query("select * from public.organizations")).rows.length,1);
 await assert.rejects(db.query("select public.save_student($1,$2,$3,'Blocked','BJJ','',true)",[org,loc,randomUUID()]),/trial_expired/);
 }finally{await db.close();}
});
