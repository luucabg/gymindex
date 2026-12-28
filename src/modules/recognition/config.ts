import {liveSaas} from '../../lib/payments/live-policy.mjs';
export type FacialConfig={accountId:string;region:string;namespace:string;accessKeyId:string;secretAccessKey:string};
// Preparation is separate from permission to process faces in production.
export const facialProductionRelease=Object.freeze({origin:liveSaas.origin,database:liveSaas.database,project:liveSaas.project,namespace:'gymindex-production',enabled:false});
export function productionFacialCandidateReady(env:Partial<NodeJS.ProcessEnv>){
 return env.APP_ENV==='production'&&env.VERCEL==='1'&&env.VERCEL_ENV==='production'
  &&env.VERCEL_PROJECT_ID===facialProductionRelease.project&&env.APP_URL===facialProductionRelease.origin
  &&env.NEXT_PUBLIC_SUPABASE_URL===facialProductionRelease.database
  &&env.FACIAL_RECOGNITION_ENABLED==='true'&&env.FACIAL_PROVIDER==='rekognition'
  &&env.REKOGNITION_ENVIRONMENT==='production'&&/^\d{12}$/.test(env.REKOGNITION_ACCOUNT_ID||'')
  &&env.REKOGNITION_REGION==='eu-central-1'&&Boolean(env.REKOGNITION_ACCESS_KEY_ID&&env.REKOGNITION_SECRET_ACCESS_KEY)
  &&env.REKOGNITION_DATA_USE_OPT_OUT_CONFIRMED==='true'&&env.OBJECT_STORAGE_PROVIDER==='r2'
  &&Boolean(env.SUPABASE_SECRET_KEY&&env.CRON_SECRET&&env.CRON_SECRET.length>=32);
}
type AnalysisSetting={enabled:boolean;analysis_remaining:number;analysis_expires_at:string|null};

// Display only. The database separately checks service, site, capture and participant approvals.
export function recognitionStatus(configured:boolean,locations:string[],settings:(AnalysisSetting & {location_id:string})[]){
 if(!configured||!locations.length)return 'off';
 const selected=settings.filter(row=>row.enabled&&locations.includes(row.location_id));
 if(!selected.length)return 'off';
 const available=selected.filter(analysisAvailable).length;
 if(!available)return 'paused';
 return available===locations.length?'available':'partial';
}

export function analysisAvailable(setting:AnalysisSetting|null|undefined){
 return !!setting?.enabled&&setting.analysis_remaining>0&&new Date(setting.analysis_expires_at||'').getTime()>Date.now();
}
export function facialConfig(env:Partial<NodeJS.ProcessEnv>=process.env):FacialConfig|null{
 if(env.FACIAL_RECOGNITION_ENABLED!=='true'||env.FACIAL_PROVIDER!=='rekognition')return null;
 // A deployment variable alone cannot authorize production processing.
 const namespace=env.APP_ENV==='staging'?'gymindex-staging':env.APP_ENV==='development'&&!env.VERCEL?'gymindex-local':facialProductionRelease.enabled&&productionFacialCandidateReady(env)?facialProductionRelease.namespace:null;
 const target=env.NEXT_PUBLIC_SUPABASE_URL;
 if((namespace==='gymindex-local'&&target!=='http://127.0.0.1:54321')||(namespace==='gymindex-staging'&&(target!=='https://qvwxeownfajlfqtkrdtr.supabase.co'||env.APP_URL!=='https://staging.gymindex.app')))return null;
 if(!namespace||!/^\d{12}$/.test(env.REKOGNITION_ACCOUNT_ID||'')||!['eu-west-1','eu-central-1'].includes(env.REKOGNITION_REGION||'')||!env.REKOGNITION_ACCESS_KEY_ID||!env.REKOGNITION_SECRET_ACCESS_KEY||env.REKOGNITION_DATA_USE_OPT_OUT_CONFIRMED!=='true')return null;
 return{namespace,accountId:env.REKOGNITION_ACCOUNT_ID!,region:env.REKOGNITION_REGION!,accessKeyId:env.REKOGNITION_ACCESS_KEY_ID!,secretAccessKey:env.REKOGNITION_SECRET_ACCESS_KEY!};
}
