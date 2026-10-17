"use client";
import {useActionState} from 'react';
import {changeSaasSeats} from '@/modules/billing/saas-actions';
import {formatMoney} from '@/lib/payments/money';
import {tr} from '@/content/private-app';
import type {Locale} from '@/content/public-site';

export function SaasSeatsForm({locale,org,limit}:{locale:Locale;org:string;limit:number}){
 const [state,action,pending]=useActionState(changeSaasSeats,{}),t=(es:string,en:string,pt:string)=>tr(locale,es,en,pt);
 if(limit>=10)return null;
 return <div className="app-section"><h3>{t('Ampliar sedes','Add location capacity','Ampliar locais')}</h3>
 <p>{t('Se actualiza tu suscripción actual. Verás el importe antes de confirmar.','Your existing subscription is updated. You will see the amount before confirming.','A subscrição atual é atualizada. Verá o valor antes de confirmar.')}</p>
 <form action={action} className="app-form" aria-busy={pending}><fieldset disabled={pending}>
  <input type="hidden" name="locale" value={locale}/><input type="hidden" name="organization_id" value={org}/>
  {state.quote?<><input type="hidden" name="quote_id" value={state.quote.id}/>
   <p>{t('Sedes totales','Total locations','Total de locais')}: <strong>{state.quote.seats}</strong></p>
   <p>{t('Importe a pagar ahora, calculado por Stripe','Amount due now, calculated by Stripe','Valor a pagar agora, calculado pelo Stripe')}: <strong>{formatMoney(state.quote.amount,locale)}</strong></p>
   <p>{t('Nueva tarifa base','New base price','Nova tarifa base')}: {formatMoney(state.quote.recurring,locale)} {state.quote.annual?t('al año','per year','por ano'):t('al mes','per month','por mês')}. {t('Impuestos aparte. Presupuesto válido durante 15 minutos.','Taxes extra. Quote valid for 15 minutes.','Impostos à parte. Orçamento válido durante 15 minutos.')}</p>
   <button className="button button-blue" type="submit" name="operation" value="confirm">{pending?t('Confirmando…','Confirming…','A confirmar…'):t('Confirmar ampliación y pago','Confirm expansion and payment','Confirmar ampliação e pagamento')}</button><button type="submit" name="operation" value="edit" className="button button-outline">{t('Cambiar número de sedes','Change location count','Alterar número de locais')}</button>
  </>:<><label>{t('Sedes totales que necesitas','Total locations needed','Total de locais necessários')}<select name="seats" defaultValue={limit+1}>{Array.from({length:10-limit},(_,i)=>limit+i+1).map(n=><option value={n} key={n}>{n}</option>)}</select></label>
   <button className="button button-outline" type="submit">{pending?t('Calculando…','Calculating…','A calcular…'):t('Consultar importe','Review amount','Consultar valor')}</button></>}
 </fieldset></form>
 {state.error&&<p role="alert" className="form-message error">{state.error}</p>}{state.success&&<p role="status" className="form-message success">{state.success}</p>}
 {state.invoiceUrl&&<a className="button button-blue" href={state.invoiceUrl}>{t('Completar pago en Stripe','Complete payment in Stripe','Concluir pagamento no Stripe')}</a>}
 </div>;
}
