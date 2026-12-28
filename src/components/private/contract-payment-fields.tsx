'use client';
import {useState} from 'react';
import Link from './academy-link';
import {tr} from '@/content/private-app';
import type {Locale} from '@/content/public-site';
import {formatMoney} from '@/lib/payments/money';
import {nextSquareMonth} from '@/lib/payments/square-evidence';
import {availableTuitionProviders,initialTuitionProvider,type TuitionOptions,type TuitionProvider} from '@/lib/payments/tuition-options';

export function ContractPaymentFields({locale,plans,options,settingsHref,start,minimumStart,enrolmentRecorded=false}:{
 locale:Locale;plans:{id:string;name:string;amount:number;interval:string;enrolment_fee?:number}[];options:TuitionOptions;settingsHref:string;start?:string;minimumStart?:string;enrolmentRecorded?:boolean;
}) {
 const [planId,setPlanId]=useState(plans[0]?.id||'');
 const plan=plans.find(p=>p.id===planId)||plans[0];
 const available=availableTuitionProviders(plan?.interval||'',options);
 const [provider,setProvider]=useState<TuitionProvider|''>(()=>initialTuitionProvider(plan?.interval||'',options));
 const [choice,setChoice]=useState(''),[starts,setStarts]=useState(start||'');
 const fee=plan?.enrolment_fee&&choice==='charge'&&!enrolmentRecorded?plan.enrolment_fee:0;
 let renewal='';try{if(starts)renewal=nextSquareMonth(starts,starts);}catch{}
 const date=(value:string)=>new Intl.DateTimeFormat(locale,{dateStyle:'long',timeZone:'UTC'}).format(new Date(value+'T12:00:00Z'));
 const selected=available.includes(provider as TuitionProvider)?provider:'';
 return <>
  <label>{tr(locale,'Plan','Plan','Plano')}<select name="plan_id" required value={planId} onChange={event=>{
   const next=plans.find(p=>p.id===event.target.value)!;setPlanId(next.id);
   // A plan change must not silently replace an unavailable online method with cash.
   if(!availableTuitionProviders(next.interval,options).includes(provider as TuitionProvider))setProvider('');
  }}>{plans.map(p=><option key={p.id} value={p.id}>{p.name} ({formatMoney(p.amount,locale)}{p.enrolment_fee?` + ${formatMoney(p.enrolment_fee,locale)} ${tr(locale,'de matrícula','enrolment','de inscrição')}`:''})</option>)}</select></label>
  {!!plan?.enrolment_fee&&(enrolmentRecorded?<><input type="hidden" name="enrolment_choice" value="recorded"/><p className="field-hint">{tr(locale,'La matrícula ya está registrada. No se añade otra; cualquier deuda anterior se conserva.','Enrolment is already recorded. No new fee is added; any previous debt remains.','A inscrição já está registada. Não é adicionada outra; qualquer dívida anterior mantém-se.')}</p></>:<label>{tr(locale,'Matrícula de este alumno','This student’s enrolment','Inscrição deste aluno')}<select name="enrolment_choice" required value={choice} onChange={e=>setChoice(e.target.value)}><option value="" disabled>{tr(locale,'Elige si corresponde cobrarla','Choose whether it applies','Escolha se deve ser cobrada')}</option><option value="charge">{tr(locale,'Nueva alta, con matrícula','New student, with enrolment fee','Novo aluno, com inscrição')}</option><option value="existing">{tr(locale,'Sin matrícula por alta anterior','No fee, enrolled before it was introduced','Sem inscrição por adesão anterior')}</option><option value="paid_elsewhere">{tr(locale,'Ya pagó la matrícula fuera de gymindex','Enrolment already paid outside gymindex','Inscrição já paga fora do gymindex')}</option></select></label>)}
  {start!==undefined&&<label>{tr(locale,'Inicio de la cuota','Membership starts','Início da quota')}<input name="starts_on" type="date" required value={starts} min={minimumStart} onChange={e=>setStarts(e.target.value)}/></label>}
  {plan?.interval==='month'&&(!plan.enrolment_fee||enrolmentRecorded||choice)&&<div className="membership-summary" aria-live="polite"><dl><div><dt>{tr(locale,'Mensualidad','Monthly fee','Mensalidade')}</dt><dd>{formatMoney(plan.amount,locale)}</dd></div><div><dt>{tr(locale,'Matrícula, una sola vez','One-time enrolment','Inscrição, uma única vez')}</dt><dd>{formatMoney(fee,locale)}</dd></div><div><dt>{tr(locale,'Primer pago','First payment','Primeiro pagamento')}{starts&&<small>{tr(locale,'A partir del','From','A partir de')} {date(starts)}</small>}</dt><dd><strong>{formatMoney(plan.amount+fee,locale)}</strong></dd></div></dl><p>{tr(locale,'Después','Then','Depois')}: {formatMoney(plan.amount,locale)} {tr(locale,'al mes','per month','por mês')}.{selected!=='stripe'&&renewal&&` ${tr(locale,'Primera renovación','First renewal','Primeira renovação')}: ${date(renewal)}.`}</p><p className="field-hint">{selected==='stripe'?tr(locale,'Stripe calcula las renovaciones mensuales desde el primer pago.','Monthly renewals start from the first payment date on Stripe.','O Stripe calcula as renovações mensais a partir do primeiro pagamento.'):tr(locale,'Mismo día de cada mes. Si ese día no existe, se utiliza el último día del mes.','The same day each month, or the last day when that date does not exist.','No mesmo dia de cada mês, ou no último dia quando essa data não existir.')}</p></div>}
  <label>{tr(locale,'Cómo se cobra esta cuota','How this membership is paid','Como se cobra esta quota')}
   <select name="provider" required value={selected} onChange={event=>setProvider(event.target.value as TuitionProvider|'')}>
    <option value="" disabled>{tr(locale,'Elige una forma de cobro','Choose a collection method','Escolha uma forma de cobrança')}</option>
    {available.map(value=><option key={value} value={value}>{value==='manual'?tr(locale,'Efectivo o transferencia','Cash or bank transfer','Dinheiro ou transferência'):`${value==='stripe'?'Stripe':'Square'} (${(value==='stripe'?options.stripe_sandbox:options.square_sandbox)?tr(locale,'tarjeta de prueba','test card','cartão de teste'):tr(locale,'tarjeta','card','cartão')})`}</option>)}
   </select>
  </label>
  {selected==='stripe'&&<p className="field-hint">{options.stripe_sandbox?tr(locale,'Usa un correo ficticio terminado en @example.test.','Use a test email ending in @example.test.','Use um email fictício terminado em @example.test.'):tr(locale,'El correo del pagador es obligatorio para Stripe.','Stripe requires the payer’s email.','O email do pagador é obrigatório para o Stripe.')}</p>}
  {!selected&&<p role="status" className="field-hint">{tr(locale,'La opción anterior no está disponible para este plan. Elige cómo cobrarlo.','The previous method is unavailable for this plan. Choose how to collect it.','A opção anterior não está disponível para este plano. Escolha como o cobrar.')}</p>}
  <p className="field-hint">{selected==='manual'?tr(locale,'Registrarás el pago cuando recibas el dinero.','Record the payment once you receive the money.','Registe o pagamento quando receber o dinheiro.'):selected?tr(locale,'Después de guardar, comparte el enlace para que el pagador introduzca su tarjeta.','After saving, share the link so the payer can enter their card.','Depois de guardar, partilhe o link para o pagador introduzir o cartão.'):null} <Link className="tuition-inline-link" href={settingsHref}>{tr(locale,'Ver opciones de cobro','View collection options','Ver opções de cobrança')}</Link></p>
 </>;
}
