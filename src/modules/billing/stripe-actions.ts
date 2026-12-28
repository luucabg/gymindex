"use server";
import {redirect} from 'next/navigation';
import {revalidatePath} from 'next/cache';
import {requireUser,appOrigin} from '@/lib/auth/server';
import {systemClient} from '@/lib/db/system';
import {accountParams,connectClient,validateAccount} from '@/lib/payments/stripe-connect';
import {saasStripe,saasCheckoutEnabled} from '@/lib/payments/stripe';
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
  const kind=v('kind'),org=v('organization_id'),target=v('target_id');
  if(!['connect','refund','tuition_cancel'].includes(kind)||!target)throw Error('invalid_operation');
  const {stripe,platform,live,environment}=await connectClient(kind!=='connect');
  const op=checked(await db.rpc('prepare_billing_operation',{p_org:org,p_kind:kind,p_target:target||org,p_interval:v('interval')||'month',p_amount:kind==='refund'?parseAmount(v('amount')):null,p_reason:v('reason')||null,p_request_id:v('request_id')||null}));
  if(op.status==='completed'&&['refund','tuition_cancel'].includes(kind))return{success:t.saved};
  const system=systemClient();
  let external:string;
  if(kind==='connect'){
   const entity=checked(await db.from('billing_entities').select('id,country').eq('id',target).eq('organization_id',org).single());
   const permitted=await system.rpc('connect_account_scope',{p_entity:entity.id});
   if(permitted.error||permitted.data!==environment)throw Error('connect_unavailable');
   const connection=await db.from('payment_connections').select('account_id,environment').eq('billing_entity_id',target).maybeSingle();
   if(connection.error||connection.data&&connection.data.environment!==environment)throw Error('connection_lookup_failed');
   const account=connection.data?await stripe.accounts.retrieve(connection.data.account_id):
    await stripe.accounts.create(accountParams(entity.country,entity.id,live),{idempotencyKey:`gymindex-connect-${op.id}`});
   const enabled=validateAccount(account,platform,entity.country);
   completed(await system.rpc('bind_connect_account',{p_entity:entity.id,p_environment:environment,p_account:account.id,p_enabled:enabled,p_submitted:account.details_submitted}));
   external=account.id;
   const organization=checked(await db.from('organizations').select('slug').eq('id',org).single());
   const returnUrl=`${appOrigin()}/${locale}/app/o/${organization.slug}/payments?setup=collections&billing_entity=${encodeURIComponent(target)}`;
   if(enabled)destination=returnUrl;
   else{
    const link=await stripe.accountLinks.create({account:account.id,type:'account_onboarding',refresh_url:returnUrl,return_url:returnUrl});
    if(new URL(link.url).origin!=='https://connect.stripe.com')throw Error('invalid_redirect');
    destination=link.url;
   }
  }else{
   const request=op.request as {account_id?:string;amount?:number;payment_intent?:string};
   if(!request.account_id||request.account_id===platform)throw Error('invalid_connected_account');
   checked(await system.from('payment_connections').select('account_id').eq('account_id',request.account_id).eq('environment',environment).eq('organization_id',org).single());
   const opts={stripeAccount:request.account_id,idempotencyKey:`gymindex-${kind}-${op.id}`};
   if(kind==='tuition_cancel'){
    const contract=checked(await db.from('student_contracts').select('stripe_subscription_id,account_id,provider').eq('id',target).single());
    if(!contract.stripe_subscription_id||contract.provider!=='stripe'||contract.account_id!==request.account_id)throw Error('subscription_missing');
    completed(await db.rpc('communicate_cancellation',{p_contract:target,p_id:op.id,p_kind:'end_of_period',p_reason:''}));
    const sub=await stripe.subscriptions.update(contract.stripe_subscription_id,{cancel_at_period_end:true},opts);external=sub.id;
   }else{
    if(!request.payment_intent?.startsWith('pi_')||!request.amount)throw Error('invalid_refund');
    const refund=await stripe.refunds.create({payment_intent:request.payment_intent,amount:request.amount,metadata:{gymindex_operation:op.id}},opts);external=refund.id;
   }
  }
  completed(await system.rpc('complete_billing_operation',{p_id:op.id,p_external:external,p_url:null}));
  revalidatePath(`/${locale}/app`,'layout');
 }catch{return{error:tr(locale,'No se ha completado la operación. Comprueba la configuración de Stripe y el estado del pago antes de reintentar.','Operation incomplete. Check Stripe configuration and payment status before retrying.','A operação não foi concluída. Verifique a configuração do Stripe e o estado do pagamento antes de tentar novamente.')};}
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
