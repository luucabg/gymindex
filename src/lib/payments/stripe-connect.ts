import type Stripe from 'stripe';
import {objectId,saasStripe} from './stripe.ts';
import {connectEnvironment,connectReady} from './connect-policy.ts';

export type TuitionOrder={operation_id:string;contract_id:string;account_id:string;customer_id:string|null;payer_name:string;payer_email:string|null;amount:number;enrolment_fee:number;interval:string;plan:string;external_id:string|null};

export async function connectClient(requireEvents=true){
 const environment=connectEnvironment();
 if(!environment||requireEvents&&!connectReady())throw Error('connect_not_configured');
 const client=await saasStripe();
 if(client.live!==(environment==='live'))throw Error('connect_environment_mismatch');
 return {...client,environment};
}
export function validateAccount(account:Stripe.Account,platform:string,country?:string){
 if(!account.id||account.id===platform||country&&country!==account.country||
  account.controller?.stripe_dashboard?.type!=='full'||account.controller.fees?.payer!=='account'||
  account.controller.losses?.payments!=='stripe')throw Error('invalid_connected_account');
 return Boolean(account.charges_enabled&&account.payouts_enabled&&account.details_submitted&&account.capabilities?.card_payments==='active');
}
export function accountParams(country:string,entity:string,live:boolean):Stripe.AccountCreateParams{
 if(!/^[A-Z]{2}$/.test(country)||country==='RU')throw Error('unsupported_country');
 return {country,controller:{fees:{payer:'account'},losses:{payments:'stripe'},requirement_collection:'stripe',stripe_dashboard:{type:'full'}},
  capabilities:{card_payments:{requested:true},transfers:{requested:true}},
  metadata:{gymindex_entity:entity,environment:live?'live':'sandbox'}};
}

export function payerEmail(address:string|null,live:boolean){
 const email=address?.trim().toLowerCase();
 if(!email||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||(live?/\.(test|invalid|localhost)$/.test(email):!email.endsWith('@example.test')))return null;
 return email;
}
export function validateOrder(order:TuitionOrder,live:boolean){
 const recurring=order.interval==='month';
 const email=payerEmail(order.payer_email,live);
 if(!email||!['month','once','enrolment'].includes(order.interval)||!Number.isSafeInteger(order.amount)||order.amount<50||
   !Number.isSafeInteger(order.enrolment_fee)||order.enrolment_fee<0||(!recurring&&order.enrolment_fee!==0)||
   !order.operation_id||!order.account_id)throw Error('invalid_tuition_checkout');
 return email;
}
export function directSession(order:TuitionOrder,customer:string,returnUrl:string,live:boolean):Stripe.Checkout.SessionCreateParams {
 validateOrder(order,live);
 if(!customer)throw Error('invalid_tuition_checkout');
 const recurring=order.interval==='month';
 const metadata={gymindex_operation:order.operation_id,gymindex_contract:order.contract_id};
 const line_items:Stripe.Checkout.SessionCreateParams.LineItem[]=[{quantity:1,price_data:{currency:'eur',unit_amount:order.amount,product_data:{name:order.plan},...recurring?{recurring:{interval:'month'}}:{}}}];
 if(order.enrolment_fee)line_items.push({quantity:1,price_data:{currency:'eur',unit_amount:order.enrolment_fee,product_data:{name:'Matrícula / Enrolment'}}});
 return {mode:recurring?'subscription':'payment',customer,allowed_payment_method_types:['card'],line_items,
  ...recurring?{subscription_data:{metadata}}:{payment_intent_data:{metadata}},metadata,
  success_url:returnUrl,cancel_url:returnUrl};
}
export function verifiedSession(s:Stripe.Checkout.Session,order:Pick<TuitionOrder,'external_id'|'operation_id'|'amount'|'enrolment_fee'|'interval'|'customer_id'>,live:boolean){
 if(s.livemode!==live||!s.id.startsWith(live?'cs_live_':'cs_test_')||order.external_id&&s.id!==order.external_id||
  !order.customer_id||objectId(s.customer)!==order.customer_id||s.mode!==(order.interval==='month'?'subscription':'payment')||
  s.currency!=='eur'||s.amount_total!==order.amount+order.enrolment_fee||s.metadata?.gymindex_operation!==order.operation_id)throw Error('checkout_assignment_conflict');
}
export function checkPayment(pi:Stripe.PaymentIntent,s:Stripe.Checkout.Session,live:boolean){
 if(pi.livemode!==live||s.livemode!==live||pi.status!=='succeeded'||pi.currency!=='eur'||pi.amount!==s.amount_total||
  pi.amount_received!==pi.amount||!objectId(pi.customer)||objectId(pi.customer)!==objectId(s.customer)||
  !pi.metadata.gymindex_operation||pi.metadata.gymindex_operation!==s.metadata?.gymindex_operation)throw Error('unconfirmed_payment');
}
