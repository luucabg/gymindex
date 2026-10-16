import {timingSafeEqual} from 'node:crypto';
import {systemClient} from '@/lib/db/system';
import {drainBilling} from '@/lib/payments/worker';
import {drainMail} from '@/lib/mail/worker';
import {mailConfig} from '@/lib/mail/delivery';
import {appOrigin} from '@/lib/auth/server';
export const maxDuration=60;
export const dynamic='force-dynamic';
export async function POST(request:Request){
 const headers={'Cache-Control':'private, no-store'},secret=process.env.CRON_SECRET;
 const supplied=Buffer.from(request.headers.get('authorization')||''),expected=Buffer.from(`Bearer ${secret||''}`);
 if(!secret||secret.length<32||supplied.length!==expected.length||!timingSafeEqual(supplied,expected))return Response.json({error:'unauthorized'},{status:401,headers});
 try{
  const db=systemClient(),mail=mailConfig(process.env);
  // Both queues have independent leases. Their time budgets must not add up.
  const [billing,delivery]=await Promise.all([drainBilling(db),mail?drainMail(db,mail,appOrigin()):Promise.resolve(null)]);
  return Response.json({billing,mail:delivery},{status:billing.error?503:200,headers});
 }catch{return Response.json({error:'billing_cycle_failed'},{status:500,headers});}
}
