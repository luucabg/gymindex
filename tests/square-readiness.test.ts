import test from 'node:test';
import assert from 'node:assert/strict';
import {checkSquareIdentityConfiguration,squareReadiness} from '../scripts/check-square-readiness.mjs';

test('Square audit refuses another installation before any API call and never authorises activation',async()=>{
 const env={APP_URL:'https://gymindex.app',NEXT_PUBLIC_SUPABASE_URL:'https://wittvlzhyhxenabconnd.supabase.co',SQUARE_APPLICATION_ID:'sq0idp-zD8lSM3HYbNX-vwjhSoRQw',SQUARE_ENCRYPTION_KEY:'a'.repeat(64),SUPABASE_SECRET_KEY:'synthetic'};
 for(const patch of [{SQUARE_APPLICATION_ID:'sandbox-wrong'},{APP_URL:'https://aimos.pro'},{NEXT_PUBLIC_SUPABASE_URL:'https://other.supabase.co'}])assert.throws(()=>checkSquareIdentityConfiguration({...env,...patch},'live'),/square_installation_mismatch/);
 let calls=0;
 const db={rpc:async(name:string)=>{calls++;return name==='square_runtime_context'?{data:{environment:'sandbox',application_id:null,live_authorized:false}}:{data:null};}};
 const report=await squareReadiness(db,env,'live','12345678-1234-1234-1234-123456789abc',async()=>{throw Error('No provider request expected');});
 assert.equal(calls,2);assert.equal(report.configurationPassed,false);assert.equal(report.activationAllowed,false);
 for(const id of ['database_policy','database_authorization','release_authorization','connection_environment'])assert.equal(report.checks.find(c=>c.id===id)?.status,'blocked');
 assert.ok(!JSON.stringify(report).includes(env.SUPABASE_SECRET_KEY));
 assert.equal(report.preparationPassed,false);
 assert.deepEqual(report.pending.preparation,['application_secret_present','webhook_configuration']);
 assert.ok(report.pending.authorization.includes('release_authorization'));
 assert.ok(report.pending.seller.includes('connection_environment'));
 await assert.rejects(squareReadiness(db,env,'live','-'.repeat(36)),/billing_entity_required/);
 assert.equal(calls,2);
});
