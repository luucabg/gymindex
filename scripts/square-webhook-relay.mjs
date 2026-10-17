// Expose only this route through an explicitly authorised temporary tunnel.
// No cookies, credential headers, redirects, UI, or arbitrary proxy targets.
import {createServer} from 'node:http';
if(!process.argv.includes('--allow-temporary-webhook'))throw new Error('Explicit temporary webhook authorisation required');
const server=createServer(async(req,res)=>{
 res.setHeader('Cache-Control','no-store');
 if(req.method!=='POST'||req.url!=='/api/square/webhook'){res.writeHead(404).end();return;}
 const signature=req.headers['x-square-hmacsha256-signature'];
 if(typeof signature!=='string'||signature.length>128){res.writeHead(400).end();return;}
 try{
  const chunks=[];let size=0;
  for await(const chunk of req){size+=chunk.length;if(size>256000){res.writeHead(413).end();return;}chunks.push(chunk);}
  const response=await fetch('http://127.0.0.1:3001/api/square/webhook',{method:'POST',headers:{'Content-Type':'application/json','x-square-hmacsha256-signature':signature},body:Buffer.concat(chunks),redirect:'error',signal:AbortSignal.timeout(15000)});
  res.writeHead(response.status).end();
  console.log(new Date().toISOString()+' Square webhook HTTP '+response.status);
 }catch{res.writeHead(503).end();}
});
server.requestTimeout=20000;server.headersTimeout=10000;server.maxConnections=20;
server.listen(3003,'127.0.0.1',()=>console.log('Webhook-only relay on 127.0.0.1:3003'));
