import Link from 'next/link';
import {ActionForm} from './action-form';
import {privateCopy,tr} from '@/content/private-app';
import {stripeConfigured} from '@/lib/payments/stripe';
import {stripeAction,openBillingPortal} from '@/modules/billing/stripe-actions';
import {checked} from '@/modules/core/data';
import {formatMoney} from '@/lib/payments/money';
import {estimatePlan} from '@/lib/pricing';
import type {PageProps} from './academy-pages';
export function SaasControls({locale,context}:Pick<PageProps,'locale'|'context'>){
 const {org,member,locations}=context;if(member.role!=='owner')return null;
 const ready=stripeConfigured();
 if(!ready)return <p className="app-notice app-section">{tr(locale,'La contratación online aún no está disponible.','Online subscription is not available yet.','A subscrição online ainda não está disponível.')}</p>;
 return <div className="app-section"><p className="field-hint">{tr(locale,'Pagos de prueba. No se realizan cargos reales.','Test payments. No real charges are made.','Pagamentos de teste. Não são efetuadas cobranças reais.')}</p><ActionForm action={stripeAction} locale={locale} label={tr(locale,'Abrir contratación de prueba','Open test checkout','Abrir pagamento de teste')} disabled={!ready}><input type="hidden" name="locale" value={locale}/><input type="hidden" name="organization_id" value={org.id}/><input type="hidden" name="kind" value="saas_checkout"/><input type="hidden" name="request_id" value={crypto.randomUUID()}/><label>{tr(locale,'Periodo','Billing period','Período')}<select name="interval"><option value="month">{tr(locale,'Mensual','Monthly','Mensal')}: {formatMoney(estimatePlan(Math.max(1,Math.min(10,locations.length)),false).total,locale)}</option><option value="year">{tr(locale,'Anual','Annual','Anual')}: {formatMoney(estimatePlan(Math.max(1,Math.min(10,locations.length)),true).total,locale)}</option></select></label></ActionForm><ActionForm action={openBillingPortal} locale={locale} label={tr(locale,'Gestionar suscripción y facturas','Manage subscription and invoices','Gerir subscrição e faturas')} disabled={!ready}><input type="hidden" name="locale" value={locale}/><input type="hidden" name="organization_id" value={org.id}/></ActionForm></div>;
}
export async function StripeBilling({locale,context}:Pick<PageProps,'locale'|'context'>){
 const {db,org,member,writable}=context,t=privateCopy[locale],ready=stripeConfigured();
 const [contractsResult,studentsResult,entitiesResult,connectionsResult]=await Promise.all([
  db.from('student_contracts').select('*').eq('organization_id',org.id).eq('provider','stripe').order('created_at',{ascending:false}).limit(100),
  db.from('students').select('id,name,location_id').eq('organization_id',org.id).eq('active',true),
  db.from('billing_entities').select('*').eq('organization_id',org.id),
  db.from('payment_connections').select('*').eq('organization_id',org.id),
 ]);
 const contracts=checked(contractsResult),students=checked(studentsResult),entities=checked(entitiesResult),connections=checked(connectionsResult);
 if(!ready&&!contracts.length)return null;
 const fields=(kind:string,target?:string)=><><input type="hidden" name="locale" value={locale}/><input type="hidden" name="organization_id" value={org.id}/><input type="hidden" name="kind" value={kind}/><input type="hidden" name="target_id" value={target||''}/><input type="hidden" name="request_id" value={crypto.randomUUID()}/></>;
 return <section className="app-editor"><h2>{tr(locale,'Cobros de alumnos con Stripe','Student payments with Stripe','Pagamentos de alunos com Stripe')}</h2><p>{ready?tr(locale,'Entorno de prueba. El cobro se crea en la cuenta del titular de cada sede.','Test environment. Payments are created in each location’s business account.','Ambiente de teste. Os pagamentos são criados na conta do titular de cada local.'):tr(locale,'Los cobros online aún no están disponibles. Puedes registrar pagos en efectivo o por transferencia.','Online payments are not available yet. You can record cash or bank transfer payments.','Os pagamentos online ainda não estão disponíveis. Pode registar pagamentos em numerário ou por transferência.')}</p>
 {ready&&['owner','admin'].includes(member.role)&&entities.map(entity=>{const connection=connections.find(c=>c.billing_entity_id===entity.id);return <details className="app-details" key={entity.id}><summary>{entity.name}: {connection?.charges_enabled?tr(locale,'habilitada en sandbox','enabled in sandbox','ativa no sandbox'):tr(locale,'alta pendiente','onboarding pending','registo pendente')}</summary><ActionForm action={stripeAction} locale={locale} label={tr(locale,'Continuar alta en Stripe','Continue Stripe onboarding','Continuar registo no Stripe')} disabled={!writable}>{fields('connect',entity.id)}</ActionForm></details>})}
 <Link className="button button-outline" href={'/'+locale+'/app/o/'+org.slug+'/students'}>{tr(locale,'Asignar cuota y crear enlace desde la ficha del alumno','Assign a membership and create a link from the student record','Atribuir quota e criar link na ficha do aluno')}</Link>
 {contracts.map(c=><details className="app-details" key={c.id}><summary>{students.find(s=>s.id===c.student_id)?.name||t.students}: {c.status==='active'?t.active:c.status==='cancelled'?tr(locale,'Cancelada','Cancelled','Cancelada'):t.pending}</summary><Link className="button button-outline" href={'/'+locale+'/app/o/'+org.slug+'/students/'+c.student_id+'#billing'}>{tr(locale,'Ver cuota, enlace y baja','View membership, link and cancellation','Ver quota, link e cancelamento')}</Link></details>)}

 </section>;
}
