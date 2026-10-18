"use server";
import {redirect} from 'next/navigation';
import {revalidatePath} from 'next/cache';
import {requireUser,appOrigin} from '@/lib/auth/server';
import {systemClient} from '@/lib/db/system';
import {sandboxStripe,saasStripe,saasCheckoutEnabled} from '@/lib/payments/stripe';
import {saasCheckout} from '@/lib/payments/saas-checkout';
import {parseAmount} from '@/lib/payments/money';
import {checked,completed} from '@/modules/core/data';
import {isLocale} from '@/content/public-site';
import {privateCopy,tr} from '@/content/private-app';
import type {FormState} from '@/components/private/action-form';

export async function stripeAction(_:FormState,form:FormData):Promise<FormState>{
 if(form.get('kind')==='saas_checkout')return startSaasCheckout(_,form);
 const v=(key:string)=>String(form.get(key)||''),raw=v('locale'),locale=isLocale(raw)?raw:'es',t=privateCopy[locale];const {db}=await requireUser(locale);
 let destination:string|undefined;
 try{
  const kind=v('kind'),org=v('organization_id');let target=v('target_id');
  if(kind==='tuition_checkout'&&!target){const contract=checked(await db.rpc('prepare_contract',{p_id:v('id'),p_plan:v('plan_id'),p_student:v('student_id'),p_payer_name:v('payer_name'),p_payer_email:v('payer_email')}));target=contract.id;}
  const op=checked(await db.rpc('prepare_billing_operation',{p_org:org,p_kind:kind,p_target:target||org,p_interval:v('interval')||'month',p_amount:kind==='refund'?parseAmount(v('amount')):null,p_reason:v('reason')||null,p_request_id:v('request_id')||null}));
  if(op.status==='completed'&&['refund','tuition_cancel'].includes(kind))return{success:t.saved};
  if(kind==='tuition_cancel')completed(await db.rpc('communicate_cancellation',{p_contract:target,p_id:op.id,p_kind:'end_of_period',p_reason:''}));
  const system=systemClient(),{stripe,platform}=await sandboxStripe();
  const organization=checked(await db.from('organizations').select('slug').eq('id',org).single());
  const returnUrl=`${appOrigin()}/${locale}/app/o/${organization.slug}/${kind==='saas_checkout'?'settings':'payments'}${kind==='connect'?`?setup=collections&billing_entity=${encodeURIComponent(target)}`:''}`;
  const request=op.request as {interval:'month'|'year';seats:number;account_id?:string;amount?:number;reason?:string;payment_intent?:string};
  if(op.status==='completed'&&op.external_id&&['saas_checkout','tuition_checkout'].includes(kind)){
   const session=await stripe.checkout.sessions.retrieve(op.external_id,{},kind==='tuition_checkout'?{stripeAccount:request.account_id}:{});
   if(session.status==='open'&&session.url)destination=session.url;else return{error:tr(locale,'La sesión ya finalizó. Espera la confirmación del pago o revisa su estado en Stripe.','This session has ended. Wait for payment confirmation or check its status in Stripe.','A sessão terminou. Aguarde a confirmação do pagamento ou consulte o estado no Stripe.')};
  }
  let external:string;
  if(destination){external=op.external_id!;}else if(kind==='connect'){
   const entity=checked(await db.from('billing_entities').select('*').eq('id',target).single());
   const connection=await db.from('payment_connections').select('*').eq('billing_entity_id',target).maybeSingle();if(connection.error)throw new Error('connection_lookup_failed');
   const account=connection.data?await stripe.accounts.retrieve(connection.data.account_id):await stripe.accounts.create({country:entity.country,controller:{fees:{payer:'account'},losses:{payments:'stripe'},requirement_collection:'stripe',stripe_dashboard:{type:'full'}},metadata:{gymindex_entity:entity.id,environment:'development'}},{idempotencyKey:`gymindex-connect-${op.id}`});
   if(account.id===platform)throw new Error('invalid_connected_account');
   completed(await system.rpc('bind_payment_connection',{p_entity:entity.id,p_account:account.id,p_enabled:account.charges_enabled,p_submitted:account.details_submitted}));
   const link=await stripe.accountLinks.create({account:account.id,type:'account_onboarding',refresh_url:returnUrl,return_url:returnUrl});destination=link.url;external=account.id;
  }else if(kind==='tuition_checkout'||kind==='tuition_cancel'){
   const contract=checked(await db.from('student_contracts').select('*').eq('id',target).single());
   if(contract.account_id===platform)throw new Error('invalid_connected_account');
   const opts={stripeAccount:contract.account_id,idempotencyKey:`gymindex-${kind}-${op.id}`};
   if(kind==='tuition_cancel'){
    if(!contract.stripe_subscription_id)throw new Error('subscription_missing');
    const sub=await stripe.subscriptions.update(contract.stripe_subscription_id,{cancel_at_period_end:true},opts);external=sub.id;
   }else{
    const account=await stripe.accounts.retrieve(contract.account_id);if(!account.charges_enabled)throw new Error('account_restricted');
    const payer=checked(await db.from('payers').select('*').eq('id',contract.payer_id).single());
    if(!payer.email?.toLowerCase().endsWith('@example.test'))throw new Error('synthetic_payer_required');
    const customer=contract.stripe_customer_id|| (await stripe.customers.create({name:payer.name,email:payer.email||undefined,metadata:{gymindex_contract:contract.id}},{stripeAccount:contract.account_id,idempotencyKey:`gymindex-payer-${contract.id}`})).id;
    completed(await system.rpc('bind_contract_customer',{p_contract:contract.id,p_account:contract.account_id,p_customer:customer}));
    const session=await stripe.checkout.sessions.create({mode:'subscription',customer,allowed_payment_method_types:['card'],line_items:[{price_data:{currency:'eur',unit_amount:contract.amount,recurring:{interval:'month'},product_data:{name:'Monthly tuition'}},quantity:1}],subscription_data:{metadata:{gymindex_operation:op.id}},metadata:{gymindex_operation:op.id},success_url:returnUrl,cancel_url:returnUrl},opts);
    if(session.livemode||!session.url)throw new Error('invalid_session');external=session.id;destination=session.url;
   }
  }else if(kind==='refund'){
   if(!request.account_id||request.account_id===platform||!request.payment_intent?.startsWith('pi_'))throw new Error('invalid_refund');
   const refund=await stripe.refunds.create({payment_intent:request.payment_intent,amount:request.amount,metadata:{gymindex_operation:op.id}},{stripeAccount:request.account_id,idempotencyKey:`gymindex-refund-${op.id}`});external=refund.id;
  }else throw new Error('invalid_operation');
  completed(await system.rpc('complete_billing_operation',{p_id:op.id,p_external:external,p_url:kind==='connect'?null:destination||null}));
  if(destination){const url=new URL(destination);if(url.protocol!=='https:'||!['checkout.stripe.com','connect.stripe.com'].includes(url.hostname))throw new Error('invalid_redirect');}
  revalidatePath(`/${locale}/app`,'layout');
 }catch{return{error:tr(locale,'No se ha completado la operación. Comprueba la configuración del sandbox y el estado del pago antes de reintentar.','Operation incomplete. Check sandbox configuration and payment status before retrying.','A operação não foi concluída. Verifique a configuração do sandbox e o estado do pagamento antes de tentar novamente.')};}
 if(destination)redirect(destination);return{success:t.saved};
}

export async function openBillingPortal(_:FormState,form:FormData):Promise<FormState>{
 const raw=String(form.get('locale')),locale=isLocale(raw)?raw:'es',org=String(form.get('organization_id'));const {db,user}=await requireUser(locale);
 let destination:string;
 try{
  const member=checked(await db.from('organization_memberships').select('role,status').eq('organization_id',org).eq('user_id',user.id).single());
  if(member.role!=='owner'||member.status!=='active')throw new Error('access_denied');
  const saas=checked(await db.from('saas_accounts').select('stripe_customer_id,stripe_account_id,stripe_environment').eq('organization_id',org).single()),organization=checked(await db.from('organizations').select('slug').eq('id',org).single());
  if(!saas.stripe_customer_id||!process.env.STRIPE_PORTAL_CONFIGURATION)throw new Error('portal_not_configured');
  const {stripe,platform,live}=await saasStripe();
  if(saas.stripe_environment!==(live?'live':'sandbox')||saas.stripe_account_id&&saas.stripe_account_id!==platform||live&&!saas.stripe_account_id)throw new Error('provider_identity_mismatch');
  const session=await stripe.billingPortal.sessions.create({customer:saas.stripe_customer_id,configuration:process.env.STRIPE_PORTAL_CONFIGURATION,return_url:`${appOrigin()}/${locale}/app/o/${organization.slug}/settings`});destination=session.url;
  if(new URL(destination).hostname!=='billing.stripe.com')throw new Error('invalid_redirect');
 }catch{return{error:privateCopy[locale].error};}
 redirect(destination);
}

export async function startSaasCheckout(_:FormState,form:FormData):Promise<FormState>{
 const raw=String(form.get('locale')),locale=isLocale(raw)?raw:'es';const {db}=await requireUser(locale);let url:string;
 try{
  if(!saasCheckoutEnabled())throw new Error('checkout_disabled');
  const {stripe}=await saasStripe();
  url=await saasCheckout(db,systemClient(),stripe,String(form.get('organization_id')),String(form.get('interval')),appOrigin());
  const parsed=new URL(url);if(parsed.protocol!=='https:'||parsed.hostname!=='checkout.stripe.com')throw new Error('invalid_redirect');
 }catch(error){
  if(error instanceof Error&&error.message==='confirmation_pending')return{error:tr(locale,'El pago ya se está confirmando. Actualiza esta página en unos instantes; no necesitas volver a pagar.','Payment is being confirmed. Refresh this page shortly; you do not need to pay again.','O pagamento está a ser confirmado. Atualize esta página dentro de instantes; não precisa de pagar novamente.')};
  return{error:tr(locale,'No se ha abierto el pago. Inténtalo de nuevo. Si ya has pagado, espera la confirmación antes de repetirlo.','Checkout could not open. Try again. If you have already paid, wait for confirmation before retrying.','Não foi possível abrir o pagamento. Tente novamente. Se já pagou, aguarde a confirmação antes de repetir.')};
 }
 redirect(url);
}
