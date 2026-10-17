'use client';
import {useState} from 'react';
import Link from './academy-link';
import {tr} from '@/content/private-app';
import type {Locale} from '@/content/public-site';
import {formatMoney} from '@/lib/payments/money';
import {availableTuitionProviders,initialTuitionProvider,type TuitionOptions,type TuitionProvider} from '@/lib/payments/tuition-options';

export function ContractPaymentFields({locale,plans,options,settingsHref}:{
 locale:Locale;plans:{id:string;name:string;amount:number;interval:string}[];options:TuitionOptions;settingsHref:string;
}) {
 const [planId,setPlanId]=useState(plans[0]?.id||'');
 const plan=plans.find(p=>p.id===planId)||plans[0];
 const available=availableTuitionProviders(plan?.interval||'',options);
 const [provider,setProvider]=useState<TuitionProvider|''>(()=>initialTuitionProvider(plan?.interval||'',options));
 const selected=available.includes(provider as TuitionProvider)?provider:'';
 return <>
  <label>{tr(locale,'Plan','Plan','Plano')}<select name="plan_id" required value={planId} onChange={event=>{
   const next=plans.find(p=>p.id===event.target.value)!;setPlanId(next.id);
   // A plan change must not silently replace an unavailable online method with cash.
   if(!availableTuitionProviders(next.interval,options).includes(provider as TuitionProvider))setProvider('');
  }}>{plans.map(p=><option key={p.id} value={p.id}>{p.name} ({formatMoney(p.amount,locale)})</option>)}</select></label>
  <label>{tr(locale,'Cómo se cobra esta cuota','How this membership is paid','Como se cobra esta quota')}
   <select name="provider" required value={selected} onChange={event=>setProvider(event.target.value as TuitionProvider|'')}>
    <option value="" disabled>{tr(locale,'Elige una forma de cobro','Choose a collection method','Escolha uma forma de cobrança')}</option>
    {available.map(value=><option key={value} value={value}>{value==='manual'?tr(locale,'Efectivo o transferencia','Cash or bank transfer','Dinheiro ou transferência'):`${value==='stripe'?'Stripe':'Square'} (${tr(locale,'tarjeta de prueba','test card','cartão de teste')})`}</option>)}
   </select>
  </label>
  {!selected&&<p role="status" className="field-hint">{tr(locale,'La opción anterior no está disponible para este plan. Elige cómo cobrarlo.','The previous method is unavailable for this plan. Choose how to collect it.','A opção anterior não está disponível para este plano. Escolha como o cobrar.')}</p>}
  <p className="field-hint">{selected==='manual'?tr(locale,'Registrarás el pago cuando recibas el dinero.','Record the payment once you receive the money.','Registe o pagamento quando receber o dinheiro.'):selected?tr(locale,'Después de guardar, comparte el enlace para que el pagador introduzca su tarjeta.','After saving, share the link so the payer can enter their card.','Depois de guardar, partilhe o link para o pagador introduzir o cartão.'):null} <Link className="tuition-inline-link" href={settingsHref}>{tr(locale,'Ver opciones de cobro','View collection options','Ver opções de cobrança')}</Link></p>
 </>;
}
