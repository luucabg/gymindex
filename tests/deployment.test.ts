import {test} from 'node:test';
import assert from 'node:assert/strict';
import {deploymentErrors} from '../scripts/check-deployment.mjs';

test('hosted configuration rejects local persistence, exposed credentials and unintended live integrations',()=>{
 const hosted={VERCEL:'1',APP_ENV:'staging',APP_URL:'https://gymindex.app',NEXT_PUBLIC_SUPABASE_URL:'https://synthetic.supabase.co',NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:'synthetic',OBJECT_STORAGE_PROVIDER:'disabled',MAIL_PROVIDER:'disabled',PAYMENTS_PROVIDER:'disabled',FACIAL_RECOGNITION_ENABLED:'false'};
 assert.deepEqual(deploymentErrors(hosted),[]);
 assert.deepEqual(deploymentErrors({APP_ENV:'development'}),[]);
 for(const override of [{APP_ENV:'development'},{APP_URL:'http://127.0.0.1:3000'},{APP_URL:'https://example.test/private'},{OBJECT_STORAGE_PROVIDER:'local'},{OBJECT_STORAGE_PROVIDER:'r2'},{MAIL_PROVIDER:'local'},{SUPABASE_DB_PASSWORD:'synthetic'},{SUPABASE_ACCESS_TOKEN:'synthetic'},{PAYMENTS_PROVIDER:'stripe_live'},{FACIAL_RECOGNITION_ENABLED:'true'},{NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:''}])assert.ok(deploymentErrors({...hosted,...override}).length>0);
});
