'use client';
import {useState,type MouseEvent} from 'react';
import type {Locale} from '@/content/public-site';
import {tr} from '@/content/private-app';

export function PaymentExport({href,label,locale}:{href:string;label:string;locale:Locale}){
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState('');
 async function download(event:MouseEvent<HTMLAnchorElement>){
  if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
  event.preventDefault();
  if(busy)return;
  setBusy(true);
  setError('');
  try{
   const response=await fetch(href,{cache:'no-store'});
   if(response.status===422){
    setError(tr(locale,
     'Hay demasiados pagos para un solo CSV. Elige un periodo más corto en Informes.',
     'Too many payments for one CSV. Choose a shorter period in Reports.',
     'Há demasiados pagamentos para um único CSV. Escolha um período mais curto em Relatórios.'));
    return;
   }
   if(!response.ok||!response.headers.get('content-type')?.startsWith('text/csv'))throw new Error('export_failed');
   const url=URL.createObjectURL(await response.blob());
   const link=document.createElement('a');
   link.href=url;
   link.download='gymindex-payments.csv';
   link.click();
   setTimeout(()=>URL.revokeObjectURL(url),60000);
  }catch{
   setError(tr(locale,'No se ha podido descargar el CSV. Vuelve a intentarlo.','Could not download the CSV. Please try again.','Não foi possível descarregar o CSV. Tente novamente.'));
  }finally{setBusy(false);}
 }
 return <><a href={href} className="button button-outline" aria-disabled={busy} aria-busy={busy} onClick={download}>
  {busy?tr(locale,'Preparando CSV…','Preparing CSV…','A preparar o CSV…'):label}
 </a>{error&&<p role="alert" className="form-message error">{error}</p>}</>;
}
