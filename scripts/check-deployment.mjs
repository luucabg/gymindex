import {facialConfig,facialProductionRelease,productionFacialCandidateReady} from '../src/modules/recognition/config.ts';
import {businessDetails} from '../src/lib/business.mjs';
import {pathToFileURL} from 'node:url';
import {isPaymentStaging,stagingStripeReady,stagingSquareReady} from '../src/lib/payments/staging-policy.mjs';

import {liveStripeReady} from '../src/lib/payments/live-policy.mjs';
import {connectCandidate,connectRelease} from '../src/lib/payments/connect-policy.ts';
import {liveSquareCandidateReady,squareLiveRelease} from '../src/lib/payments/square-environment.ts';

export function deploymentErrors(env){
 if(!env.VERCEL)return[];
 const errors=[];
 if(!['staging','production'].includes(env.APP_ENV))errors.push('APP_ENV must be staging or production on Vercel.');
 try{
  const origin=new URL(env.APP_URL);
  if(origin.protocol!=='https:'||origin.username||origin.password||origin.pathname!=='/'||origin.search||origin.hash||['localhost','127.0.0.1','[::1]'].includes(origin.hostname))throw new Error();
 }catch{errors.push('APP_URL must be the public HTTPS origin, without credentials, path or query.');}
 if(!env.NEXT_PUBLIC_SUPABASE_URL||!env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY)errors.push('Supabase URL and publishable key are required.');
 if(!['disabled','r2'].includes(env.OBJECT_STORAGE_PROVIDER))errors.push('Use R2 or disable uploads. Local storage is not persistent on Vercel.');
 if(env.OBJECT_STORAGE_PROVIDER==='r2'&&['SUPABASE_SECRET_KEY','R2_ENDPOINT','R2_BUCKET_NAME','R2_ACCESS_KEY_ID','R2_SECRET_ACCESS_KEY'].some(key=>!env[key]))errors.push('R2 configuration is incomplete.');
 if(env.OBJECT_STORAGE_PROVIDER==='r2'&&(!env.CRON_SECRET||env.CRON_SECRET.length<32))errors.push('R2 requires a cleanup cron secret of at least 32 characters.');
 if(env.MAIL_PROVIDER==='local')errors.push('Local mail delivery is unavailable on Vercel.');
 if(env.MAIL_PROVIDER==='resend'&&['RESEND_API_KEY','SUPABASE_SECRET_KEY','CRON_SECRET'].some(key=>!env[key]))errors.push('Transactional mail configuration is incomplete.');
 if(env.MAIL_PROVIDER==='resend'&&env.APP_ENV!=='production'&&!env.MAIL_ALLOWED_RECIPIENTS)errors.push('Non-production mail requires an explicit recipient allowlist.');
 if(env.PAYMENTS_PROVIDER!=='disabled')errors.push('Legacy payments must stay disabled.');
 if(env.FACIAL_RECOGNITION_ENABLED!=='false'&&!facialConfig(env))errors.push('Facial recognition requires its approved installation and a separately authorized production release.');
 if(env.APP_ENV==='production'&&['REKOGNITION_ACCESS_KEY_ID','REKOGNITION_SECRET_ACCESS_KEY'].some(key=>env[key])&&!(facialProductionRelease.enabled&&productionFacialCandidateReady(env)))errors.push('Rekognition credentials require an authorized production release and its dedicated installation.');
 if(env.SAAS_PAYMENTS_PROVIDER==='stripe_live'&&env.SAAS_CHECKOUT_ENABLED==='true'&&!businessDetails(env))errors.push('Public merchant details and support are required before opening subscriptions.');
 const saas=env.SAAS_PAYMENTS_PROVIDER||'disabled',tuition=env.TUITION_PAYMENTS_PROVIDER||'disabled';
 const realSquare=squareLiveRelease.enabled&&liveSquareCandidateReady(env);
 if(saas!=='disabled'&&!stagingStripeReady(env)&&!liveStripeReady(env))errors.push('Stripe requires the approved SaaS production or isolated Sandbox installation.');
 const realConnect=connectRelease.enabled&&connectCandidate(env);
 if(env.STRIPE_CONNECT_WEBHOOK_SECRET&&(!stagingStripeReady(env)&&!realConnect||!/^whsec_.+/.test(env.STRIPE_CONNECT_WEBHOOK_SECRET)||env.STRIPE_CONNECT_WEBHOOK_SECRET===env.STRIPE_WEBHOOK_SECRET))errors.push('Connect requires a distinct event signing secret and an authorised installation.');
 if(tuition!=='disabled'&&!stagingSquareReady(env)&&!realSquare&&!realConnect)errors.push('Square requires an authorised release for this installation. Real payments remain closed.');
 if(!isPaymentStaging(env)&&(!realSquare&&['SQUARE_APPLICATION_SECRET','SQUARE_ENCRYPTION_KEY','SQUARE_WEBHOOK_SIGNATURE_KEY'].some(key=>env[key])||!liveStripeReady(env)&&['STRIPE_SECRET_KEY','STRIPE_WEBHOOK_SECRET'].some(key=>env[key])))errors.push('Payment credentials must not be deployed outside the authorised installation.');
 if((saas!=='disabled'||tuition!=='disabled')&&(!env.SUPABASE_SECRET_KEY||!env.CRON_SECRET||env.CRON_SECRET.length<32))errors.push('Payments require service credentials and a protected reconciliation scheduler.');
 if(env.SUPABASE_DB_PASSWORD||env.SUPABASE_ACCESS_TOKEN)errors.push('Database and CLI credentials must not be deployed.');
 return errors;
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const errors=deploymentErrors(process.env);
 if(errors.length){console.error(errors.join('\n'));process.exitCode=1;}
 else console.log('Deployment configuration checks passed.');
}
