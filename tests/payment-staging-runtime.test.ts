import test from 'node:test';
import assert from 'node:assert/strict';
import {paymentStaging,squareSandboxMailRecipients} from '../src/lib/payments/staging-policy.mjs';
import {deploymentErrors} from '../scripts/check-deployment.mjs';
import {stripeConfigured} from '../src/lib/payments/stripe.ts';
import {squareConfigured} from '../src/lib/payments/square-config.ts';

const env:NodeJS.ProcessEnv={NODE_ENV:'test',VERCEL:'1',VERCEL_ENV:'production',VERCEL_PROJECT_ID:paymentStaging.project,APP_ENV:'staging',APP_URL:paymentStaging.origin,NEXT_PUBLIC_SUPABASE_URL:paymentStaging.database,NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:'synthetic',SUPABASE_SECRET_KEY:'synthetic',CRON_SECRET:'x'.repeat(32),OBJECT_STORAGE_PROVIDER:'disabled',MAIL_PROVIDER:'disabled',FACIAL_RECOGNITION_ENABLED:'false',PAYMENTS_PROVIDER:'disabled',SAAS_PAYMENTS_PROVIDER:'stripe_sandbox',TUITION_PAYMENTS_PROVIDER:'square_sandbox',STRIPE_SECRET_KEY:'sk_test_synthetic',STRIPE_WEBHOOK_SECRET:'whsec_synthetic',STRIPE_EXPECTED_ACCOUNT_ID:paymentStaging.stripeAccount,SQUARE_APPLICATION_ID:paymentStaging.squareApplication,SQUARE_APPLICATION_SECRET:'synthetic',SQUARE_ENCRYPTION_KEY:'a'.repeat(64),SQUARE_WEBHOOK_SIGNATURE_KEY:'synthetic',SQUARE_WEBHOOK_URL:paymentStaging.origin+'/api/square/webhook'};

test('real Sandbox test inboxes are restricted to the exact isolated staging and mail allowlist',()=>{
 const allowed={...env,MAIL_PROVIDER:'resend',MAIL_ALLOWED_RECIPIENTS:' owner@example.org '};
 assert.deepEqual(squareSandboxMailRecipients(allowed),['owner@example.org']);
 for(const patch of [{APP_ENV:'development'},{VERCEL:undefined},{VERCEL_PROJECT_ID:'other'},{APP_URL:'https://gymindex.app'},{NEXT_PUBLIC_SUPABASE_URL:'https://wittvlzhyhxenabconnd.supabase.co'},{TUITION_PAYMENTS_PROVIDER:'square_live'},{MAIL_PROVIDER:'disabled'},{MAIL_ALLOWED_RECIPIENTS:''}])assert.deepEqual(squareSandboxMailRecipients({...allowed,...patch}),[]);
});
test('only the approved isolated deployment enables Sandbox runtime and build',()=>{
 assert.deepEqual(deploymentErrors(env),[]);assert.equal(stripeConfigured(env),true);assert.equal(squareConfigured(env),true);
 for(const patch of [{APP_ENV:'production'},{APP_ENV:'development'},{VERCEL_PROJECT_ID:'prj_other'},{VERCEL_ENV:'preview'},{APP_URL:'https://gymindex.app'},{APP_URL:'https://staging.gymindex.app/'},{NEXT_PUBLIC_SUPABASE_URL:'https://wittvlzhyhxenabconnd.supabase.co'},{NEXT_PUBLIC_SUPABASE_URL:'http://127.0.0.1:54321'}]){
  const candidate={...env,...patch};assert.equal(stripeConfigured(candidate),false);assert.equal(squareConfigured(candidate),false);assert.ok(deploymentErrors(candidate).length);
 }
});
test('providers reject live, changed identities and missing staging signatures independently',()=>{
 for(const patch of [{STRIPE_SECRET_KEY:'sk_live_synthetic'},{STRIPE_EXPECTED_ACCOUNT_ID:'acct_other'},{STRIPE_WEBHOOK_SECRET:''},{SAAS_PAYMENTS_PROVIDER:'stripe_live'}]){assert.equal(stripeConfigured({...env,...patch}),false);assert.ok(deploymentErrors({...env,...patch}).length);}
 for(const patch of [{SQUARE_APPLICATION_ID:'sandbox-sq0idb-other'},{SQUARE_ENCRYPTION_KEY:'invalid'},{SQUARE_WEBHOOK_SIGNATURE_KEY:''},{SQUARE_WEBHOOK_URL:'https://wrong.example.test/api/square/webhook'},{TUITION_PAYMENTS_PROVIDER:'square_live'}]){assert.equal(squareConfigured({...env,...patch}),false);assert.ok(deploymentErrors({...env,...patch}).length);}
 assert.deepEqual(deploymentErrors({...env,TUITION_PAYMENTS_PROVIDER:'disabled'}),[]);
 for(const patch of [{SUPABASE_DB_PASSWORD:'synthetic'},{SUPABASE_ACCESS_TOKEN:'synthetic'},{CRON_SECRET:''},{SUPABASE_SECRET_KEY:''}])assert.ok(deploymentErrors({...env,...patch}).length);
});
