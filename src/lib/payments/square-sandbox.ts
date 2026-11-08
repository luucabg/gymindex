import {createHash,createHmac,timingSafeEqual} from 'node:crypto';
import {assertSquareApplication,squareEndpoints,type SquareEnvironment} from './square-environment.ts';

const version='2026-09-16';
export const squareScopes=['MERCHANT_PROFILE_READ','CUSTOMERS_READ','CUSTOMERS_WRITE','ORDERS_READ','ORDERS_WRITE','PAYMENTS_READ','PAYMENTS_WRITE','ITEMS_READ','ITEMS_WRITE','INVOICES_READ','INVOICES_WRITE','SUBSCRIPTIONS_READ','SUBSCRIPTIONS_WRITE','DISPUTES_READ'];
export const squareIdempotency=(operation:string,step:string)=>createHash('sha256').update(operation+':'+step).digest('hex').slice(0,40);
export function squareDeadlineTransport(deadline:number,transport:typeof fetch=fetch):typeof fetch{
 return async(input,init)=>{
  const remaining=Math.floor(deadline-Date.now());if(remaining<=0)throw new Error('square_time_budget_exhausted');
  const limit=AbortSignal.timeout(remaining);
  try{return await transport(input,{...init,signal:init?.signal?AbortSignal.any([init.signal,limit]):limit});}
  catch(error){if(limit.aborted)throw new Error('square_time_budget_exhausted');throw error;}
 };
}
async function squareRequest(token:string,path:string,method='GET',body?:unknown,transport:typeof fetch=fetch,environment:SquareEnvironment='sandbox'){
 const response=await transport(`${squareEndpoints[environment].api}${path}`,{method,headers:{Authorization:`Bearer ${token}`,'Square-Version':version,'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(10000)});
 if(!response.ok){
  const failure=await response.json().catch(()=>null),code=failure?.errors?.[0]?.code;
  if(['GENERIC_DECLINE','INSUFFICIENT_FUNDS','CARD_DECLINED_VERIFICATION_REQUIRED'].includes(code))throw new Error('square_card_declined');
  // Only a bounded provider error identifier is retained, never its detail or body.
  throw new Error(response.status===401?'square_connection_revoked':response.status===429?'square_rate_limited':typeof code==='string'&&/^[A-Z_]{2,60}$/.test(code)?'square_'+code.toLowerCase():'square_unavailable');
 }
 const value=await response.json();if(value.errors?.length)throw new Error('square_request_rejected');return value;
}
export type SquareSandboxConfig={environment:'sandbox';appEnv:'development';applicationId:string;merchantId:string;locationId:string;token:string};
export type SquareClientConfig=Omit<SquareSandboxConfig,'environment'|'appEnv'>&{environment:SquareEnvironment;appEnv:'development'|'production'};
export class SquareClient {
 private config:SquareClientConfig;
 private transport:typeof fetch;
 private verified?:Promise<void>;
 constructor(config:SquareClientConfig,transport:typeof fetch=fetch){
  assertSquareApplication(config.applicationId,config.environment);
  if(config.appEnv!==(config.environment==='live'?'production':'development')||!config.merchantId||!config.locationId||!config.token)throw new Error('square_environment_mismatch');
  this.config=config;this.transport=transport;
 }
 get environment(){return this.config.environment;}
 private async request(path:string,method='GET',body?:unknown){
  if(this.environment==='live'&&method!=='GET')await this.verifyMerchant();
  return squareRequest(this.config.token,path,method,body,this.transport,this.environment);
 }
 async verifyMerchant(){
  this.verified??=this.checkMerchant();return this.verified;
 }
 private async checkMerchant(){
  const result=await this.request(`/v2/merchants/${encodeURIComponent(this.config.merchantId)}`);
  if(result.merchant?.id!==this.config.merchantId||!['ES','IE'].includes(result.merchant.country)||result.merchant.status!=='ACTIVE')throw new Error('square_merchant_mismatch');
  const location=await this.request(`/v2/locations/${encodeURIComponent(this.config.locationId)}`);
  if(location.location?.merchant_id!==this.config.merchantId||location.location?.currency!=='EUR'||location.location?.status!=='ACTIVE'||this.environment==='live'&&(location.location?.id!==this.config.locationId||location.location?.country!==result.merchant.country||!location.location?.capabilities?.includes('CREDIT_CARD_PROCESSING')))throw new Error('square_location_mismatch');
 }
 async createPaymentLink(offer:{operation:string;contract:string;amount:number;name:string;variation?:string;returnUrl:string}){
  if(!Number.isSafeInteger(offer.amount)||offer.amount<100||offer.amount>10000000||!/^https?:\/\//.test(offer.returnUrl)||!offer.operation||!offer.contract)throw new Error('invalid_offer');
  await this.verifyMerchant();
  return this.request('/v2/online-checkout/payment-links','POST',{idempotency_key:offer.operation,order:{location_id:this.config.locationId,reference_id:offer.contract,line_items:[{name:offer.name,quantity:'1',base_price_money:{amount:offer.amount,currency:'EUR'}}]},checkout_options:{redirect_url:offer.returnUrl,...(offer.variation?{subscription_plan_id:offer.variation}:{})}});
 }
 async subscriptionState(id:string,includeActions=false){await this.verifyMerchant();const result=await this.request(`/v2/subscriptions/${encodeURIComponent(id)}${includeActions?'?include=actions':''}`);if(result.subscription?.location_id!==this.config.locationId)throw new Error('square_subscription_scope');return result;}
 async subscription(id:string){return (await this.subscriptionState(id)).subscription;}
 async catalogObject(id:string){await this.verifyMerchant();const result=await this.request(`/v2/catalog/object/${encodeURIComponent(id)}`);if(result.object?.id!==id)throw new Error('square_plan_mismatch');return result.object;}
 async swapPlan(id:string,variation:string){await this.subscription(id);return this.request(`/v2/subscriptions/${encodeURIComponent(id)}/swap-plan`,'POST',{new_plan_variation_id:variation});}
 async deleteSubscriptionAction(id:string,action:string){await this.subscription(id);return this.request(`/v2/subscriptions/${encodeURIComponent(id)}/actions/${encodeURIComponent(action)}`,'DELETE');}
 // Unmapped notifications can refer to another location of the same seller.
 // Read only its identity for classification; bound reads and writes stay pinned.
 async resourceReference(kind:'subscription'|'order'|'payment',id:string){
  await this.verifyMerchant();const resource=(await this.request(`/v2/${kind}s/${encodeURIComponent(id)}`))[kind];
  if(resource?.id!==id||!resource.location_id)throw new Error('square_unmapped_resource');
  const result=await this.request(`/v2/locations/${encodeURIComponent(resource.location_id)}`);
  if(result.location?.id!==resource.location_id||result.location.merchant_id!==this.config.merchantId)throw new Error('square_location_mismatch');
  return{id:resource.id as string,location_id:resource.location_id as string,customer_id:resource.customer_id as string|undefined};
 }
 async invoices(cursor?:string){await this.verifyMerchant();return this.request(`/v2/invoices?${new URLSearchParams({location_id:this.config.locationId,limit:'100',...(cursor?{cursor}:{})})}`);}
 async cancelAtPeriodEnd(id:string){await this.subscription(id);return this.request(`/v2/subscriptions/${encodeURIComponent(id)}/cancel`,'POST',{});}
 async replaceCard(id:string,cardId:string){if(!cardId.startsWith('ccof:'))throw new Error('square_tokenized_card_required');const subscription=await this.subscription(id);return this.request(`/v2/subscriptions/${encodeURIComponent(id)}`,'PUT',{subscription:{version:subscription.version,card_id:cardId}});}
 async revokeLink(id:string){await this.verifyMerchant();return this.request(`/v2/online-checkout/payment-links/${encodeURIComponent(id)}`,'DELETE');}
 async createCustomer(operation:string,contract:string,name:string,email:string){
  const result=await this.request('/v2/customers','POST',{idempotency_key:squareIdempotency(operation,'customer'),given_name:name,email_address:email,reference_id:contract});
  if(!result.customer?.id||result.customer.reference_id!==contract)throw new Error('square_customer_mismatch');return result.customer.id as string;
 }
 async createCard(operation:string,customer:string,source:string){
  if(this.environment==='live'&&source.startsWith('cnon:card-nonce-'))throw new Error('square_test_source_forbidden');
  const result=await this.request('/v2/cards','POST',{idempotency_key:squareIdempotency(operation,'card'),source_id:source,card:{customer_id:customer,reference_id:operation,...(source==='cnon:card-nonce-ok'?{billing_address:{postal_code:'94103'}}:{})}});
  if(!result.card?.id||result.card.customer_id!==customer)throw new Error('square_card_mismatch');return result.card.id as string;
 }
 async createPlan(operation:string,name:string){
  const result=await this.request('/v2/catalog/object','POST',{idempotency_key:squareIdempotency(operation,'plan'),object:{type:'SUBSCRIPTION_PLAN',id:'#plan',subscription_plan_data:{name,all_items:true}}});
  if(result.catalog_object?.type!=='SUBSCRIPTION_PLAN'||!result.catalog_object.id)throw new Error('square_plan_mismatch');return result.catalog_object.id as string;
 }
 async createVariation(operation:string,plan:string,name:string,amount:number,enrolmentFee=0){
  return this.createPriceVariation(operation,plan,name,enrolmentFee>0?[{amount:amount+enrolmentFee,periods:1},{amount}]:[{amount}]);
 }
 async createPriceVariation(operation:string,plan:string,name:string,prices:ReadonlyArray<{amount:number;periods?:number}>){
  if(!prices.length||prices.length>3||prices.some((p,i)=>!Number.isSafeInteger(p.amount)||p.amount<100||p.amount>10000000||p.periods!==undefined&&(!Number.isSafeInteger(p.periods)||p.periods<1||p.periods>120)||i<prices.length-1&&p.periods===undefined))throw new Error('square_price_schedule_invalid');
  const phases=prices.map((p,ordinal)=>({cadence:'MONTHLY',ordinal,...(p.periods!==undefined?{periods:p.periods}:{}),pricing:{type:'STATIC',price_money:{amount:p.amount,currency:'EUR'}}}));
  const result=await this.request('/v2/catalog/object','POST',{idempotency_key:squareIdempotency(operation,'variation'),object:{type:'SUBSCRIPTION_PLAN_VARIATION',id:'#variation',subscription_plan_variation_data:{name,subscription_plan_id:plan,phases}}});
  if(result.catalog_object?.type!=='SUBSCRIPTION_PLAN_VARIATION'||!result.catalog_object.id)throw new Error('square_plan_mismatch');return result.catalog_object.id as string;
 }
 async createSubscription(operation:string,customer:string,card:string,variation:string,start:string,timezone?:string){
  const result=await this.request('/v2/subscriptions','POST',{idempotency_key:squareIdempotency(operation,'subscription'),location_id:this.config.locationId,customer_id:customer,card_id:card,plan_variation_id:variation,start_date:start,...(timezone?{timezone}:{})});
  const sub=result.subscription;if(!sub?.id||sub.customer_id!==customer||sub.location_id!==this.config.locationId||sub.plan_variation_id!==variation||sub.start_date!==start)throw new Error('square_subscription_mismatch');return sub.id as string;
 }
 async createOrder(operation:string,customer:string,name:string,amount:number){
  const result=await this.request('/v2/orders','POST',{idempotency_key:squareIdempotency(operation,'order'),order:{location_id:this.config.locationId,customer_id:customer,reference_id:operation,line_items:[{name,quantity:'1',base_price_money:{amount,currency:'EUR'}}]}});
  if(!result.order?.id||result.order.location_id!==this.config.locationId||result.order.reference_id!==operation)throw new Error('square_order_mismatch');return result.order.id as string;
 }
 async createPayment(operation:string,customer:string,card:string,order:string,amount:number){
  if(this.environment==='live'&&card.startsWith('cnon:card-nonce-'))throw new Error('square_test_source_forbidden');
  const result=await this.request('/v2/payments','POST',{idempotency_key:squareIdempotency(operation,'payment'),source_id:card,customer_id:customer,order_id:order,location_id:this.config.locationId,reference_id:operation,amount_money:{amount,currency:'EUR'},autocomplete:true});
  if(!result.payment?.id||result.payment.order_id!==order||result.payment.location_id!==this.config.locationId||result.payment.customer_id!==customer)throw new Error('square_payment_mismatch');return result.payment.id as string;
 }
 async invoice(id:string){return (await this.request(`/v2/invoices/${encodeURIComponent(id)}`)).invoice;}
 async customer(id:string){return (await this.request(`/v2/customers/${encodeURIComponent(id)}`)).customer;}
 async order(id:string){return (await this.request(`/v2/orders/${encodeURIComponent(id)}`)).order;}
 async payment(id:string){return (await this.request(`/v2/payments/${encodeURIComponent(id)}`)).payment;}
 async refund(id:string){return (await this.request(`/v2/refunds/${encodeURIComponent(id)}`)).refund;}
 async dispute(id:string){return (await this.request(`/v2/disputes/${encodeURIComponent(id)}`)).dispute;}
 async disputes(cursor?:string){return this.request('/v2/disputes?'+new URLSearchParams({limit:'20',...(cursor?{cursor}:{})}));}
 async subscriptionsForCustomer(customer:string){return this.request('/v2/subscriptions/search','POST',{limit:10,query:{filter:{customer_ids:[customer],location_ids:[this.config.locationId]}}});}
}
// Compatibility for existing Sandbox scripts. It cannot construct a real client.
export class SquareSandbox extends SquareClient{
 constructor(config:SquareSandboxConfig,transport:typeof fetch=fetch){
  if(config.environment!=='sandbox'||config.appEnv!=='development'||!config.applicationId.startsWith('sandbox-'))throw new Error('square_sandbox_required');
  super(config,transport);
 }
}
export function squareOAuthUrl(applicationId:string,state:string,redirectUri:string,environment:SquareEnvironment='sandbox'){
 assertSquareApplication(applicationId,environment);
 if(!/^[a-f0-9]{64}$/.test(state)||!redirectUri.startsWith('http'))throw new Error('invalid_square_oauth');
 const redirect=new URL(redirectUri);if(!['http:','https:'].includes(redirect.protocol)||redirect.username||redirect.password)throw new Error('invalid_square_oauth');
 if(environment==='live'&&redirect.protocol!=='https:')throw new Error('invalid_square_oauth');
 return `${squareEndpoints[environment].api}/oauth2/authorize?${new URLSearchParams({client_id:applicationId,scope:squareScopes.join(' '),state,redirect_uri:redirectUri,session:'false'})}`;
}
export async function squareIdentity(applicationId:string,merchantId:string,token:string,transport:typeof fetch=fetch,environment:SquareEnvironment='sandbox'){
 assertSquareApplication(applicationId,environment);
 const status=await squareRequest(token,'/oauth2/token/status','POST',undefined,transport,environment);
 if(status.client_id!==applicationId||status.merchant_id!==merchantId||!Array.isArray(status.scopes)||!squareScopes.every(s=>status.scopes.includes(s)))throw new Error('square_scope_mismatch');
 const result=await squareRequest(token,`/v2/merchants/${encodeURIComponent(merchantId)}`,'GET',undefined,transport,environment);
 if(result.merchant?.id!==merchantId||result.merchant.status!=='ACTIVE'||!['ES','IE'].includes(result.merchant.country))throw new Error('square_merchant_mismatch');
 const locations=await squareRequest(token,'/v2/locations','GET',undefined,transport,environment);
 if(!Array.isArray(locations.locations)||locations.locations.length>100)throw new Error('square_location_mismatch');
 const safe:{id:string;name:string;currency:string;status:string;country?:string;capabilities?:string[]}[]=locations.locations.filter((l:{id?:string;merchant_id?:string;currency?:string;status?:string;country?:string;capabilities?:string[]})=>l.id&&l.merchant_id===merchantId&&l.currency==='EUR'&&l.status==='ACTIVE'&&l.country===result.merchant.country&&(environment==='sandbox'||l.capabilities?.includes('CREDIT_CARD_PROCESSING')))
  .map((l:{id:string;name:string;currency:string;status:string;country:string;capabilities?:string[]})=>({id:l.id,name:l.name,currency:l.currency,status:l.status,...(environment==='live'?{country:l.country,capabilities:l.capabilities}: {})}));
 if(!safe.length)throw new Error('square_location_mismatch');
 return {country:result.merchant.country as 'ES'|'IE',locations:safe};
}
export async function revokeSquareToken(applicationId:string,secret:string,merchantId:string,transport:typeof fetch=fetch,environment:SquareEnvironment='sandbox'){
 assertSquareApplication(applicationId,environment);if(!secret||!merchantId)throw new Error('square_environment_mismatch');
 const response=await transport(`${squareEndpoints[environment].api}/oauth2/revoke`,{method:'POST',headers:{Authorization:`Client ${secret}`,'Square-Version':version,'Content-Type':'application/json'},body:JSON.stringify({client_id:applicationId,merchant_id:merchantId,revoke_only_access_token:false}),signal:AbortSignal.timeout(10000)});
 if(!response.ok||(await response.json()).success!==true)throw new Error('square_revoke_failed');
}
export async function squareOAuthToken(applicationId:string,secret:string,grant:{code:string;redirectUri:string}|{refreshToken:string},transport:typeof fetch=fetch,environment:SquareEnvironment='sandbox'){
 assertSquareApplication(applicationId,environment);if(!secret)throw new Error('square_environment_mismatch');
 if(environment==='live'&&'code'in grant&&new URL(grant.redirectUri).protocol!=='https:')throw new Error('invalid_square_oauth');
 const response=await transport(`${squareEndpoints[environment].api}/oauth2/token`,{method:'POST',headers:{'Square-Version':version,'Content-Type':'application/json'},body:JSON.stringify({client_id:applicationId,client_secret:secret,...('code'in grant?{grant_type:'authorization_code',code:grant.code,redirect_uri:grant.redirectUri}:{grant_type:'refresh_token',refresh_token:grant.refreshToken})}),signal:AbortSignal.timeout(15000)});
 if(!response.ok){
  const failure=await response.json().catch(()=>({}));
  const invalidGrant=failure.error==='invalid_grant'||failure.errors?.some((e:{code?:string})=>['ACCESS_TOKEN_REVOKED','INVALID_GRANT'].includes(e.code||''));
  throw new Error('refreshToken'in grant&&(response.status===401||invalidGrant)?'square_connection_revoked':'square_oauth_failed');
 }
 const result=await response.json();if(!result.merchant_id||!result.access_token||!result.refresh_token||!result.expires_at)throw new Error('invalid_square_oauth_response');return result;
}
export function verifySquareSignature(raw:Buffer,signature:string,key:string,notificationUrl:string){
 if(!key||!notificationUrl.startsWith('https://'))return false;
 const expected=createHmac('sha256',key).update(notificationUrl).update(raw).digest(),actual=Buffer.from(signature,'base64');
 return actual.length===expected.length&&timingSafeEqual(actual,expected);
}
