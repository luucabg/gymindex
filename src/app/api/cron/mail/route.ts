import {timingSafeEqual} from 'node:crypto';
import {systemClient} from '@/lib/db/system';
import {appOrigin} from '@/lib/auth/server';
import {mailConfig} from '@/lib/mail/delivery';
import {drainMail} from '@/lib/mail/worker';

export const maxDuration=60;
export const dynamic='force-dynamic';
export async function POST(request:Request){
 const headers={'Cache-Control':'private, no-store'},secret=process.env.CRON_SECRET;
 const supplied=Buffer.from(request.headers.get('authorization')||''),expected=Buffer.from(`Bearer ${secret||''}`);
 if(!secret||secret.length<32||supplied.length!==expected.length||!timingSafeEqual(supplied,expected))return Response.json({error:'unauthorized'},{status:401,headers});
 const config=mailConfig(process.env);
 if(!config||config.provider!=='resend')return Response.json({error:'mail_not_configured'},{status:503,headers});
 try{return Response.json(await drainMail(systemClient(),config,appOrigin()),{headers});}
 catch{return Response.json({error:'mail_processing_failed'},{status:500,headers});}
}
