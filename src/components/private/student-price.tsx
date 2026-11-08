'use client';
import {useEffect,useId,useRef,useState,type FormEvent} from 'react';
import {Check,Clock3,LoaderCircle} from 'lucide-react';
import type {Locale} from '@/content/public-site';
import {tr} from '@/content/private-app';
import {formatMoney} from '@/lib/payments/money';
import {studentPriceAction,type PriceSummary,type PriceQuote,type PriceRequest} from '@/modules/billing/student-price-actions';
import {TaskDialog} from './task-dialog';
import '@/styles/student-price.css';

export function StudentPrice({locale,initial,writable}:{locale:Locale;initial:PriceSummary;writable:boolean}){
 const [summary,setSummary]=useState(initial),[amount,setAmount]=useState(String(initial.next_amount/100)),[temporary,setTemporary]=useState(false),[lastDay,setLastDay]=useState('');
 const [quote,setQuote]=useState<PriceQuote>(),[busy,setBusy]=useState(false),[error,setError]=useState(''),[dialogError,setDialogError]=useState(false),[notice,setNotice]=useState<''|'saved'|'cancelled'>(''),[cancelId,setCancelId]=useState('');
 const operation=useRef(''),lock=useRef(false),feedback=useRef<HTMLParagraphElement>(null),reviewTitle=useRef<HTMLHeadingElement>(null),formId=useId();
 useEffect(()=>{if(quote)reviewTitle.current?.focus();},[quote]);
 useEffect(()=>{if(!busy&&notice)feedback.current?.focus();},[busy,notice,summary]);
 const t=(es:string,en:string,pt:string)=>tr(locale,es,en,pt),money=(n:number)=>formatMoney(n,locale);
 const date=(d:string)=>new Intl.DateTimeFormat(locale,{dateStyle:'medium',timeZone:'UTC'}).format(new Date(d+'T12:00:00Z'));
 const inclusive=(d:string)=>new Date(Date.parse(d+'T12:00:00Z')-86400000).toISOString().slice(0,10);
 const latest=summary.changes.find(c=>c.status!=='cancelled'&&c.status!=='quoted'),pending=latest&&['queued','processing','cancelling','review','failed'].includes(latest.status);
 const renewing=summary.renews&&!summary.cancellation&&summary.status!=='cancelled';
 const eligible=writable&&summary.status==='active'&&summary.renews&&!summary.cancellation&&Boolean(summary.next_on)&&['manual','square'].includes(summary.provider);
 const scheduled=renewing&&latest&&latest.starts_on>summary.today&&latest.status==='confirmed';
 const errors:Record<string,string>={
  trial_expired:t('La academia está en modo consulta.','The academy is read-only.','A academia está em modo de consulta.'),
  access_denied:t('No tienes permiso para cambiar esta cuota.','You cannot change this membership.','Não tem permissão para alterar esta quota.'),
  price_quote_expired:t('La información ha cambiado. Revisa de nuevo el precio antes de confirmar.','Details have changed. Review the price again before confirming.','Os dados mudaram. Reveja o preço antes de confirmar.'),
  price_invoice_already_issued:t('La próxima cuota ya está emitida. Conservamos su importe; revisa los períodos de este alumno.','The next fee has already been issued. Its amount is unchanged; check this student’s periods.','A próxima quota já foi emitida. O valor mantém-se; verifique os períodos deste aluno.'),
  price_change_pending:t('Hay un cambio pendiente. Comprueba su estado antes de crear otro.','A change is pending. Check its status before creating another.','Existe uma alteração pendente. Verifique o estado antes de criar outra.'),
  price_change_scheduled:t('Ya hay un cambio programado. Anúlalo antes de preparar otro.','A change is already scheduled. Cancel it before preparing another.','Já existe uma alteração agendada. Anule-a antes de preparar outra.'),
  invalid_individual_price:t('Indica un precio entre 1 € y el precio del plan, y una fecha posterior al inicio del cambio.','Enter a price between €1 and the plan price, and an end date on or after the change starts.','Indique um preço entre 1 € e o preço do plano e uma data igual ou posterior ao início da alteração.'),
  square_not_configured:t('El cobro automático con Square aún no está activado aquí.','Automatic Square payments are not enabled here yet.','Os pagamentos automáticos Square ainda não estão ativos aqui.'),
  square_not_connected:t('Conecta Square en Cuotas y cobros antes de cambiar el precio.','Connect Square in Fees and payments before changing the price.','Ligue o Square em Quotas e pagamentos antes de alterar o preço.'),
  price_change_already_started:t('Este precio ya está vigente. Puedes preparar otro desde la próxima renovación.','This price is already active. You can prepare another from the next renewal.','Este preço já está em vigor. Pode preparar outro para a próxima renovação.'),
  price_duration_too_long:t('Elige una fecha dentro de los próximos diez años.','Choose a date within the next ten years.','Escolha uma data nos próximos dez anos.'),
  price_change_unavailable:t('Esta cuota no admite cambios ahora. Revisa su estado y sus fechas.','This membership cannot be changed now. Check its status and dates.','Esta quota não pode ser alterada agora. Verifique o estado e as datas.'),
 };
 async function call(action:PriceRequest['action'],id:string,agreed=false){
  if(lock.current)return;lock.current=true;setBusy(true);setError('');setDialogError(action==='quote'||action==='confirm');
  try{
   if(!navigator.onLine)throw new Error('offline');
   const result=await studentPriceAction({locale,action,id,contract:summary.contract,amount,lastDay:temporary?lastDay:undefined,agreed});
   if(result.error){setError(errors[result.error]||t('No hemos confirmado la operación. Conservamos tus datos; comprueba el estado antes de repetirla.','The operation is not confirmed. Your entries are kept; check status before repeating it.','A operação não está confirmada. Os dados foram conservados; verifique o estado antes de repetir.'));if(result.error==='price_quote_expired'){setQuote(undefined);operation.current='';}}
   else if(result.quote)setQuote(result.quote);
   else if(result.summary){setSummary(result.summary);setCancelId('');operation.current='';if(action==='confirm'){setNotice('saved');setQuote(undefined);}else if(action==='cancel')setNotice('cancelled');}
  }catch{setError(t('Sin conexión. Conservamos lo que has escrito. Si ya confirmaste, comprueba el estado al volver.','Offline. Your entries are kept. If you already confirmed, check status when reconnected.','Sem ligação. Os dados foram conservados. Se já confirmou, verifique o estado quando voltar.'));}
  finally{lock.current=false;setBusy(false);}
 }
 function preview(e:FormEvent<HTMLFormElement>){e.preventDefault();setNotice('');operation.current||=crypto.randomUUID();void call('quote',operation.current);}
 function changed(){operation.current='';setQuote(undefined);setNotice('');setError('');}
 const statusText=pending?latest.status==='cancelling'?t('Anulación pendiente de Square.','Cancellation pending with Square.','Anulação pendente no Square.'):
  ['review','failed'].includes(latest.status)?t('No hemos podido verificar este cambio con Square. Revisa la conexión antes de continuar.','We could not verify this change with Square. Check the connection before continuing.','Não foi possível verificar esta alteração no Square. Verifique a ligação antes de continuar.'):
   t('Square está confirmando el cambio. No hace falta crearlo otra vez.','Square is confirming the change. You do not need to create it again.','O Square está a confirmar a alteração. Não precisa de a criar novamente.'):
  scheduled?t(`Programado: ${money(latest.amount)} desde el ${date(latest.starts_on)}.`,`Scheduled: ${money(latest.amount)} from ${date(latest.starts_on)}.`,`Agendado: ${money(latest.amount)} a partir de ${date(latest.starts_on)}.`):notice==='cancelled'?t('Cambio anulado. Se mantiene el precio anterior.','Change cancelled. The previous price is kept.','Alteração anulada. Mantém-se o preço anterior.'):notice==='saved'?t('Cambio guardado.','Change saved.','Alteração guardada.'):'';
 return <div className="individual-price">
  <div className="individual-price-heading"><div><h3>{t('Precio de este alumno','This student’s price','Preço deste aluno')}</h3><p>{t('Plan general','Standard plan','Plano geral')}: {money(summary.base_amount)} {t('al mes','per month','por mês')}</p></div></div>
  <dl className="price-facts"><div><dt>{t('Período actual','Current period','Período atual')}</dt><dd>{money(summary.current_amount)}</dd></div><div><dt>{t('Próxima cuota confirmada','Next confirmed fee','Próxima quota confirmada')}</dt><dd>{renewing?money(summary.next_amount):t('No renueva','Does not renew','Não renova')}{renewing&&summary.next_on&&<small>{date(summary.next_on)}</small>}</dd></div></dl>
  {statusText&&<p ref={feedback} tabIndex={-1} className={`price-status ${pending?'pending':'confirmed'}`} role="status">{pending?<Clock3 size={18} aria-hidden/>:<Check size={18} aria-hidden/>}<span>{statusText}{latest?.ends_on&&latest.status==='confirmed'&&<small>{t('Precio especial hasta el','Special price through','Preço especial até')} {date(inclusive(latest.ends_on))}.</small>}</span></p>}
  <div className="price-actions">
   {eligible&&!pending&&!scheduled&&<TaskDialog locale={locale} title={t('Cambiar precio para este alumno','Change this student’s price','Alterar o preço deste aluno')} closeLabel={t('Cerrar','Close','Fechar')}>
    <form className="app-form" id={formId} aria-busy={busy} onSubmit={quote?e=>{e.preventDefault();void call('confirm',quote.id,true);}:preview}>
     {!quote?<><p className="field-hint">{t(`Desde la próxima renovación, el ${date(summary.next_on)}. Conserva el período ya pagado.`,`From the next renewal on ${date(summary.next_on)}. The paid period is kept.`,`A partir da próxima renovação, em ${date(summary.next_on)}. O período já pago mantém-se.`)}</p>
      <label>{t('Nuevo precio mensual (€)','New monthly price (€)','Novo preço mensal (€)')}<input name="individual_amount" inputMode="decimal" required value={amount} onChange={e=>{setAmount(e.target.value);changed();}} maxLength={10}/></label>
      <fieldset className="price-duration"><legend>{t('Duración','Duration','Duração')}</legend><label><input type="radio" name="price_duration" checked={!temporary} onChange={()=>{setTemporary(false);changed();}}/>{t('Sin fecha de fin','No end date','Sem data de fim')}</label><label><input type="radio" name="price_duration" checked={temporary} onChange={()=>{setTemporary(true);changed();}}/>{t('Hasta una fecha','Until a date','Até uma data')}</label></fieldset>
      {temporary&&<label>{t('Último día con este precio, incluido','Last day at this price, inclusive','Último dia com este preço, inclusive')}<input name="price_last_day" type="date" required min={summary.next_on} value={lastDay} onChange={e=>{setLastDay(e.target.value);changed();}}/></label>}
     </>:<><h3 ref={reviewTitle} tabIndex={-1}>{t('Revisa el cambio','Review the change','Reveja a alteração')}</h3><dl className="price-review"><div><dt>{t('Empieza el','Starts on','Começa em')}</dt><dd>{date(quote.starts_on)}</dd></div><div><dt>{t('Nuevo precio','New price','Novo preço')}</dt><dd>{money(quote.amount)} {t('al mes','per month','por mês')}</dd></div><div><dt>{t('Duración','Duration','Duração')}</dt><dd>{quote.ends_on?t(`Hasta el ${date(inclusive(quote.ends_on))}`,`Through ${date(inclusive(quote.ends_on))}`,`Até ${date(inclusive(quote.ends_on))}`):t('Sin fecha de fin','No end date','Sem data de fim')}</dd></div></dl>
      {quote.ends_on&&<div className="price-schedule"><h4>{t('Cuotas previstas','Scheduled fees','Quotas previstas')}</h4><ol>{quote.phases.map((p,i)=><li key={i}>{p.periods?t(`${p.periods} ${p.periods===1?'cuota':'cuotas'} de ${money(p.amount)}`,`${p.periods} ${p.periods===1?'fee':'fees'} of ${money(p.amount)}`,`${p.periods} ${p.periods===1?'quota':'quotas'} de ${money(p.amount)}`):t(`${money(p.amount)} al mes desde el ${date(quote.restores_on!)}`,`${money(p.amount)} per month from ${date(quote.restores_on!)}`,`${money(p.amount)} por mês a partir de ${date(quote.restores_on!)}`)}</li>)}</ol>{quote.phases.some(p=>p.amount!==quote.amount&&p.amount!==quote.base_amount)&&<p className="field-hint">{t('La última cuota combina los días al precio especial y los días al precio general.','The last fee combines days at the special and standard prices.','A última quota combina os dias ao preço especial e os dias ao preço geral.')}</p>}</div>}
      <p className="field-hint">{t('Los demás alumnos y las cuotas ya emitidas mantienen su precio.','Other students and already issued fees keep their prices.','Os outros alunos e as quotas já emitidas mantêm o preço.')}</p>
      <label className="checkbox-label"><input type="checkbox" required/>{t('He acordado este cambio con quien paga.','I have agreed this change with the payer.','Acordei esta alteração com quem paga.')}</label>
     </>}
     {error&&dialogError&&<p className="app-alert" role="alert">{error}</p>}
     <div className="price-actions"><button className="button button-blue" type="submit" disabled={busy}>{busy?<><LoaderCircle className="price-spinner" size={17} aria-hidden/>{t('Comprobando…','Checking…','A verificar…')}</>:quote?t('Confirmar cambio','Confirm change','Confirmar alteração'):t('Revisar cambio','Review change','Rever alteração')}</button>{quote&&<button type="button" className="button button-outline" disabled={busy} onClick={()=>{setQuote(undefined);operation.current='';setError('');}}>{t('Editar','Edit','Editar')}</button>}</div>
    </form>
   </TaskDialog>}
   {pending&&writable&&<button type="button" className="button button-outline" disabled={busy} onClick={()=>void call('status',latest.id)}>{busy?t('Comprobando…','Checking…','A verificar…'):t('Comprobar estado','Check status','Verificar estado')}</button>}
   {writable&&latest&&latest.starts_on>summary.today&&!summary.cancellation&&latest.status!=='cancelling'&&<button type="button" className="button button-outline" disabled={busy} onClick={()=>setCancelId(latest.id)}>{t('Anular cambio programado','Cancel scheduled change','Anular alteração agendada')}</button>}
  </div>
  {cancelId&&<form className="price-cancel" aria-busy={busy} onSubmit={e=>{e.preventDefault();void call('cancel',cancelId);}}><p>{t('¿Anular este cambio? Se conservará el precio que había antes.','Cancel this change? The previous price will be kept.','Anular esta alteração? O preço anterior será mantido.')}</p><button className="button button-outline" disabled={busy} type="submit">{t('Sí, anular cambio','Yes, cancel change','Sim, anular alteração')}</button><button className="button button-outline" disabled={busy} type="button" onClick={()=>setCancelId('')}>{t('Volver','Back','Voltar')}</button></form>}
  {error&&!dialogError&&<p className="app-alert" role="alert">{error}</p>}
  {summary.changes.length>0&&<details className="app-details"><summary>{t('Historial de precios','Price history','Histórico de preços')}</summary><ul className="checklist">{summary.changes.map(c=><li key={c.id}><span>{money(c.amount)}<small>{t('Desde','From','Desde')} {date(c.starts_on)}{c.ends_on?` / ${date(inclusive(c.ends_on))}`:''}</small></span><span>{c.status==='confirmed'?t('Confirmado','Confirmed','Confirmado'):c.status==='cancelled'?t('Anulado','Cancelled','Anulado'):['failed','review'].includes(c.status)?t('Revisar','Review','Rever'):t('Pendiente','Pending','Pendente')}</span></li>)}</ul></details>}
 </div>;
}
