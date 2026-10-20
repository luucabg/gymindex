// Loopback-only diagnostic. A native loader warning is not a passing app test.
import http from 'node:http';
import {mkdirSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {webkit} from '@playwright/test';

let entered,release,apiHits=0;
const started=new Promise(resolve=>{entered=resolve;});
const released=new Promise(resolve=>{release=resolve;});
const server=http.createServer(async(req,res)=>{
 if(req.url==='/replacement'){entered();await released;}
 const api=req.url.startsWith('/api/');if(api)apiHits++;
 res.setHeader('Content-Type',api?'application/json':'text/html');
 res.end(api?'[]':'<!doctype html><title>Local network diagnostic</title><body>Local diagnostic</body>');
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const origin=`http://127.0.0.1:${server.address().port}`,browser=await webkit.launch(),cells=[];
try{
 for(const navigate of [false,true]){
  const page=await browser.newPage(),errors=[];
  page.on('pageerror',error=>errors.push({message:error.message,stack:error.stack}));
  await page.goto(`${origin}/initial`);
  const previous=await page.evaluateHandle(()=>{
   const events=[],windowErrors=[];
   addEventListener('beforeunload',()=>events.push('beforeunload'));
   addEventListener('pagehide',()=>events.push('pagehide'));
   addEventListener('error',e=>windowErrors.push(e.message));
   addEventListener('unhandledrejection',e=>windowErrors.push(String(e.reason)));
   return {run:async()=>{
    let outcome;
    try{outcome={status:(await fetch('/api/schedule/tasks',{cache:'no-store',signal:new AbortController().signal})).status};}
    catch(e){outcome={caught:e.name,message:e.message};}
    return {outcome,events,windowErrors};
   }};
  });
  const before=apiHits,navigation=navigate?page.goto(`${origin}/replacement`):null;
  if(navigate)await started;
  const observation=await previous.evaluate(o=>o.run());
  if(navigate){release();await navigation;}
  cells.push({navigate,...observation,apiHits:apiHits-before,errors});
  await page.close();
 }
 assert.equal(cells[0].outcome.status,200);assert.equal(cells[0].apiHits,1);
 assert.deepEqual(cells[0].errors,[]);
 for(const cell of cells)assert.deepEqual(cell.windowErrors,[]);
 const reproduced=cells[1].apiHits===0&&cells[1].outcome.caught==='TypeError'&&cells[1].errors.some(e=>e.message.includes('due to access control checks.'));
 const report={node:process.version,browser:browser.version(),outcome:reproduced?'native-loader-warning-reproduced':'target-not-reproduced',cells};
 mkdirSync('.local/pwa-network',{recursive:true});
 writeFileSync('.local/pwa-network/engine-diagnostic.json',JSON.stringify(report,null,2));
 console.log(JSON.stringify(report,null,2));
 if(process.argv.includes('--expect-clean'))assert.deepEqual(cells[1].errors,[]);
}finally{release();await browser.close();server.closeAllConnections();await new Promise(resolve=>server.close(resolve));}
