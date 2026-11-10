import type {SupabaseClient} from '@supabase/supabase-js';
import type {Database} from '../db/database.types.ts';
import type {objectStore} from './store.ts';

// Bounded work, resumable leases and idempotent deletes. Never log storage keys.
export async function cleanupExpiredFiles(db:SupabaseClient<Database>,store:Pick<ReturnType<typeof objectStore>,'remove'>){
 const deadline=Date.now()+40000;let processed=0,removed=0,failed=0;
 const expired=await db.rpc('expire_facial_capture_artifacts');
 if(expired.error)throw new Error('capture_expiry_failed');
 while(processed<200&&Date.now()<deadline-1000){
  const batch=await db.rpc('claim_expired_files',{p_limit:Math.min(10,200-processed)});
  if(batch.error)throw new Error('expired_files_query_failed');
  if(!batch.data?.length)break;
  for(const file of batch.data){
   // Remaining leases recover after 2 minutes if this invocation times out.
   if(Date.now()>=deadline-1000)break;
   let deleted=false;
   try{
    const signal=AbortSignal.timeout(Math.min(4000,deadline-Date.now()-500));
    await store.remove(file.staging_key,signal);
    if(file.final_key)await store.remove(file.final_key,signal);
    deleted=true;
   }catch{failed++;}
   const saved=await db.rpc('finish_expired_file',{p_id:file.id,p_lease:file.lease,p_removed:deleted});
   if(saved.error||!saved.data)throw new Error('expired_files_update_failed');
   processed++;if(deleted)removed++;
  }
 }
 const backlog=await db.rpc('operation_backlog',{p_task:'files'});
 if(backlog.error)throw new Error('expired_files_metrics_failed');
 const {pending,oldest_at}=backlog.data as {pending:number;oldest_at:string|null};
 return{processed,removed,failed,pending,oldestExpiredAt:oldest_at,batchFull:pending>0};
}
