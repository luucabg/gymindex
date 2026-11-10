"use client";

import {useSyncExternalStore,type ReactNode} from 'react';
import {tr} from '@/content/private-app';
import type {Locale} from '@/content/public-site';

const eventName='gymindex:overview-deferred';
function subscribe(callback:()=>void){
 window.addEventListener(eventName,callback);
 window.addEventListener('storage',callback);
 return()=>{window.removeEventListener(eventName,callback);window.removeEventListener('storage',callback);};
}

export function DeferredOverview({locale,scope,date,title,children}:{locale:Locale;scope:string;date:string;title:string;children:ReactNode}){
 const key=`gymindex:overview:${scope}`;
 const deferred=useSyncExternalStore(subscribe,()=>{
  try{return localStorage.getItem(key)===date;}catch{return false;}
 },()=>false);

 function toggle(){
  try{if(deferred)localStorage.removeItem(key);else localStorage.setItem(key,date);}catch{return;}
  window.dispatchEvent(new Event(eventName));
 }

 return <section className="overview-deferred">
  <div className="section-toolbar">
   <h3>{title}</h3>
   <button type="button" className="overview-defer" onClick={toggle}>{deferred?tr(locale,'Volver a mostrar','Show again','Voltar a mostrar'):tr(locale,'Posponer hasta mañana','Snooze until tomorrow','Adiar até amanhã')}</button>
  </div>
  {deferred?<p className="field-hint" role="status">{tr(locale,'Pospuesto en este dispositivo.','Snoozed on this device.','Adiado neste dispositivo.')}</p>:children}
 </section>;
}
