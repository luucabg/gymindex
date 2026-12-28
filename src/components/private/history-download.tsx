'use client';
import {useEffect,useRef,useState} from 'react';
import {Download} from 'lucide-react';
import type {Locale} from '@/content/public-site';
import {tr} from '@/content/private-app';

export function HistoryDownload({locale,label,primary=false}:{locale:Locale;label:string;primary?:boolean}){
 const [state,setState]=useState<'ready'|'pending'|'expired'|'failed'|'large'|'changed'>('ready');
 const active=useRef<AbortController|null>(null);
 useEffect(()=>()=>active.current?.abort(),[]);
 const t=(es:string,en:string,pt:string)=>tr(locale,es,en,pt);
 const download=async()=>{
  if(active.current)return;
  const controller=new AbortController();
  active.current=controller;
  setState('pending');
  try{
   const response=await fetch('/api/student-history',{cache:'no-store',signal:controller.signal});
   if(!response.ok){
    setState(response.status===401?'expired':response.status===413?'large':response.status===409?'changed':'failed');
    return;
   }
   if(!response.headers.get('content-type')?.startsWith('application/json')||
    !response.headers.get('content-disposition')?.startsWith('attachment'))throw new Error('invalid_export');
   const file=await response.blob();
   if(controller.signal.aborted)return;
   const link=document.createElement('a');
   link.href=URL.createObjectURL(file);
   link.download='gymindex-sports-history.json';
   document.body.append(link);link.click();link.remove();
   window.setTimeout(()=>URL.revokeObjectURL(link.href),30000);
   setState('ready');
  }catch{
   if(!controller.signal.aborted)setState('failed');
  }finally{active.current=null;}
 };
 return <div className="student-download">
  <a className={primary?'button button-outline':'back-link'} href="/api/student-history" download
   aria-disabled={state==='pending'} aria-busy={state==='pending'} onClick={event=>{event.preventDefault();void download();}}>
   {primary&&<Download size={18} aria-hidden/>}
   {state==='pending'?t('Preparando archivo…','Preparing file…','A preparar ficheiro…'):label}
  </a>
  {state==='expired'&&<p role="alert"><a href={`/${locale}/login?next=${encodeURIComponent('/'+locale+'/training')}`}>{t('Vuelve a iniciar sesión para descargar el historial.','Sign in again to download your history.','Volte a entrar para descarregar o histórico.')}</a></p>}
  {state==='failed'&&<p role="alert">{t('No se pudo descargar el historial. Comprueba la conexión y vuelve a intentarlo.','Could not download your history. Check your connection and try again.','Não foi possível descarregar o histórico. Verifique a ligação e tente novamente.')}</p>}
  {state==='changed'&&<p role="alert">{t('El historial cambió durante la descarga. Vuelve a intentarlo.','Your history changed during the download. Try again.','O histórico mudou durante a transferência. Tente novamente.')}</p>}
  {state==='large'&&<p role="alert">{t('Para descargar un historial de este tamaño, escribe a ','To download a history of this size, contact ','Para descarregar um histórico deste tamanho, contacte ')}<a href="mailto:soporte@gymindex.app">soporte@gymindex.app</a>.</p>}
 </div>;
}
