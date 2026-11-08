'use server';
import {requireUser} from '@/lib/auth/server';
import {systemClient} from '@/lib/db/system';
import {isLocale} from '@/content/public-site';
import {parseAmount} from '@/lib/payments/money';
import {squareConfigured} from '@/lib/payments/square-config';
import {runStudentPrice,type PricePhase} from '@/lib/payments/student-price';
import {uuid} from '@/lib/auth/api';

export type PriceChange={id:string;amount:number;base_amount:number;starts_on:string;ends_on:string|null;status:string;confirmed_at:string|null;error_code:string|null};
export type PriceSummary={contract:string;provider:string;base_amount:number;current_amount:number;next_amount:number;next_on:string;today:string;status:string;renews:boolean;cancellation:string|null;subscription:string|null;changes:PriceChange[]};
export type PriceQuote={id:string;amount:number;base_amount:number;starts_on:string;ends_on:string|null;phases:PricePhase[];restores_on:string|null;provider:string;expires_at:string};
export type PriceRequest={locale:string;action:'quote'|'confirm'|'cancel'|'status';contract:string;id:string;amount?:string;lastDay?:string;agreed?:boolean};
export type PriceResult={error?:string;quote?:PriceQuote;summary?:PriceSummary};

export async function studentPriceAction(request:PriceRequest):Promise<PriceResult>{
 const locale=isLocale(request.locale)?request.locale:'es';
 const {db}=await requireUser(locale);
 try{
  if(!uuid(request.contract)||!uuid(request.id)||!['quote','confirm','cancel','status'].includes(request.action))throw new Error('invalid_individual_price');
  const read=await db.rpc('student_price_summary',{p_contract:request.contract});
  if(read.error)throw read.error;
  const summary=read.data as unknown as PriceSummary;
  if(summary.provider==='square'&&!squareConfigured())throw new Error('square_not_configured');
  if(request.action==='quote'){
   const quoted=await db.rpc('quote_student_price',{p_id:request.id,p_contract:request.contract,p_amount:parseAmount(request.amount||''),p_last_day:request.lastDay||undefined});
   if(quoted.error)throw quoted.error;return{quote:quoted.data as unknown as PriceQuote};
  }
  const row=await db.from('student_price_changes').select('contract_id').eq('id',request.id).eq('contract_id',request.contract).maybeSingle();
  if(row.error||!row.data)throw new Error('access_denied');
  if(request.action!=='status'){
   const saved=request.action==='confirm'?await db.rpc('confirm_student_price',{p_id:request.id,p_agreed:request.agreed===true}):await db.rpc('cancel_student_price',{p_id:request.id});
   if(saved.error)throw saved.error;
  }
  if(summary.provider==='square')await runStudentPrice(systemClient(),request.id);
  const refreshed=await db.rpc('student_price_summary',{p_contract:request.contract});
  if(refreshed.error)throw refreshed.error;return{summary:refreshed.data as unknown as PriceSummary};
 }catch(error){
  const code=error&&typeof error==='object'&&'message'in error?String(error.message):'';
  const allowed=['access_denied','trial_expired','price_quote_expired','price_agreement_required','price_change_pending','price_change_scheduled','price_invoice_already_issued','price_change_unavailable','price_change_already_started','square_not_configured','square_not_connected','square_checkout_incomplete','invalid_individual_price','price_duration_too_long','idempotency_conflict'];
  return{error:code.includes('invalid_amount')?'invalid_individual_price':allowed.find(e=>code.includes(e))||'price_confirmation_pending'};
 }
}
