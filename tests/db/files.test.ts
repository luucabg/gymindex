import {test} from "node:test";
import assert from "node:assert/strict";
import {database,identity,asUser,createOrg,location} from "./harness.ts";
test("PostgreSQL: private reservation isolation and trusted-only finalization",async()=>{
 const db=await database();try{
 const a=await identity(db,"files+a@example.test"),b=await identity(db,"files+b@example.test");
 await asUser(db,a);const org=await createOrg(db,"Archivos ficticios");const loc=await location(db,org,"Sede");
 const result=await db.query<{id:string}>("select (public.reserve_file($1,$2,null,'logo',1000)).id",[org,loc]);const id=result.rows[0].id;
 await assert.rejects(db.query("select public.complete_file($1,$2,'x',1,1,1,'image/png')",[id,a.id]),/permission denied/);
 assert.equal((await db.query<{claimed:boolean}>("select public.claim_file($1) claimed",[id])).rows[0].claimed,true);
 assert.equal((await db.query<{claimed:boolean}>("select public.claim_file($1) claimed",[id])).rows[0].claimed,false);
 await asUser(db,b);assert.equal((await db.query("select * from public.stored_objects")).rows.length,0);
 await assert.rejects(db.query("select public.claim_file($1)",[id]),/access_denied/);
 await assert.rejects(db.query("select public.reserve_file($1,$2,null,'logo',1000)",[org,loc]),/access_denied/);
 await asUser(db,a);await assert.rejects(db.query("select public.reserve_file($1,$2,null,'face_reference',1000)",[org,loc]),/recognition_disabled/);
 }finally{await db.close();}
});
