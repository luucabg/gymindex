'use client';
import {useEffect,useState} from 'react';
import {useRouter} from 'next/navigation';
import {LoaderCircle,ScanFace} from 'lucide-react';
import {tr} from '@/content/private-app';
import type {Locale} from '@/content/public-site';
export function RecognitionRefresh({locale}:{locale:Locale}){
 const router=useRouter();useEffect(()=>{let count=0;const timer=setInterval(()=>{if(document.visibilityState==='visible'&&navigator.onLine){router.refresh();if(++count>=12)clearInterval(timer);}},5000);return()=>clearInterval(timer);},[router]);
 return <p role="status" className="recognition-pending"><LoaderCircle size={18} className="switcher-spinner" aria-hidden/>{tr(locale,'En proceso. Puedes seguir trabajando y volver a esta ficha.','Processing. You can keep working and return to this page.','Em processamento. Pode continuar a trabalhar e voltar a esta ficha.')}</p>;
}
export function RecognitionStart({locale,kind,id}:{locale:Locale;kind:'enroll'|'class';id:string}){
 const [confirmed,setConfirmed]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState(false),router=useRouter();
 async function submit(){setBusy(true);setError(false);try{const r=await fetch('/api/recognition',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({kind,id,confirmed}),signal:AbortSignal.timeout(15000)});if(!r.ok)throw Error('queue');router.refresh();}catch{setError(true);}finally{setBusy(false);}}
 return <div className="recognition-start">{kind==='class'&&<label className="consent-check"><input type="checkbox" checked={confirmed} onChange={e=>setConfirmed(e.target.checked)}/>{tr(locale,'Todas las personas visibles han autorizado esta prueba de reconocimiento.','Every visible person has authorised this recognition test.','Todas as pessoas visíveis autorizaram este teste de reconhecimento.')}</label>}
  <button type="button" className="button button-blue" disabled={busy||(kind==='class'&&!confirmed)} onClick={()=>void submit()}>{busy?<LoaderCircle className="switcher-spinner" size={18} aria-hidden/>:<ScanFace size={18} aria-hidden/>}{busy?tr(locale,'Preparando…','Preparing…','A preparar…'):kind==='enroll'?tr(locale,'Preparar su referencia facial','Prepare facial reference','Preparar referência facial'):tr(locale,'Reconocer y revisar','Recognise and review','Reconhecer e rever')}</button>
  {error&&<p role="alert">{tr(locale,'No se ha podido iniciar. Comprueba el permiso firmado, la foto y que la sede tenga reconocimiento habilitado.','Could not start. Check signed consent, the photo and whether recognition is enabled for this location.','Não foi possível iniciar. Verifique o consentimento, a fotografia e se o reconhecimento está ativado nesta unidade.')}</p>}
 </div>;
}
