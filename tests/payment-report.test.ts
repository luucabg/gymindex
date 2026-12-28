import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createClient} from '@supabase/supabase-js';
import type {Database} from '../src/lib/db/database.types';
import {paymentExportRows} from '../src/lib/payments/report.ts';

const range={p_org:'synthetic',p_from:'2026-01-01',p_to:'2026-01-31',p_location:null};

// Use the installed SDK against a synthetic, row-capped PostgREST response.
function reportClient(total:number,cap=1000,omitCount=false){
 return createClient<Database>('http://127.0.0.1:54321','local-test',{
  auth:{persistSession:false},
  global:{fetch:async(_url,init)=>{
   const exact=new Headers(init?.headers).get('Prefer')?.includes('count=exact');
   const size=Math.min(total,cap);
   const contentRange=(size?'0-'+(size-1):'*')+'/'+(exact&&!omitCount?total:'*');
   const data=Array.from({length:size},()=>({paid_at:'2026-01-28',amount:500,currency:'EUR',method:'cash',reference:''}));
   return Response.json(data,{status:size<total?206:200,headers:{'Content-Range':contentRange}});
  }},
 });
}

test('payment export accepts empty and exactly full reports',async()=>{
 for(const size of [0,1,1000])assert.equal((await paymentExportRows(reportClient(size),range))?.length,size);
});
test('payment export distinguishes a full report from a truncated response',async()=>{
 assert.equal(await paymentExportRows(reportClient(1001),range),null);
 assert.equal(await paymentExportRows(reportClient(1001,2000),range),null);
 assert.equal(await paymentExportRows(reportClient(280,250),range),null);
 await assert.rejects(paymentExportRows(reportClient(1,1000,true),range),/query_failed/);
});
