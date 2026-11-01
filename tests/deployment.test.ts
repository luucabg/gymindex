import {test} from 'node:test';
import assert from 'node:assert/strict';
import {deploymentErrors} from '../scripts/check-deployment.mjs';

test('hosted configuration rejects local persistence, exposed credentials and unintended live integrations',()=>{
 const hosted={VERCEL:'1',APP_ENV:'staging',APP_URL:'https://gymindex.app',NEXT_PUBLIC_SUPABASE_URL:'https://synthetic.supabase.co',NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:'synthetic',OBJECT_STORAGE_PROVIDER:'disabled',MAIL_PROVIDER:'disabled',PAYMENTS_PROVIDER:'disabled',FACIAL_RECOGNITION_ENABLED:'false'};
 assert.deepEqual(deploymentErrors(hosted),[]);
 assert.deepEqual(deploymentErrors({...hosted,SAAS_PAYMENTS_PROVIDER:'disabled',TUITION_PAYMENTS_PROVIDER:'disabled'}),[]);
 for(const override of [{SAAS_PAYMENTS_PROVIDER:'stripe_sandbox'},{TUITION_PAYMENTS_PROVIDER:'square_sandbox'},{TUITION_PAYMENTS_PROVIDER:'stripe_live'},{SQUARE_APPLICATION_SECRET:'synthetic'},{SQUARE_ENCRYPTION_KEY:'synthetic'},{SQUARE_WEBHOOK_SIGNATURE_KEY:'synthetic'}])assert.ok(deploymentErrors({...hosted,...override}).length>0);
 const r2={...hosted,OBJECT_STORAGE_PROVIDER:'r2',SUPABASE_SECRET_KEY:'synthetic',R2_ENDPOINT:'https://synthetic.example',R2_BUCKET_NAME:'synthetic',R2_ACCESS_KEY_ID:'synthetic',R2_SECRET_ACCESS_KEY:'synthetic'};
 assert.ok(deploymentErrors(r2).some(error=>error.includes('cron secret')));
 assert.deepEqual(deploymentErrors({...r2,CRON_SECRET:'synthetic'.repeat(8)}),[]);
 assert.deepEqual(deploymentErrors({APP_ENV:'development'}),[]);
 for(const override of [{APP_ENV:'development'},{APP_URL:'http://127.0.0.1:3000'},{APP_URL:'https://example.test/private'},{OBJECT_STORAGE_PROVIDER:'local'},{OBJECT_STORAGE_PROVIDER:'r2'},{MAIL_PROVIDER:'local'},{SUPABASE_DB_PASSWORD:'synthetic'},{SUPABASE_ACCESS_TOKEN:'synthetic'},{PAYMENTS_PROVIDER:'stripe_live'},{FACIAL_RECOGNITION_ENABLED:'true'},{NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:''}])assert.ok(deploymentErrors({...hosted,...override}).length>0);
 for(const key of ['REKOGNITION_ACCESS_KEY_ID','REKOGNITION_SECRET_ACCESS_KEY'])assert.ok(deploymentErrors({...hosted,APP_ENV:'production',[key]:'synthetic'}).some(error=>error.includes('Rekognition credentials')));
});
