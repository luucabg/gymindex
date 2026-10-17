import {systemClient} from '@/lib/db/system';
import {verifyMailEvent} from '@/lib/mail/webhook';
import {mailEventEnvironment} from '@/lib/mail/delivery';

export async function POST(request:Request){
 const headers={'Cache-Control':'no-store'},secret=process.env.RESEND_WEBHOOK_SECRET;
 if(!secret)return Response.json({error:'not_configured'},{status:503,headers});
 if(Number(request.headers.get('content-length'))>65536)return new Response(null,{status:413,headers});
 // Bound chunked requests as well as Content-Length requests.
 const reader=request.body?.getReader();if(!reader)return new Response(null,{status:400,headers});
 const chunks:Uint8Array[]=[];let size=0;
 while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>65536){await reader.cancel();return new Response(null,{status:413,headers});}chunks.push(value);}
 let event;
 try{event=verifyMailEvent(Buffer.concat(chunks).toString('utf8'),request.headers,secret,mailEventEnvironment(process.env));}
 catch{return Response.json({error:'invalid_event'},{status:400,headers});}
 if(event){
  const result=await systemClient().rpc('record_email_event',event);
  if(result.error)return Response.json({error:'event_not_saved'},{status:503,headers});
 }
 return Response.json({received:true},{headers});
}
