import {NextRequest,NextResponse} from 'next/server';
import {systemClient} from '@/lib/db/system';
import {boundedBody} from '@/lib/storage/validation';
import {verifySquareSignature} from '@/lib/payments/square-sandbox';
import {squareConfigured} from '@/lib/payments/square-config';
import {squareEventEnvelope} from '@/lib/payments/square-evidence';
export const dynamic='force-dynamic';
export async function POST(request:NextRequest){
 if(!squareConfigured())return new NextResponse(null,{status:503});
 try{
  const raw=await boundedBody(request.body,256000);
  if(!verifySquareSignature(raw,request.headers.get('x-square-hmacsha256-signature')||'',process.env.SQUARE_WEBHOOK_SIGNATURE_KEY||'',process.env.SQUARE_WEBHOOK_URL||''))return new NextResponse(null,{status:400});
  const event=squareEventEnvelope(JSON.parse(raw.toString('utf8')));if(!event)return new NextResponse(null,{status:204});
  const saved=await systemClient().rpc('ingest_square_event',{p_merchant:event.merchant,p_event:event.event,p_type:event.type,p_object:event.object});
  if(saved.error)return new NextResponse(null,{status:503});
  return NextResponse.json({received:true},{headers:{'Cache-Control':'no-store'}});
 }catch{return new NextResponse(null,{status:400});}
}
