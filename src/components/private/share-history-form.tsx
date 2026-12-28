'use client';
import {useState} from 'react';
import {ActionForm} from './action-form';
import {ContextFields} from './fields';
import {tr} from '@/content/private-app';
import type {Locale} from '@/content/public-site';
import {studentAccountAction} from '@/modules/student-account/actions';

type Destination={id:string;name:string};

export function ShareHistoryForm({locale,source,targets}:{locale:Locale;source:string;targets:Destination[]}){
 const t=(es:string,en:string,pt:string)=>tr(locale,es,en,pt);
 const [selected,setSelected]=useState('');
 const [confirmed,setConfirmed]=useState(false);
 const recipient=targets.find(a=>a.id===selected);
 return <ActionForm locale={locale} action={studentAccountAction} label={t('Autorizar durante 30 días','Authorise for 30 days','Autorizar por 30 dias')}
  resetOnSuccess={false} submitDisabled={!recipient||!confirmed}>
  <ContextFields locale={locale} operation="share"/>
  <input type="hidden" name="source" value={source}/>
  <label>{t('Academia que podrá consultarlo','Academy allowed to view it','Academia que poderá consultar')}
   <select name="target" required value={selected} onChange={event=>{
    setSelected(event.target.value);
    setConfirmed(false);
   }}>
    <option value="" disabled>{t('Elige una academia','Choose an academy','Escolha uma academia')}</option>
    {targets.map(a=><option value={a.id} key={a.id}>{a.name}</option>)}
   </select>
  </label>
  <label className="choice">
   <input type="checkbox" name="confirmed" required disabled={!recipient} checked={confirmed} onChange={event=>setConfirmed(event.target.checked)}/>
   <span>{recipient&&<strong>{recipient.name}. </strong>}{t('Autorizo al personal que gestiona mi ficha en la academia seleccionada a consultar este historial deportivo durante 30 días.','I authorise staff who manage my profile at the selected academy to view this sports history for 30 days.','Autorizo o pessoal que gere a minha ficha na academia selecionada a consultar este histórico desportivo por 30 dias.')}</span>
  </label>
 </ActionForm>;
}
