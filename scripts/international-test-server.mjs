// UI integration fixtures only. External Stripe verification is a separate test.
import {spawn} from 'node:child_process';
if(process.env.NEXT_PUBLIC_SUPABASE_URL!=='http://127.0.0.1:54321'||process.env.APP_ENV!=='development'||process.env.VERCEL)throw Error('Local test server only');
for(const key of Object.keys(process.env))if(/^(STRIPE_|SQUARE_|AWS_|R2_)/.test(key))delete process.env[key];
Object.assign(process.env,{
 BUSINESS_DETAILS_CONFIRMED:'true',BUSINESS_LEGAL_NAME:'Synthetic gymindex operator',
 BUSINESS_TAX_ID:'TEST-ID',BUSINESS_ADDRESS:'Synthetic test address',SUPPORT_EMAIL:'support@example.test',
 SAAS_PAYMENTS_PROVIDER:'stripe_sandbox',STRIPE_SECRET_KEY:'sk_test_fake',STRIPE_EXPECTED_ACCOUNT_ID:'acct_fixture',
 TUITION_PAYMENTS_PROVIDER:'disabled',FACIAL_RECOGNITION_ENABLED:'false',MAIL_PROVIDER:'local',
});
const child=spawn(process.execPath,['node_modules/next/dist/bin/next','dev','--hostname','127.0.0.1','--port','3001'],{env:process.env,stdio:'inherit'});
child.on('exit',code=>process.exit(code??1));
