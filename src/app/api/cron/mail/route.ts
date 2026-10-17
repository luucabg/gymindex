import {timingSafeEqual} from 'node:crypto';
import {systemClient} from '@/lib/db/system';
import {appOrigin} from '@/lib/auth/server';
import {mailConfig} from '@/lib/mail/delivery';
import {drainMail} from '@/lib/mail/worker';
import {recordOperation} from '@/lib/operations';

export const maxDuration=60;
export const dynamic='force-dynamic';
export async function POST(request:Request){
 const headers={'Cache-Control':'private, no-store'},secret=process.env.CRON_SECRET;
 const supplied=Buffer.from(request.headers.get('authorization')||''),expected=Buffer.from(`Bearer ${secret||''}`);
 if(!secret||secret.length<32||supplied.length!==expected.length||!timingSafeEqual(supplied,expected))return Response.json({error:'unauthorized'},{status:401,headers});
 const config=mailConfig(process.env);
 if(!config)return Response.json({error:'mail_not_configured'},{status:503,headers});
 try{const db=systemClient(),result=await drainMail(db,config,appOrigin(),undefined,30);const backlog=await recordOperation(db,'mail',result);return Response.json({...result,backlog},{status:result.failed?503:200,headers});}
 catch{await recordOperation(systemClient(),'mail',{processed:0,failed:1,error:'mail_processing_failed'}).catch(()=>{});return Response.json({error:'mail_processing_failed'},{status:500,headers});}
}
