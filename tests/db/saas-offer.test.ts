import test from 'node:test';
import assert from 'node:assert/strict';
import {database,identity,asUser,createOrg,location} from './harness.ts';

test('Only the operator assigns private offers; checkout freezes them per organisation and recovers version 3',async()=>{
 const db=await database();try{
  const owner=await identity(db,'private-offer@example.test');await asUser(db,owner);const org=await createOrg(db,'Private offer');await location(db,org,'One');
  const prepare=()=>db.query<{id:string;request:{checkout_version:number;promotion_code?:string;free_until?:number}}>("select (public.prepare_billing_operation($1,'saas_checkout',$1,'month')).*",[org]);
  await assert.rejects(db.query("update public.saas_accounts set checkout_promotion_code='promo_forged' where organization_id=$1",[org]),/permission denied/);
  await db.exec('reset role;set role service_role');await db.query("select public.configure_saas_provider('sandbox','acct_synthetic',true)");
  await db.query("select public.bind_saas_identity($1,'cus_private','acct_synthetic','sandbox')",[org]);
  await assert.rejects(db.query("update public.saas_accounts set checkout_promotion_code='promo_forged' where organization_id=$1",[org]),/permission denied/);
  await db.exec('reset role');await db.query("update public.saas_accounts set checkout_promotion_code='promo_authorized' where organization_id=$1",[org]);
  await asUser(db,owner);const op=(await prepare()).rows[0];assert.equal(op.request.checkout_version,3);assert.equal(op.request.promotion_code,'promo_authorized');assert.equal(op.request.free_until,undefined);
  await db.exec('reset role');await db.query('update public.saas_accounts set checkout_promotion_code=null where organization_id=$1',[org]);
  await asUser(db,owner);assert.deepEqual((await prepare()).rows[0],op);
  await db.exec('reset role');const other=await identity(db,'another-offer@example.test');await asUser(db,other);await assert.rejects(prepare(),/access_denied/);
  const otherOrg=await createOrg(db,'Ordinary');await location(db,otherOrg,'Two');
  const ordinary=(await db.query<{request:{checkout_version:number;promotion_code?:string;free_until?:number}}>("select (public.prepare_billing_operation($1,'saas_checkout',$1,'month')).*",[otherOrg])).rows[0];
  assert.equal(ordinary.request.checkout_version,2);assert.equal(ordinary.request.promotion_code,undefined);assert.ok(ordinary.request.free_until);
  await db.exec('reset role;set role service_role');await db.query("select public.complete_billing_operation($1,'cs_private','https://checkout.stripe.com/c/pay/private')",[op.id]);
  assert.equal((await db.query<{n:number}>('select public.prepare_saas_reconciliation() n')).rows[0].n,1);
 }finally{await db.close();}
});
