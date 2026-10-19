"use client";
import {useActionState,useEffect,useRef,useTransition} from 'react';
import {useRouter} from 'next/navigation';
import {Building2,LoaderCircle} from 'lucide-react';
import Link from './academy-link';
import {changeSaasSeats} from '@/modules/billing/saas-actions';
import {formatMoney} from '@/lib/payments/money';
import {tr} from '@/content/private-app';
import type {Locale} from '@/content/public-site';

export function SaasSeatsForm({locale,org,limit,locationsHref,renewalDate}:{locale:Locale;org:string;limit:number;locationsHref:string;renewalDate?:string}){
 const [state,action,pending]=useActionState(changeSaasSeats,{}),[refreshing,startRefresh]=useTransition(),router=useRouter();
 const selectedSeats=Number.isInteger(state.selectedSeats)&&state.selectedSeats!>limit&&state.selectedSeats!<=10?state.selectedSeats:limit+1;
 const heading=useRef<HTMLHeadingElement>(null);
 useEffect(()=>{if(state.quote||state.requestedSeats)heading.current?.focus({preventScroll:true});},[state.quote,state.requestedSeats]);
 const t=(es:string,en:string,pt:string)=>tr(locale,es,en,pt);
 const complete=state.confirmed||Boolean(state.requestedSeats&&limit>=state.requestedSeats);
 if(limit>=10&&!state.requestedSeats)return null;
 return <section className="saas-expansion" aria-label={t('Añadir sedes a la suscripción','Add locations to your subscription','Adicionar locais à subscrição')}>
  <div className="saas-expansion-heading"><Building2 size={24} aria-hidden="true"/><div><h3 ref={heading} tabIndex={-1}>{state.quote?t('Revisa la ampliación','Review your expansion','Reveja a ampliação'):t('Añadir otra sede','Add another location','Adicionar outro local')}</h3><p>{t('Todas tus sedes, una sola suscripción.','All your locations, one subscription.','Todos os seus locais, uma só subscrição.')}</p></div></div>
  {complete?<><p role="status" className="form-message success">{t('Ampliación confirmada. Ya puedes crear tu nueva sede.','Expansion confirmed. You can now create your new location.','Ampliação confirmada. Já pode criar o seu novo local.')}</p><Link className="button button-blue" href={`${locationsHref}?edit=new#location-editor`}>{t('Poner nombre a la nueva sede','Name the new location','Dar nome ao novo local')}</Link></>:state.requestedSeats?<>
   <p role="status">{state.success}</p>
   {state.invoiceUrl&&<a className="button button-blue" href={state.invoiceUrl}>{t('Completar pago en Stripe','Complete payment in Stripe','Concluir pagamento no Stripe')}</a>}
   <button className="button button-outline" type="button" disabled={refreshing} onClick={()=>startRefresh(()=>router.refresh())}>{refreshing?t('Comprobando…','Checking…','A verificar…'):t('Comprobar si ya está activa','Check activation','Verificar se já está ativo')}</button>
  </>:<form action={action} className="app-form" aria-busy={pending}><fieldset disabled={pending}>
   <input type="hidden" name="locale" value={locale}/><input type="hidden" name="organization_id" value={org}/>
   {state.quote?<>
    <input type="hidden" name="quote_id" value={state.quote.id}/>
    <dl className="saas-quote"><div><dt>{t('Sedes tras la ampliación','Locations after expansion','Locais após a ampliação')}</dt><dd>{state.quote.seats}</dd></div><div className="saas-quote-total"><dt>{t('A pagar hoy','Due today','A pagar hoje')}</dt><dd>{formatMoney(state.quote.amount,locale)}</dd></div><div><dt>{t('Tarifa del equipo antes de descuentos','Team price before discounts','Preço da equipa antes de descontos')}</dt><dd>{formatMoney(state.quote.recurring,locale)} <small>{state.quote.annual?t('al año','per year','por ano'):t('al mes','per month','por mês')}</small></dd></div></dl>
    <p>{t('El importe de hoy lo calcula Stripe para el tiempo que queda de tu período, incluidos los ajustes aplicables.','Stripe calculates today’s amount for the time left in your billing period, including applicable adjustments.','O Stripe calcula o valor de hoje para o tempo restante do período, incluindo os ajustes aplicáveis.')}</p>
    <p className="field-hint">{renewalDate?t(`Todas las sedes se renovarán juntas el ${renewalDate}.`,`All locations renew together on ${renewalDate}.`,`Todos os locais serão renovados em conjunto em ${renewalDate}.`):t('Todas las sedes conservan la fecha de renovación de tu suscripción.','All locations keep your subscription’s renewal date.','Todos os locais mantêm a data de renovação da subscrição.')} {t('Este importe es válido durante 15 minutos.','This quote is valid for 15 minutes.','Este orçamento é válido durante 15 minutos.')}</p>
    <div className="saas-expansion-actions"><button className="button button-blue" type="submit" name="operation" value="confirm">{pending?<><LoaderCircle className="loading-spin" size={18} aria-hidden="true"/>{t('Confirmando…','Confirming…','A confirmar…')}</>:t(`Confirmar y pagar ${formatMoney(state.quote.amount,locale)}`,`Confirm and pay ${formatMoney(state.quote.amount,locale)}`,`Confirmar e pagar ${formatMoney(state.quote.amount,locale)}`)}</button><button type="submit" name="operation" value="edit" className="button button-outline">{t('Volver','Back','Voltar')}</button></div>
   </>:<>
    <p>{t('Cada sede adicional: 29 €/mes, o 290 €/año con el plan anual. Se añade a tu suscripción actual.','Each additional location: €29/month, or €290/year on the annual plan. Added to your existing subscription.','Cada local adicional: 29 €/mês, ou 290 €/ano no plano anual. É adicionado à subscrição atual.')}</p>
    <label>{t('¿Cuántas sedes quieres añadir?','How many locations would you like to add?','Quantos locais pretende adicionar?')}<select name="seats" defaultValue={selectedSeats}>{Array.from({length:10-limit},(_,i)=>limit+i+1).map(n=><option value={n} key={n}>{t(`${n-limit} ${n-limit===1?'sede nueva':'sedes nuevas'} (${n} en total)`,`${n-limit} new ${n-limit===1?'location':'locations'} (${n} total)`,`${n-limit} ${n-limit===1?'novo local':'novos locais'} (${n} no total)`)}</option>)}</select></label>
    <button className="button button-blue" type="submit">{pending?<><LoaderCircle className="loading-spin" size={18} aria-hidden="true"/>{t('Calculando…','Calculating…','A calcular…')}</>:t('Ver importe antes de confirmar','Review amount before confirming','Ver valor antes de confirmar')}</button>
    <p className="field-hint">{t('Consultar el importe no realiza ningún cargo. Después podrás poner nombre y configurar cada nueva sede.','Reviewing the amount does not charge you. You can name and set up each new location afterwards.','Consultar o valor não efetua cobranças. Depois pode dar nome e configurar cada novo local.')}</p>
   </>}
  </fieldset></form>}
  {state.error&&<p role="alert" className="form-message error">{state.error}</p>}
 </section>;
}
