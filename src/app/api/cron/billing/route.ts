import {timingSafeEqual} from 'node:crypto';
import {systemClient} from '@/lib/db/system';
import {drainBilling} from '@/lib/payments/worker';
import {recordOperation} from '@/lib/operations';
export const maxDuration=60;
export const dynamic='force-dynamic';
export async function POST(request:Request){
 const headers={'Cache-Control':'private, no-store'},secret=process.env.CRON_SECRET;
 const supplied=Buffer.from(request.headers.get('authorization')||''),expected=Buffer.from(`Bearer ${secret||''}`);
 if(!secret||secret.length<32||supplied.length!==expected.length||!timingSafeEqual(supplied,expected))return Response.json({error:'unauthorized'},{status:401,headers});
 try{
  const db=systemClient();
  const billing=await drainBilling(db);
  // The mail scheduler owns its queue. Billing must not hide delivery failures
  // or create competing per-request mail budgets.
  const backlog=billing.busy?null:await recordOperation(db,'billing',billing);
  return Response.json({billing,backlog},{status:billing.error?503:200,headers});
 }catch{await recordOperation(systemClient(),'billing',{processed:0,failed:1,error:'billing_cycle_failed'}).catch(()=>{});return Response.json({error:'billing_cycle_failed'},{status:500,headers});}
}
