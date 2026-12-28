import {timingSafeEqual} from 'node:crypto';
import {systemClient} from '@/lib/db/system';
import {storage,storageConfigured} from '@/lib/storage/runtime';
import {cleanupExpiredFiles} from '@/lib/storage/cleanup';
import {recordOperation} from '@/lib/operations';

export const maxDuration=60;
export const dynamic='force-dynamic';
export async function GET(request:Request){
 const headers={'Cache-Control':'private, no-store'};
 const secret=process.env.CRON_SECRET;
 const supplied=Buffer.from(request.headers.get('authorization')||'');
 const expected=Buffer.from(`Bearer ${secret||''}`);
 if(!secret||secret.length<32||supplied.length!==expected.length||!timingSafeEqual(supplied,expected))return Response.json({error:'unauthorized'},{status:401,headers});
 try{
  const db=systemClient();const purged=await db.rpc('purge_expired_biometric_consents');if(purged.error)throw new Error('consent_cleanup_failed');
  if(process.env.OBJECT_STORAGE_PROVIDER!=='r2'||!storageConfigured())return Response.json({error:'storage_not_configured'},{status:503,headers});
  const permits=await db.rpc('purge_expired_capture_permits');
  const result=await cleanupExpiredFiles(db,storage());
  if(permits.error)throw Error('capture_permit_cleanup_failed');
  await recordOperation(db,'files',result);
  return Response.json({...result,consentsRemoved:purged.data},{status:result.failed?503:200,headers});
 }
 catch{await recordOperation(systemClient(),'files',{processed:0,failed:1,error:'cleanup_failed'}).catch(()=>{});return Response.json({error:'cleanup_failed'},{status:500,headers});}
}
export const POST=GET;
