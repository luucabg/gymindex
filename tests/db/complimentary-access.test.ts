import {test} from 'node:test';
import assert from 'node:assert/strict';
import {database,identity,asUser,createOrg,location} from './harness.ts';

test('operator-only complimentary access follows its creator, preserves RLS and prevents a paid checkout',async()=>{
 const db=await database();try{
 const free=await identity(db,'complimentary@example.test'),other=await identity(db,'ordinary@example.test');
 await db.query("insert into private.saas_complimentary_users(user_id,reason) values($1,'Synthetic owner-approved grant')",[free.id]);
 await asUser(db,free);const org=await createOrg(db,'Academia gratuita sintética');await location(db,org,'Sede de prueba');
 const account=(await db.query<{status:string;until:string}>("select status,pilot_ends_at::text as until from public.saas_accounts where organization_id=$1",[org])).rows[0];
 assert.deepEqual(account,{status:'pilot',until:'infinity'});
 assert.equal((await db.query<{n:number}>('select count(*)::int n from public.locations where organization_id=$1',[org])).rows[0].n,1);
 await assert.rejects(db.query("select public.prepare_billing_operation($1,'saas_checkout',$1)",[org]),/complimentary_access/);
 assert.equal((await db.query<{n:number}>('select count(*)::int n from public.billing_operations where organization_id=$1',[org])).rows[0].n,0);
 await assert.rejects(db.query('select * from private.saas_complimentary_users'),/permission denied/);
 await assert.rejects(db.query("insert into private.saas_complimentary_users(user_id,reason) values($1,'Self grant')",[other.id]),/permission denied/);
 await asUser(db,other);const ordinary=await createOrg(db,'Academia ordinaria sintética');
 assert.equal((await db.query<{status:string}>('select status from public.saas_accounts where organization_id=$1',[ordinary])).rows[0].status,'trialing');
 await assert.rejects(location(db,org,'Sede ajena'),/access_denied/);
 await db.exec('reset role');
 await db.query("insert into public.organization_memberships(organization_id,user_id,role) values($1,$2,'admin')",[ordinary,free.id]);
 assert.equal((await db.query<{status:string}>('select status from public.saas_accounts where organization_id=$1',[ordinary])).rows[0].status,'trialing');
 await db.query('update public.organizations set created_by=null where id=$1',[org]);
 await db.query('delete from public.onboarding_progress where user_id=$1',[free.id]);
 await asUser(db,free);const recreated=await createOrg(db,'Nueva academia gratuita sintética');
 assert.equal((await db.query<{until:string}>('select pilot_ends_at::text as until from public.saas_accounts where organization_id=$1',[recreated])).rows[0].until,'infinity');
 await db.exec('reset role;set role service_role');await assert.rejects(db.query('delete from private.saas_complimentary_users'),/permission denied/);
 }finally{await db.close();}
});
