import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';

// Preflight only. Passing this check never enables a provider or changes CSP.
export function paymentStagingErrors(env,approved){
 const errors=[];
 const httpsOrigin=value=>{try{const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password&&u.pathname==='/'&&!u.search&&!u.hash&&!u.port&&!['localhost','127.0.0.1','[::1]','gymindex.app','www.gymindex.app'].includes(u.hostname);}catch{return false;}};
 if(env.APP_ENV!=='staging')errors.push('staging_environment_required');
 if(!httpsOrigin(approved?.origin)||env.APP_URL!==approved.origin)errors.push('approved_staging_origin_required');
 if(!/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(approved?.database||'')||env.NEXT_PUBLIC_SUPABASE_URL!==approved.database||approved.database==='https://wittvlzhyhxenabconnd.supabase.co')errors.push('isolated_staging_database_required');
 if(env.SAAS_PAYMENTS_PROVIDER!=='stripe_sandbox'||env.TUITION_PAYMENTS_PROVIDER!=='square_sandbox')errors.push('sandbox_providers_required');
 if(!/^sk_test_/.test(env.STRIPE_SECRET_KEY||'')||!/^acct_[A-Za-z0-9]+$/.test(approved?.stripeAccount||'')||env.STRIPE_EXPECTED_ACCOUNT_ID!==approved.stripeAccount)errors.push('approved_stripe_sandbox_required');
 if(!/^sandbox-sq0idb-/.test(approved?.squareApplication||'')||env.SQUARE_APPLICATION_ID!==approved.squareApplication||!env.SQUARE_APPLICATION_SECRET||!/^[a-f0-9]{64}$/.test(env.SQUARE_ENCRYPTION_KEY||''))errors.push('approved_square_sandbox_required');
 if(!env.STRIPE_WEBHOOK_SECRET?.startsWith('whsec_')||!env.SQUARE_WEBHOOK_SIGNATURE_KEY||env.SQUARE_WEBHOOK_URL!==`${approved?.origin}/api/square/webhook`)errors.push('staging_webhooks_required');
 if(env.SUPABASE_DB_PASSWORD||env.SUPABASE_ACCESS_TOKEN)errors.push('deployment_must_not_contain_database_credentials');
 return errors;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 try{
  process.loadEnvFile('.env.payment-staging.local');
  const approved=JSON.parse(readFileSync('.local/payment-staging-approved.json','utf8'));
  const errors=paymentStagingErrors(process.env,approved);
  console.log(JSON.stringify({configurationValid:errors.length===0,errors,providerIdentityVerified:false,activationAllowed:false}));
  process.exitCode=errors.length?1:0;
 }catch{console.error('Missing isolated staging configuration or approved account manifest. Nothing was enabled.');process.exitCode=1;}
}
