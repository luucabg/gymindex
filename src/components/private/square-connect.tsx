'use client';
import {useState} from 'react';
import {tr} from '@/content/private-app';
import type {Locale} from '@/content/public-site';
import {squareEndpoints,type SquareEnvironment} from '@/lib/payments/square-environment';
export function SquareConnect({locale,entity,connected,environment='sandbox'}:{locale:Locale;entity:string;connected:boolean;environment?:SquareEnvironment}){
 const [busy,setBusy]=useState(false),[error,setError]=useState(false);
 return <div><button type="button" className="button button-blue" disabled={busy} onClick={async()=>{
  setBusy(true);setError(false);
  try{
   const form=new FormData();form.set('entity',entity);form.set('locale',locale);
   const response=await fetch('/api/square/oauth/start',{method:'POST',body:form});
   if(!response.ok)throw new Error();const {url,environment:returnedEnvironment}=await response.json();
   if(returnedEnvironment!==environment||new URL(url).origin!==squareEndpoints[environment].api)throw new Error();window.location.assign(url);
  }catch{setError(true);setBusy(false);}
 }}>{busy?tr(locale,'Conectando…','Connecting…','A ligar…'):connected?tr(locale,'Renovar conexión','Reconnect','Renovar ligação'):environment==='live'?tr(locale,'Conectar Square','Connect Square','Ligar Square'):tr(locale,'Conectar Square Sandbox','Connect Square Sandbox','Ligar Square Sandbox')}</button>
 {error&&<p role="alert">{tr(locale,'No se pudo abrir Square. Vuelve a intentarlo.','Could not open Square. Please try again.','Não foi possível abrir o Square. Tente novamente.')}</p>}</div>;
}
