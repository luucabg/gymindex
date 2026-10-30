import {SaasSeatsForm} from './saas-seats-form';
import {SaasCheckoutReturn} from './saas-checkout-return';
import {TrialNotice} from './trial-notice';
import Link from './academy-link';
import {ActionForm} from './action-form';
import {privateCopy,tr} from '@/content/private-app';
import {saasStripeConfigured,saasCheckoutEnabled,liveStripeReady} from '@/lib/payments/stripe';
import {stripeAction,openBillingPortal} from '@/modules/billing/stripe-actions';
import {checked} from '@/modules/core/data';
import {formatMoney} from '@/lib/payments/money';
import {estimatePlan} from '@/lib/pricing';
import {complimentaryAccess} from '@/lib/saas-access';
import type {PageProps} from './academy-pages';
export async function SaasControls({locale,context}:Pick<PageProps,'locale'|'context'>){
 const {org,member,locations}=context;if(member.role!=='owner')return null;
 if(complimentaryAccess(context.saas))return <p role="status">{tr(locale,'Este equipo tiene acceso gratuito sin caducidad. No necesitas contratar una suscripción.','This team has complimentary access with no expiry. You do not need to subscribe.','Esta equipa tem acesso gratuito sem prazo de validade. Não precisa de contratar uma subscrição.')}</p>;
 const ready=saasStripeConfigured(),checkout=saasCheckoutEnabled(),live=liveStripeReady();
 if(!ready)return <p className="app-notice app-section">{tr(locale,'La contratación online aún no está disponible. No hay una eliminación programada por fin de prueba mientras no puedas contratar.','Online subscription is not available yet. No trial-related deletion is scheduled while subscribing is unavailable.','A subscrição online ainda não está disponível. Não há eliminação programada por fim do teste enquanto não puder subscrever.')}</p>;
 const account=checked(await context.db.from('saas_accounts').select('status,seat_limit,stripe_subscription_id,cancel_at_period_end,current_period_end,checkout_promotion_code').eq('organization_id',org.id).single());
 const offer=Boolean(account.checkout_promotion_code);
 const contracted=Boolean(account.stripe_subscription_id&&account.status!=='cancelled');
 return <SaasCheckoutReturn locale={locale} active={contracted&&['active','trialing'].includes(account.status)}><div className="app-section">{context.writable&&!contracted&&<TrialNotice context={context} locale={locale}/>}{offer&&!contracted&&<p role="status">{tr(locale,'100 % de descuento para este equipo. Total: 0 €. Sin tarjeta.','100% discount for this team. Total: €0. No card required.','100% de desconto para esta equipa. Total: 0 €. Sem cartão.')}</p>}{!offer&&!contracted&&context.saas.status==='trialing'&&new Date(context.saas.trial_ends_at)>new Date()&&<p>{tr(locale,'Puedes contratar ahora sin perder los días gratis. El primer cobro será al terminar tu prueba.','Subscribe now and keep your remaining free days. Your first charge will be at the end of your trial.','Pode subscrever agora sem perder os dias grátis. A primeira cobrança será no fim do teste.')}</p>}{!live&&<p className="field-hint">{tr(locale,'Pagos de prueba. No se realizan cargos reales.','Test payments. No real charges are made.','Pagamentos de teste. Não são efetuadas cobranças reais.')}</p>}{!contracted&&<ActionForm action={stripeAction} locale={locale} label={live?tr(locale,'Continuar al pago seguro','Continue to secure checkout','Continuar para pagamento seguro'):tr(locale,'Abrir contratación de prueba','Open test checkout','Abrir pagamento de teste')} disabled={!checkout}><input type="hidden" name="locale" value={locale}/><input type="hidden" name="organization_id" value={org.id}/><input type="hidden" name="kind" value="saas_checkout"/><input type="hidden" name="request_id" value={crypto.randomUUID()}/><label>{tr(locale,'Periodo','Billing period','Período')}<select name="interval"><option value="month">{tr(locale,'Mensual','Monthly','Mensal')}: {formatMoney(offer?0:estimatePlan(Math.max(1,Math.min(10,locations.length)),false).total,locale)}</option><option value="year">{tr(locale,'Anual','Annual','Anual')}: {formatMoney(offer?0:estimatePlan(Math.max(1,Math.min(10,locations.length)),true).total,locale)}</option></select></label></ActionForm>}{!contracted&&!checkout&&<p role="status">{tr(locale,'Estamos terminando la configuración del pago. No se eliminarán tus datos por fin de prueba mientras no puedas contratar.','We are finishing payment setup. Your data will not be deleted due to trial expiry while subscribing is unavailable.','Estamos a concluir a configuração do pagamento. Os seus dados não serão eliminados por fim do teste enquanto não puder subscrever.')}</p>}{account.cancel_at_period_end&&account.current_period_end&&<p role="status">{tr(locale,'Baja programada. Acceso hasta','Cancellation scheduled. Access until','Cancelamento agendado. Acesso até')} {new Intl.DateTimeFormat(locale,{dateStyle:'long',timeZone:org.timezone}).format(new Date(account.current_period_end))}.</p>}{contracted&&<p>{tr(locale,'Sedes contratadas','Subscribed locations','Locais contratados')}: {account.seat_limit}</p>}{contracted&&account.status==='active'&&!account.cancel_at_period_end&&<SaasSeatsForm locale={locale} org={org.id} limit={account.seat_limit} locationsHref={`/${locale}/app/o/${org.slug}/team`} renewalDate={account.current_period_end?new Intl.DateTimeFormat(locale,{dateStyle:"long",timeZone:org.timezone}).format(new Date(account.current_period_end)):undefined}/>}{contracted&&<ActionForm action={openBillingPortal} locale={locale} label={tr(locale,'Gestionar suscripción y facturas','Manage subscription and invoices','Gerir subscrição e faturas')} disabled={!ready}><input type="hidden" name="locale" value={locale}/><input type="hidden" name="organization_id" value={org.id}/></ActionForm>}</div></SaasCheckoutReturn>;
}
export async function StripeContracts({locale,context,locationId}:Pick<PageProps,'locale'|'context'>&{locationId?:string}){
 const {db,org}=context,t=privateCopy[locale];
 const [contractsResult,studentsResult]=await Promise.all([
  db.from('student_contracts').select('*').eq('organization_id',org.id).eq('provider','stripe').in('location_id',locationId?[locationId]:context.locations.map(l=>l.id)).order('created_at',{ascending:false}).limit(100),
  db.from('students').select('id,name,location_id').eq('organization_id',org.id).eq('active',true),
 ]);
 const contracts=checked(contractsResult),students=checked(studentsResult);
 if(!contracts.length)return null;
 return <section className="app-editor"><h2>{tr(locale,"Contratos existentes en Stripe","Existing Stripe contracts","Contratos existentes no Stripe")}</h2>
 <Link className="button button-outline" href={'/'+locale+'/app/o/'+org.slug+'/students'}>{tr(locale,'Asignar cuota y crear enlace desde la ficha del alumno','Assign a membership and create a link from the student record','Atribuir quota e criar link na ficha do aluno')}</Link>
 {contracts.map(c=><details className="app-details" key={c.id}><summary>{students.find(s=>s.id===c.student_id)?.name||t.students}: {c.status==='active'?t.active:c.status==='cancelled'?tr(locale,'Cancelada','Cancelled','Cancelada'):t.pending}</summary><Link className="button button-outline" href={'/'+locale+'/app/o/'+org.slug+'/students/'+c.student_id+'#billing'}>{tr(locale,'Ver cuota, enlace y baja','View membership, link and cancellation','Ver quota, link e cancelamento')}</Link></details>)}

 </section>;
}
