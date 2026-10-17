import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {dirname,join,resolve} from 'node:path';
import {spawnSync} from 'node:child_process';

test('Local payment runner isolates hosted credentials and independently loads dedicated Sandboxes',()=>{
 const directory=mkdtempSync(join(tmpdir(),'gymindex-services-'));
 const runner=resolve('scripts/local-v3.mjs');
 try{
  mkdirSync(join(directory,'.local'));
  writeFileSync(join(directory,'.local/supabase.env'),'API_URL="http://127.0.0.1:54321"\nANON_KEY="synthetic-local-anon"\nSERVICE_ROLE_KEY="synthetic-local-service"\n');
  writeFileSync(join(directory,'.env.local'),'STRIPE_SECRET_KEY=sk_test_wrong_hosted\nSTRIPE_EXPECTED_ACCOUNT_ID=acct_wrongHosted\nSAAS_PAYMENTS_PROVIDER=stripe_sandbox\nNEXT_PUBLIC_SUPABASE_URL=https://wrong-hosted.example\n');
  writeFileSync(join(directory,'.env.square.local'),'SQUARE_APPLICATION_ID=sandbox-synthetic\nTUITION_PAYMENTS_PROVIDER=square_sandbox\n');
  const probe=join(directory,'probe.mjs');
  writeFileSync(probe,`const e=process.env; console.log(JSON.stringify({
   isolated:e.APP_ENV==='development'&&e.NEXT_PUBLIC_SUPABASE_URL==='http://127.0.0.1:54321'&&e.SUPABASE_SECRET_KEY==='synthetic-local-service',
   inheritedKeyRemoved:!e.STRIPE_API_KEY,
   square:e.SQUARE_APPLICATION_ID==='sandbox-synthetic'&&e.TUITION_PAYMENTS_PROVIDER==='square_sandbox',
   stripeDisabled:!e.STRIPE_SECRET_KEY&&!e.SAAS_PAYMENTS_PROVIDER,
   stripeDedicated:e.STRIPE_SECRET_KEY==='sk_test_dedicated_synthetic'&&e.STRIPE_EXPECTED_ACCOUNT_ID==='acct_dedicatedSynthetic'&&e.SAAS_PAYMENTS_PROVIDER==='stripe_sandbox'
  }));`);
  const run=()=>spawnSync(process.execPath,[runner,'script',probe],{cwd:directory,encoding:'utf8',env:{...process.env,STRIPE_API_KEY:'sk_test_wrong_shell',STRIPE_SECRET_KEY:'sk_test_wrong_shell'},timeout:10000});
  const disabled=run();assert.equal(disabled.status,0);
  assert.deepEqual(JSON.parse(disabled.stdout),{isolated:true,inheritedKeyRemoved:true,square:true,stripeDisabled:true,stripeDedicated:false});
  writeFileSync(join(directory,'.env.stripe.local'),'STRIPE_SECRET_KEY=sk_test_dedicated_synthetic\nSTRIPE_EXPECTED_ACCOUNT_ID=acct_dedicatedSynthetic\nAPP_ENV=production\nNEXT_PUBLIC_SUPABASE_URL=https://ignored.example\n');
  const enabled=run();assert.equal(enabled.status,0);
  assert.deepEqual(JSON.parse(enabled.stdout),{isolated:true,inheritedKeyRemoved:true,square:true,stripeDisabled:false,stripeDedicated:true});
  writeFileSync(join(directory,'.env.stripe.local'),'STRIPE_SECRET_KEY=sk_live_synthetic_must_be_rejected\n');
  const live=run();assert.notEqual(live.status,0);assert.equal(live.stdout,'');assert.match(live.stderr,/Only a dedicated Stripe Sandbox key is allowed/);
 }finally{
  assert.equal(dirname(resolve(directory)),resolve(tmpdir()));
  rmSync(directory,{recursive:true,force:true});
 }
});
