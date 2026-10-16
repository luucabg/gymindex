import type {SupabaseClient} from '@supabase/supabase-js';
import type {objectStore} from './store.ts';

// System maintenance only. Expiration is fixed by the database, never by a caller.
// Generated application types disallow direct writes; this service-role job is
// restricted here to marking expired objects after their bytes have been removed.
export async function cleanupExpiredFiles(db:SupabaseClient,store:ReturnType<typeof objectStore>){
 const cutoff=new Date().toISOString(),deadline=Date.now()+45000;
 const result=await db.from('stored_objects').select('id,staging_key,final_key').neq('status','deleted').lt('expires_at',cutoff).order('expires_at').order('id').limit(50);
 if(result.error)throw new Error('expired_files_query_failed');
 let removed=0;
 for(const file of result.data){
  if(Date.now()>=deadline)break;
  await store.remove(file.staging_key);
  if(file.final_key)await store.remove(file.final_key);
  const saved=await db.from('stored_objects').update({status:'deleted'}).eq('id',file.id).lt('expires_at',cutoff);
  if(saved.error)throw new Error('expired_files_update_failed');
  removed++;
 }
 return{removed,batchFull:result.data.length===50||removed<result.data.length};
}
