import {ActionForm} from './action-form';
import {ContextFields} from './fields';
import {billingAction} from '@/modules/billing/actions';
import {stripeAction} from '@/modules/billing/stripe-actions';
import {connectEnvironment,connectReady} from '@/lib/payments/connect-policy';
import {privateCopy,tr} from '@/content/private-app';
import type {Locale} from '@/content/public-site';
export function DueCorrection({locale,dueId}:{locale:Locale;dueId:string}){
 const t=privateCopy[locale];
 return <details className="app-details"><summary>{tr(locale,'Anular cuota sin saldo cobrado','Void a fee with no collected balance','Anular quota sem saldo recebido')}</summary><ActionForm action={billingAction} locale={locale} label={tr(locale,'Confirmar anulación','Confirm void','Confirmar anulação')}><ContextFields locale={locale} operation="void"/><input type="hidden" name="due_id" value={dueId}/><label>{t.reason}<input name="reason" minLength={3} maxLength={200} required/></label><p className="field-hint">{tr(locale,'El historial se conserva. No anula facturas emitidas por Stripe.','History is preserved. This does not void Stripe invoices.','O histórico é preservado. Não anula faturas emitidas pelo Stripe.')}</p></ActionForm></details>;
}
export function StripeRefund({locale,orgId,paymentId}:{locale:Locale;orgId:string;paymentId:string}){
 const t=privateCopy[locale];
 return <details className="app-details"><summary>{connectEnvironment()==='sandbox'?tr(locale,'Solicitar devolución de prueba','Request a test refund','Pedir reembolso de teste'):tr(locale,'Solicitar devolución en Stripe','Request a Stripe refund','Pedir reembolso no Stripe')}</summary><ActionForm action={stripeAction} locale={locale} label={tr(locale,'Confirmar solicitud','Confirm request','Confirmar pedido')} disabled={!connectReady()}><input type="hidden" name="locale" value={locale}/><input type="hidden" name="organization_id" value={orgId}/><input type="hidden" name="kind" value="refund"/><input type="hidden" name="target_id" value={paymentId}/><input type="hidden" name="request_id" value={crypto.randomUUID()}/><label>{t.amount} (EUR)<input name="amount" inputMode="decimal" required/></label><label>{t.reason}<input name="reason" minLength={3} maxLength={200} required/></label></ActionForm></details>;
}
export function ArchivePlan({locale,planId}:{locale:Locale;planId:string}){
 return <details className="app-details"><summary>{tr(locale,'Archivar plan','Archive plan','Arquivar plano')}</summary><ActionForm action={billingAction} locale={locale} label={tr(locale,'Confirmar archivo','Confirm archive','Confirmar arquivo')}><ContextFields locale={locale} operation="archive-plan"/><input type="hidden" name="plan_id" value={planId}/><p className="field-hint">{tr(locale,'Las suscripciones existentes mantienen su precio.','Existing subscriptions keep their price.','As subscrições existentes mantêm o preço.')}</p></ActionForm></details>;
}
