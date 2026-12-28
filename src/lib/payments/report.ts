import type {SupabaseClient} from '@supabase/supabase-js';
import type {Database} from '../db/database.types';

type ExportArgs=Database['public']['Functions']['export_payments']['Args'];

export async function paymentExportRows(db:SupabaseClient<Database>,args:ExportArgs) {
 // SQL returns at most 1,001 rows. The Data API can cap the body at 1,000
 // or fewer, so length alone cannot establish that the CSV is complete.
 const {data,count,error}=await db.rpc('export_payments',args,{count:'exact'});
 if(error||!data||count===null||!Number.isSafeInteger(count)||count<0)throw new Error('query_failed');
 return count>1000||data.length!==count?null:data;
}
