'use client';
import {useState} from 'react';
import type {Locale} from '@/content/public-site';
import {tr} from '@/content/private-app';
import {billingAction} from '@/modules/billing/actions';
import {ActionForm} from './action-form';
import {ContextFields} from './fields';

export function StudentOpeningForm({locale,student,today}:{locale:Locale;student:string;today:string}){
 const [from,setFrom]=useState(''),[through,setThrough]=useState('');
 const next=through&&new Date(`${through}T12:00:00Z`);
 if(next&&!Number.isNaN(next.getTime()))next.setUTCDate(next.getUTCDate()+1);
 const starts=next&&!Number.isNaN(next.getTime())?next.toISOString().slice(0,10):'';
 const date=(value:string)=>new Intl.DateTimeFormat(locale,{dateStyle:'long',timeZone:'UTC'}).format(new Date(`${value}T12:00:00Z`));
 return <details className="app-details previous-paid-period"><summary>{tr(locale,'Ya ha pagado fuera de gymindex','Already paid outside gymindex','Já pagou fora do gymindex')}</summary>
  <p>{tr(locale,'Conserva los días pagados antes de asignar su nueva cuota.','Keep the days already paid for before assigning the new membership.','Conserve os dias já pagos antes de atribuir a nova quota.')}</p>
  <ActionForm action={billingAction} locale={locale} label={tr(locale,'Guardar período pagado','Save paid period','Guardar período pago')} resetOnSuccess={false}>
   <ContextFields locale={locale} operation="opening"/><input type="hidden" name="student_id" value={student}/>
   <label>{tr(locale,'Dónde pagó','Where they paid','Onde pagou')}<input name="source" minLength={2} maxLength={100} required placeholder={tr(locale,'Plataforma anterior, banco…','Previous platform, bank…','Plataforma anterior, banco…')}/></label>
   <div className="form-row">
    <label>{tr(locale,'Primer día pagado','First paid day','Primeiro dia pago')}<input type="date" name="paid_from" required min="2000-01-01" max={today} value={from} onChange={e=>setFrom(e.target.value)}/></label>
    <label>{tr(locale,'Pagado hasta, incluido','Paid through, inclusive','Pago até, inclusive')}<input type="date" name="paid_through" required min={from||'2000-01-01'} value={through} onChange={e=>setThrough(e.target.value)}/></label>
   </div>
   {starts&&from&&through>=from&&<p className="app-notice" role="status">{tr(locale,`La nueva cuota podrá empezar el ${date(starts>today?starts:today)}. No se volverán a cobrar estos días.`,`The new membership can start on ${date(starts>today?starts:today)}. These days will not be charged again.`,`A nova quota poderá começar em ${date(starts>today?starts:today)}. Estes dias não serão cobrados novamente.`)}</p>}
   <label className="checkbox-label"><input type="checkbox" name="legacy_stopped" required/>{tr(locale,'He detenido la renovación anterior, o no había cobro automático.','I have stopped the previous renewal, or there was no automatic payment.','Cancelei a renovação anterior, ou não havia cobrança automática.')}</label>
   <p className="field-hint">{tr(locale,'gymindex no cancela la otra plataforma. Este registro no cobra dinero ni cuenta como un ingreso nuevo.','gymindex does not cancel the other platform. This record does not charge money or count as new income.','O gymindex não cancela a outra plataforma. Este registo não cobra dinheiro nem conta como uma nova receita.')}</p>
  </ActionForm>
 </details>;
}
