import test from 'node:test';
import assert from 'node:assert/strict';
import {SquareClient,squareIdentity,squareOAuthToken,squareOAuthUrl} from '../src/lib/payments/square-sandbox.ts';
import {squareConfigured} from '../src/lib/payments/square-config.ts';
import {liveSquareCandidateReady,squareLiveRelease} from '../src/lib/payments/square-environment.ts';

// Synthetic transports only. No real seller, card or banking operation is used.
const candidate:NodeJS.ProcessEnv={NODE_ENV:'test',APP_ENV:'production',VERCEL:'1',VERCEL_ENV:'production',VERCEL_PROJECT_ID:'prj_Vse8PqnZWSGmMLObqK2HXEKFYjoa',APP_URL:'https://gymindex.app',NEXT_PUBLIC_SUPABASE_URL:'https://wittvlzhyhxenabconnd.supabase.co',TUITION_PAYMENTS_PROVIDER:'square_live',SQUARE_APPLICATION_ID:'sq0idp-zD8lSM3HYbNX-vwjhSoRQw',SQUARE_APPLICATION_SECRET:'synthetic',SQUARE_ENCRYPTION_KEY:'a'.repeat(64),SQUARE_WEBHOOK_SIGNATURE_KEY:'synthetic',SQUARE_WEBHOOK_URL:'https://gymindex.app/api/square/webhook',SUPABASE_SECRET_KEY:'synthetic',CRON_SECRET:'s'.repeat(40)};

test('Square real preparation cannot activate payments through deployment variables',()=>{
 assert.equal(liveSquareCandidateReady(candidate),true);
 assert.equal(squareLiveRelease.enabled,false);
 assert.equal(squareConfigured(candidate),false);
 for(const patch of [{APP_ENV:'staging'},{VERCEL_ENV:'preview'},{VERCEL_PROJECT_ID:'other'},{NEXT_PUBLIC_SUPABASE_URL:'https://qvwxeownfajlfqtkrdtr.supabase.co'},{SQUARE_APPLICATION_ID:'sandbox-sq0idb-test'},{SQUARE_APPLICATION_ID:'sq0idp-other'},{SQUARE_WEBHOOK_URL:'https://other.test/api/square/webhook'},{SQUARE_ENCRYPTION_KEY:'invalid'},{CRON_SECRET:''}])assert.equal(liveSquareCandidateReady({...candidate,...patch}),false);
});

test('Square production client pins its API and checks processing capability before financial writes',async()=>{
 const requests:{url:string;method:string;body?:Record<string,unknown>}[]=[];
 let capable=false,merchant='merchant',location='location';
 const transport:typeof fetch=async(input,init)=>{
  const url=String(input),method=init?.method||'GET';requests.push({url,method,body:init?.body?JSON.parse(String(init.body)):undefined});
  if(url.includes('/merchants/'))return Response.json({merchant:{id:merchant,country:'ES',status:'ACTIVE'}});
  if(url.includes('/locations/'))return Response.json({location:{id:location,merchant_id:'merchant',country:'ES',currency:'EUR',status:'ACTIVE',capabilities:capable?['CREDIT_CARD_PROCESSING']:[]}});
  return Response.json({customer:{id:'customer',reference_id:'contract'}});
 };
 const config={environment:'live' as const,appEnv:'production' as const,applicationId:candidate.SQUARE_APPLICATION_ID!,merchantId:'merchant',locationId:'location',token:'synthetic'};
 await assert.rejects(new SquareClient(config,transport).createCustomer('operation','contract','Synthetic','payer@example.org'),/square_location_mismatch/);
 assert.equal(requests.some(r=>r.method!=='GET'),false);
 capable=true;await new SquareClient(config,transport).createCustomer('operation','contract','Synthetic','payer@example.org');
 assert.ok(requests.every(r=>r.url.startsWith('https://connect.squareup.com/')));
 const body=requests.find(r=>r.url.endsWith('/customers'))?.body;assert.equal(body?.reference_id,'contract');
 merchant='other';await assert.rejects(new SquareClient(config,transport).verifyMerchant(),/square_merchant_mismatch/);
 merchant='merchant';location='other';await assert.rejects(new SquareClient(config,transport).verifyMerchant(),/square_location_mismatch/);
 for(const patch of [{environment:'sandbox' as const},{appEnv:'development' as const},{applicationId:'sandbox-test'}])assert.throws(()=>new SquareClient({...config,...patch},transport),/square_environment_mismatch/);
});

test('Square OAuth real mode uses explicit endpoints, HTTPS and capability-checked locations',async()=>{
 const app=candidate.SQUARE_APPLICATION_ID!,redirect='https://gymindex.app/api/square/oauth/callback';
 const url=squareOAuthUrl(app,'a'.repeat(64),redirect,'live');assert.equal(new URL(url).origin,'https://connect.squareup.com');
 assert.throws(()=>squareOAuthUrl(app,'a'.repeat(64),'http://localhost:3000/callback','live'),/invalid_square_oauth/);
 assert.throws(()=>squareOAuthUrl('sandbox-test','a'.repeat(64),redirect,'live'),/square_environment_mismatch/);
 const paths:string[]=[];
 const transport:typeof fetch=async(input)=>{
  paths.push(String(input));const path=new URL(String(input)).pathname;
  if(path==='/oauth2/token')return Response.json({merchant_id:'merchant',access_token:'synthetic',refresh_token:'synthetic-refresh',expires_at:'2030-01-01'});
  if(path==='/oauth2/token/status')return Response.json({client_id:app,merchant_id:'merchant',scopes:['MERCHANT_PROFILE_READ','CUSTOMERS_READ','CUSTOMERS_WRITE','ORDERS_READ','ORDERS_WRITE','PAYMENTS_READ','PAYMENTS_WRITE','ITEMS_READ','ITEMS_WRITE','INVOICES_READ','INVOICES_WRITE','SUBSCRIPTIONS_READ','SUBSCRIPTIONS_WRITE','DISPUTES_READ']});
  if(path==='/v2/merchants/merchant')return Response.json({merchant:{id:'merchant',country:'ES',status:'ACTIVE'}});
  return Response.json({locations:[{id:'ready',merchant_id:'merchant',country:'ES',currency:'EUR',status:'ACTIVE',capabilities:['CREDIT_CARD_PROCESSING']},{id:'not-ready',merchant_id:'merchant',country:'ES',currency:'EUR',status:'ACTIVE',capabilities:[]}]});
 };
 await squareOAuthToken(app,'synthetic',{refreshToken:'synthetic'},transport,'live');
 const identity=await squareIdentity(app,'merchant','synthetic',transport,'live');assert.deepEqual(identity.locations.map(l=>l.id),['ready']);
 assert.ok(paths.every(path=>path.startsWith('https://connect.squareup.com/')));
});
