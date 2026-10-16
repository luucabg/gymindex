import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHmac} from 'node:crypto';
import {SquareSandbox,squareOAuthUrl,squareOAuthToken,verifySquareSignature} from '../src/lib/payments/square-sandbox.ts';
// Synthetic HTTP contracts only. These tests do not prove Square acceptance or banking behaviour.
test('Square synthetic contract: sandbox host, merchant scope, checkout variation and stable idempotency',async()=>{
 const requests:{url:string;body?:Record<string,unknown>}[]=[];
 const transport:typeof fetch=async(input,init)=>{const url=String(input);requests.push({url,body:init?.body?JSON.parse(String(init.body)):undefined});return Response.json(url.includes('/merchants/')?{merchant:{id:'merchant-test',country:'IE',status:'ACTIVE'}}:url.includes('/locations/')?{location:{merchant_id:'merchant-test',currency:'EUR',status:'ACTIVE'}}:{payment_link:{id:'synthetic-link'}});};
 const config={environment:'sandbox' as const,appEnv:'development' as const,applicationId:'sandbox-test',merchantId:'merchant-test',locationId:'location-test',token:'synthetic-token'};
 const square=new SquareSandbox(config,transport);for(let i=0;i<2;i++)await square.createPaymentLink({operation:'stable-operation',contract:'contract-test',amount:12000,name:'BJJ',variation:'variation-test',returnUrl:'http://127.0.0.1:3001/es/pay'});
 assert.ok(requests.every(r=>r.url.startsWith('https://connect.squareupsandbox.com/')));const checkouts=requests.filter(r=>r.url.endsWith('/payment-links'));assert.deepEqual(checkouts[0].body,checkouts[1].body);assert.equal(checkouts[0].body?.idempotency_key,'stable-operation');assert.deepEqual(checkouts[0].body?.checkout_options,{redirect_url:'http://127.0.0.1:3001/es/pay',subscription_plan_id:'variation-test'});
 await assert.rejects(new SquareSandbox(config,async()=>Response.json({merchant:{id:'other'}})).verifyMerchant(),/merchant_mismatch/);
 await assert.rejects(new SquareSandbox(config,async()=>new Response('',{status:401})).verifyMerchant(),/connection_revoked/);
 assert.throws(()=>new SquareSandbox({...config,applicationId:'production'}),/sandbox_required/);
});
test('Square synthetic OAuth refresh and authentic raw-body signature; no body reserialization',async()=>{
 const url=squareOAuthUrl('sandbox-app','a'.repeat(64),'http://127.0.0.1:3001/api/square/oauth');assert.equal(new URL(url).hostname,'connect.squareupsandbox.com');assert.equal(new URL(url).searchParams.get('state'),'a'.repeat(64));
 let payload:Record<string,string>={};await squareOAuthToken('sandbox-app','synthetic-secret',{refreshToken:'synthetic-refresh'},async(_url,init)=>{payload=JSON.parse(String(init?.body));return Response.json({merchant_id:'m',access_token:'test',refresh_token:'rotated-test',expires_at:'2030-01-01'});});assert.equal(payload.grant_type,'refresh_token');assert.equal(payload.refresh_token,'synthetic-refresh');
 const raw=Buffer.from('{ "event_id": "synthetic" }'),notification='https://example.test/api/square/webhook',key='synthetic-key',signature=createHmac('sha256',key).update(notification).update(raw).digest('base64');
 assert.equal(verifySquareSignature(raw,signature,key,notification),true);assert.equal(verifySquareSignature(Buffer.from('{}'),signature,key,notification),false);assert.equal(verifySquareSignature(raw,signature,key,notification+'/'),false);assert.equal(verifySquareSignature(raw,'x',key,notification),false);
});
