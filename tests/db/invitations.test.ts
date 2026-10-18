import {test} from "node:test";
import assert from "node:assert/strict";
import {database,identity,asUser,createOrg,location} from "./harness.ts";

test("PostgreSQL: invitation recipient, one-time use, revocation and scoped role",async()=>{
 const db=await database();try{
 const owner=await identity(db,"owner@example.test"),invitee=await identity(db,"new+staff@example.test"),wrong=await identity(db,"wrong@example.test");
 await asUser(db,owner);const org=await createOrg(db,"Invitaciones ficticias");const loc=await location(db,org,"Mislata");
 const invite=await db.query<{id:string}>("select public.invite_member($1,'new+staff@example.test','instructor',$2::uuid[]) id",[org,[loc]]);const id=invite.rows[0].id;
 await assert.rejects(db.query("select token_hash from public.organization_invitations"),/permission denied/);
 await assert.rejects(db.query("select payload from public.email_outbox"),/permission denied/);
 await db.exec("reset role");const token=(await db.query<{token:string}>("select payload->>'token' token from public.email_outbox where dedupe_key=$1",[id])).rows[0].token;
 await db.exec('set role service_role');const job=(await db.query<{id:string;attempts:number}>("select * from public.claim_email(p_provider=>'local')")).rows[0];
 assert.equal((await db.query<{valid:boolean}>('select * from public.email_job_context($1,$2)',[job.id,job.attempts])).rows[0].valid,true);
 await asUser(db,wrong);await assert.rejects(db.query("select public.accept_invitation($1)",[token]),/invitation_invalid/);
 await asUser(db,invitee);await db.query("select public.accept_invitation($1)",[token]);assert.equal((await db.query("select * from public.locations")).rows.length,1);
 await assert.rejects(db.query("select public.accept_invitation($1)",[token]),/invitation_invalid/);
 await db.exec('reset role;set role service_role');assert.equal((await db.query('select * from public.email_job_context($1,$2)',[job.id,job.attempts])).rows.length,0);await asUser(db,invitee);
 await assert.rejects(db.query("select public.invite_member($1,'other@example.test','owner','{}')",[org]),/access_denied/);
 await asUser(db,owner);const next=(await db.query<{id:string}>("select public.invite_member($1,'wrong@example.test','manager',$2::uuid[]) id",[org,[loc]])).rows[0].id;
 await db.exec("reset role");const revoked=(await db.query<{token:string}>("select payload->>'token' token from public.email_outbox where dedupe_key=$1",[next])).rows[0].token;
 await asUser(db,owner);await db.query("select public.revoke_invitation($1)",[next]);await asUser(db,wrong);await assert.rejects(db.query("select public.accept_invitation($1)",[revoked]),/invitation_invalid/);
 }finally{await db.close();}
});
test("PostgreSQL: platform role requires verified identity and MFA, without student access",async()=>{
 const db=await database();try{
 const admin=await identity(db,"platform@example.test"),owner=await identity(db,"school@example.test");
 await asUser(db,owner);const org=await createOrg(db,"Privada");await location(db,org,"Centro");
 await db.exec("reset role");await db.query("insert into public.platform_roles(user_id) values($1)",[admin.id]);
 await asUser(db,admin);await assert.rejects(db.query("select * from public.platform_overview()"),/access_denied/);
 await asUser(db,admin,"aal2");assert.equal((await db.query("select * from public.platform_overview()")).rows.length,1);
 assert.equal((await db.query("select * from public.students")).rows.length,0);
 await db.query("select public.create_pilot('Piloto ficticio','pilot@example.test','ES','Europe/Madrid','es')");
 assert.equal((await db.query("select * from public.platform_overview()")).rows.length,2);
 }finally{await db.close();}
});
