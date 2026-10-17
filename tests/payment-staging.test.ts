import test from 'node:test';
import assert from 'node:assert/strict';
import {paymentStagingErrors} from '../scripts/check-payment-staging.mjs';
import {deploymentErrors} from '../scripts/check-deployment.mjs';
test('V5 A11: staging preflight rejects live, wrong accounts, primary database and unapproved hosts without enabling deployment',()=>{
 const approved={origin:'https://staging.example.test',database:'https://isolatedtest.supabase.co',stripeAccount:'acct_synthetic',squareApplication:'sandbox-sq0idb-synthetic'};
 const env={APP_ENV:'staging',APP_URL:approved.origin,NEXT_PUBLIC_SUPABASE_URL:approved.database,SAAS_PAYMENTS_PROVIDER:'stripe_sandbox',TUITION_PAYMENTS_PROVIDER:'square_sandbox',STRIPE_SECRET_KEY:'sk_test_synthetic',STRIPE_EXPECTED_ACCOUNT_ID:approved.stripeAccount,SQUARE_APPLICATION_ID:approved.squareApplication,SQUARE_APPLICATION_SECRET:'synthetic',SQUARE_ENCRYPTION_KEY:'0'.repeat(64),STRIPE_WEBHOOK_SECRET:'whsec_synthetic',SQUARE_WEBHOOK_SIGNATURE_KEY:'synthetic',SQUARE_WEBHOOK_URL:approved.origin+'/api/square/webhook'};
 assert.deepEqual(paymentStagingErrors(env,approved),[]);
 for(const override of [{APP_ENV:'production'},{APP_URL:'https://gymindex.app'},{APP_URL:'https://evil.example.test'},{APP_URL:'http://staging.example.test'},{NEXT_PUBLIC_SUPABASE_URL:'https://wittvlzhyhxenabconnd.supabase.co'},{STRIPE_SECRET_KEY:'sk_live_synthetic'},{STRIPE_EXPECTED_ACCOUNT_ID:'acct_wrong'},{SQUARE_APPLICATION_ID:'sq0idp_live'},{TUITION_PAYMENTS_PROVIDER:'square_live'},{SQUARE_WEBHOOK_URL:'https://other.example.test/api/square/webhook'},{SUPABASE_DB_PASSWORD:'synthetic'}])assert.ok(paymentStagingErrors({...env,...override},approved).length);
 assert.ok(paymentStagingErrors(env,{}).length);
 assert.ok(deploymentErrors({...env,VERCEL:'1'}).length,'preflight must never bypass current hosted payment lock');
});
