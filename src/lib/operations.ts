import type {SupabaseClient} from '@supabase/supabase-js';
import type {Database} from './db/database.types.ts';

// Aggregates only. No credentials, payloads or personal data enter diagnostics.
export async function recordOperation(db:SupabaseClient<Database>,task:'files'|'mail'|'billing'|'recognition',result:{processed:number;failed:number;error?:string|null}){
 const saved=await db.rpc('record_operation',{p_task:task,p_processed:result.processed,p_failed:result.failed,p_error:result.error||(result.failed?'tasks_failed':null)});
 if(saved.error)throw new Error('operation_metrics_failed');
 const backlog=await db.rpc('operation_backlog',{p_task:task});
 if(backlog.error)throw new Error('operation_metrics_failed');
 return backlog.data;
}
