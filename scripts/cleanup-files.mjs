import {createClient} from '@supabase/supabase-js';
import {objectStore} from '../src/lib/storage/store.ts';
try{process.loadEnvFile('.env.local');}catch{}
if(process.env.APP_ENV!=='development')throw new Error('Development environment required');
if(!process.env.NEXT_PUBLIC_SUPABASE_URL||!process.env.SUPABASE_SECRET_KEY)throw new Error('System integration not configured');
const db=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.SUPABASE_SECRET_KEY,{auth:{persistSession:false,autoRefreshToken:false}});
const provider=process.env.OBJECT_STORAGE_PROVIDER;
if(!['local','r2'].includes(provider))throw new Error('Storage not configured');
const store=objectStore(provider==='local'?{provider,root:process.env.LOCAL_UPLOAD_DIR||'.local-data/uploads'}:{provider,endpoint:process.env.R2_ENDPOINT||'',bucket:process.env.R2_BUCKET_NAME||'',accessKeyId:process.env.R2_ACCESS_KEY_ID||'',secretAccessKey:process.env.R2_SECRET_ACCESS_KEY||''});
const result=await db.from('stored_objects').select('*').neq('status','deleted').lt('expires_at',new Date().toISOString()).limit(50);
if(result.error)throw new Error('Could not load expired reservations');let removed=0;
for(const file of result.data){
 await store.remove(file.staging_key);if(file.final_key)await store.remove(file.final_key);
 const saved=await db.from('stored_objects').update({status:'deleted'}).eq('id',file.id).lt('expires_at',new Date().toISOString());
 if(saved.error)throw new Error('Could not record deletion');removed++;
}
console.log(`Expired private objects removed: ${removed}. Attendance records were preserved.`);
