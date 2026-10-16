import {createHmac,timingSafeEqual} from 'node:crypto';

// Preparation only: no application route enables this adapter until a dedicated
// merchant sandbox has passed the documented acceptance journey.
const origin='https://connect.squareupsandbox.com';
const version='2026-09-16';
export type SquareSandboxConfig={environment:'sandbox';appEnv:'development';applicationId:string;merchantId:string;locationId:string;token:string};
export class SquareSandbox {
 private config:SquareSandboxConfig;
 private transport:typeof fetch;
 constructor(config:SquareSandboxConfig,transport:typeof fetch=fetch){
  if(config.environment!=='sandbox'||config.appEnv!=='development'||!config.applicationId.startsWith('sandbox-')||!config.merchantId||!config.locationId||!config.token)throw new Error('square_sandbox_required');
  this.config=config;this.transport=transport;
 }
 private async request(path:string,method='GET',body?:unknown){
  const response=await this.transport(`${origin}${path}`,{method,headers:{Authorization:`Bearer ${this.config.token}`,'Square-Version':version,'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(15000)});
  if(!response.ok)throw new Error(response.status===401||response.status===403?'square_connection_revoked':response.status===429?'square_rate_limited':'square_unavailable');
  const value=await response.json();if(value.errors?.length)throw new Error('square_request_rejected');return value;
 }
 async verifyMerchant(){
  const result=await this.request(`/v2/merchants/${encodeURIComponent(this.config.merchantId)}`);
  if(result.merchant?.id!==this.config.merchantId||!['ES','IE'].includes(result.merchant.country)||result.merchant.status!=='ACTIVE')throw new Error('square_merchant_mismatch');
  const location=await this.request(`/v2/locations/${encodeURIComponent(this.config.locationId)}`);
  if(location.location?.merchant_id!==this.config.merchantId||location.location?.currency!=='EUR'||location.location?.status!=='ACTIVE')throw new Error('square_location_mismatch');
 }
 async createPaymentLink(offer:{operation:string;contract:string;amount:number;name:string;variation?:string;returnUrl:string}){
  if(!Number.isSafeInteger(offer.amount)||offer.amount<100||offer.amount>10000000||!/^https?:\/\//.test(offer.returnUrl)||!offer.operation||!offer.contract)throw new Error('invalid_offer');
  await this.verifyMerchant();
  return this.request('/v2/online-checkout/payment-links','POST',{idempotency_key:offer.operation,order:{location_id:this.config.locationId,reference_id:offer.contract,line_items:[{name:offer.name,quantity:'1',base_price_money:{amount:offer.amount,currency:'EUR'}}]},checkout_options:{redirect_url:offer.returnUrl,...(offer.variation?{subscription_plan_id:offer.variation}:{})}});
 }
 async subscription(id:string){await this.verifyMerchant();const result=await this.request(`/v2/subscriptions/${encodeURIComponent(id)}`);if(result.subscription?.location_id!==this.config.locationId)throw new Error('square_subscription_scope');return result.subscription;}
 async invoices(cursor?:string){await this.verifyMerchant();return this.request(`/v2/invoices?${new URLSearchParams({location_id:this.config.locationId,limit:'100',...(cursor?{cursor}:{})})}`);}
 async cancelAtPeriodEnd(id:string){await this.subscription(id);return this.request(`/v2/subscriptions/${encodeURIComponent(id)}/cancel`,'POST',{});}
 async replaceCard(id:string,cardId:string){if(!cardId.startsWith('ccof:'))throw new Error('square_tokenized_card_required');const subscription=await this.subscription(id);return this.request(`/v2/subscriptions/${encodeURIComponent(id)}`,'PUT',{subscription:{version:subscription.version,card_id:cardId}});}
 async revokeLink(id:string){await this.verifyMerchant();return this.request(`/v2/online-checkout/payment-links/${encodeURIComponent(id)}`,'DELETE');}
}
export function squareOAuthUrl(applicationId:string,state:string,redirectUri:string){
 if(!applicationId.startsWith('sandbox-')||!/^[a-f0-9]{64}$/.test(state)||!redirectUri.startsWith('http'))throw new Error('invalid_square_oauth');
 return `${origin}/oauth2/authorize?${new URLSearchParams({client_id:applicationId,scope:'MERCHANT_PROFILE_READ CUSTOMERS_READ CUSTOMERS_WRITE ORDERS_READ ORDERS_WRITE PAYMENTS_READ PAYMENTS_WRITE ITEMS_READ ITEMS_WRITE INVOICES_READ INVOICES_WRITE SUBSCRIPTIONS_READ SUBSCRIPTIONS_WRITE',state,redirect_uri:redirectUri,session:'false'})}`;
}
export async function squareOAuthToken(applicationId:string,secret:string,grant:{code:string;redirectUri:string}|{refreshToken:string},transport:typeof fetch=fetch){
 if(!applicationId.startsWith('sandbox-')||!secret)throw new Error('square_sandbox_required');
 const response=await transport(`${origin}/oauth2/token`,{method:'POST',headers:{'Square-Version':version,'Content-Type':'application/json'},body:JSON.stringify({client_id:applicationId,client_secret:secret,...('code'in grant?{grant_type:'authorization_code',code:grant.code,redirect_uri:grant.redirectUri}:{grant_type:'refresh_token',refresh_token:grant.refreshToken})}),signal:AbortSignal.timeout(15000)});
 if(!response.ok)throw new Error('square_oauth_failed');const result=await response.json();if(!result.merchant_id||!result.access_token||!result.refresh_token||!result.expires_at)throw new Error('invalid_square_oauth_response');return result;
}
export function verifySquareSignature(raw:Buffer,signature:string,key:string,notificationUrl:string){
 if(!key||!notificationUrl.startsWith('https://'))return false;
 const expected=createHmac('sha256',key).update(notificationUrl).update(raw).digest(),actual=Buffer.from(signature,'base64');
 return actual.length===expected.length&&timingSafeEqual(actual,expected);
}
