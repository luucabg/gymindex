import {pathToFileURL} from 'node:url';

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
 if(env.PAYMENTS_PROVIDER!=='disabled'||['SAAS_PAYMENTS_PROVIDER','TUITION_PAYMENTS_PROVIDER'].some(key=>env[key]&&env[key]!=='disabled')||env.FACIAL_RECOGNITION_ENABLED!=='false')errors.push('Payments and facial recognition must stay disabled for this release.');
 if(['SQUARE_APPLICATION_SECRET','SQUARE_ENCRYPTION_KEY','SQUARE_WEBHOOK_SIGNATURE_KEY'].some(key=>env[key]))errors.push('Local Square Sandbox credentials must not be deployed.');
 if(env.SUPABASE_DB_PASSWORD||env.SUPABASE_ACCESS_TOKEN)errors.push('Database and CLI credentials must not be deployed.');
 return errors;
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const errors=deploymentErrors(process.env);
 if(errors.length){console.error(errors.join('\n'));process.exitCode=1;}
 else console.log('Deployment configuration checks passed.');
}
