'use client';
import {useState} from 'react';
import type {Locale} from '@/content/public-site';
import {tr} from '@/content/private-app';
import {formatMoney,parseAmount} from '@/lib/payments/money';

export function MembershipPriceFields({locale}:{locale:Locale}){
 const [kind,setKind]=useState('month'),[amount,setAmount]=useState(''),[fee,setFee]=useState(''),[withFee,setWithFee]=useState(false);
 const t=(es:string,en:string,pt:string)=>tr(locale,es,en,pt);
 const applies=kind==='month'&&withFee;
 let monthly=0,initial=0;try{monthly=parseAmount(amount);initial=applies?parseAmount(fee):0;}catch{monthly=0;}
 return <>
  <label>{t('Tipo de cuota','Membership type','Tipo de quota')}<select name="interval" value={kind} onChange={e=>setKind(e.target.value)}><option value="month">{t('Mensual, desde el alta','Monthly, from the start date','Mensal, desde a adesão')}</option><option value="once">{t('Mes suelto, sin renovación','Single month, no renewal','Mês avulso, sem renovação')}</option><option value="enrolment">{t('Solo matrícula','Enrolment only','Apenas inscrição')}</option></select></label>
  <label>{kind==='month'?t('Precio al mes (EUR)','Monthly price (EUR)','Preço mensal (EUR)'):t('Importe (EUR)','Amount (EUR)','Valor (EUR)')}<input name="amount" inputMode="decimal" required value={amount} onChange={e=>setAmount(e.target.value)} placeholder="75,00"/></label>
  {kind==='month'&&<label className="checkbox-label membership-fee-toggle"><input type="checkbox" checked={withFee} onChange={e=>setWithFee(e.target.checked)}/>{t('Añadir matrícula al primer pago','Add enrolment to the first payment','Adicionar inscrição ao primeiro pagamento')}</label>}
  {applies?<><label>{t('Matrícula, una sola vez (EUR)','One-time enrolment fee (EUR)','Inscrição, uma única vez (EUR)')}<input name="enrolment_fee" inputMode="decimal" required value={fee} onChange={e=>setFee(e.target.value)} placeholder="30,00"/></label><p className="field-hint">{t('Al asignar esta tarifa podrás eximir a quienes ya eran alumnos. Las cuotas actuales no cambian.','When assigning this price, you can exempt existing students. Current memberships stay unchanged.','Ao atribuir esta tarifa, pode isentar alunos antigos. As quotas atuais não mudam.')}</p></>:<input type="hidden" name="enrolment_fee" value="0"/>}
  {kind==='month'&&monthly>0&&<p className="app-notice" role="status">{t('Primer pago','First payment','Primeiro pagamento')}: <strong>{formatMoney(monthly+initial,locale)}</strong>. {t('Después','Then','Depois')}: <strong>{formatMoney(monthly,locale)} {t('al mes','per month','por mês')}</strong>.</p>}
 </>;
}
