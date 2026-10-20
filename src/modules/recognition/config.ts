export type FacialConfig={accountId:string;region:string;namespace:string;accessKeyId:string;secretAccessKey:string};
export function analysisAvailable(setting:{enabled:boolean;analysis_remaining:number;analysis_expires_at:string|null}|null|undefined){
 return !!setting?.enabled&&setting.analysis_remaining>0&&new Date(setting.analysis_expires_at||'').getTime()>Date.now();
}
export function facialConfig(env:Partial<NodeJS.ProcessEnv>=process.env):FacialConfig|null{
 if(env.FACIAL_RECOGNITION_ENABLED!=='true'||env.FACIAL_PROVIDER!=='rekognition')return null;
 // Hosted production remains locked until the external pilot and deletion checks pass.
 const namespace=env.APP_ENV==='staging'?'gymindex-staging':env.APP_ENV==='development'&&!env.VERCEL?'gymindex-local':null;
 const target=env.NEXT_PUBLIC_SUPABASE_URL;
 if((namespace==='gymindex-local'&&target!=='http://127.0.0.1:54321')||(namespace==='gymindex-staging'&&(target!=='https://qvwxeownfajlfqtkrdtr.supabase.co'||env.APP_URL!=='https://staging.gymindex.app')))return null;
 if(!namespace||!/^\d{12}$/.test(env.REKOGNITION_ACCOUNT_ID||'')||!['eu-west-1','eu-central-1'].includes(env.REKOGNITION_REGION||'')||!env.REKOGNITION_ACCESS_KEY_ID||!env.REKOGNITION_SECRET_ACCESS_KEY||env.REKOGNITION_DATA_USE_OPT_OUT_CONFIRMED!=='true')return null;
 return{namespace,accountId:env.REKOGNITION_ACCOUNT_ID!,region:env.REKOGNITION_REGION!,accessKeyId:env.REKOGNITION_ACCESS_KEY_ID!,secretAccessKey:env.REKOGNITION_SECRET_ACCESS_KEY!};
}
