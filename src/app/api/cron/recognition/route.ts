import {timingSafeEqual} from 'node:crypto';
import {systemClient} from '@/lib/db/system';
import {storage,storageConfigured} from '@/lib/storage/runtime';
import {facialConfig} from '@/modules/recognition/config';
import {workRecognition} from '@/modules/recognition/worker';
import {recordOperation} from '@/lib/operations';
export const maxDuration=60;
export const dynamic='force-dynamic';
export async function GET(request:Request){
 const headers={'Cache-Control':'private, no-store'},secret=process.env.CRON_SECRET,supplied=Buffer.from(request.headers.get('authorization')||''),expected=Buffer.from(`Bearer ${secret||''}`);
 if(!secret||secret.length<32||supplied.length!==expected.length||!timingSafeEqual(supplied,expected))return Response.json({error:'unauthorized'},{status:401,headers});
 const config=facialConfig();if(!config||!storageConfigured())return Response.json({error:'recognition_disabled'},{status:503,headers});
 const db=systemClient();try{const run=await workRecognition(db,storage(),config);await recordOperation(db,'recognition',{processed:run.processed,failed:Number(run.failed)});return Response.json(run,{status:run.failed?503:200,headers});}
 catch{await recordOperation(db,'recognition',{processed:0,failed:1,error:'recognition_worker_failed'}).catch(()=>{});return Response.json({error:'recognition_worker_failed'},{status:503,headers});}
}
export const POST=GET;
