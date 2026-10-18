"use client";
import {useEffect,useState,type ReactNode} from 'react';
import {useRouter,useSearchParams} from 'next/navigation';
import {tr} from '@/content/private-app';
import type {Locale} from '@/content/public-site';

export function SaasCheckoutReturn({locale,active,children}:{locale:Locale;active:boolean;children:ReactNode}){
 const router=useRouter(),params=useSearchParams(),returned=params.get('checkout')==='returned';
 const [expired,setExpired]=useState(false);
 useEffect(()=>{
  if(!returned)return;
  if(active){
   const url=new URL(window.location.href);url.searchParams.delete('checkout');
   router.replace(url.pathname+url.search+url.hash,{scroll:false});return;
  }
  // Hosted reconciliation runs every five minutes. Allow one cycle plus its
  // execution margin, with fewer refreshes and no requests from hidden tabs.
  const timer=setInterval(()=>{if(document.visibilityState==='visible')router.refresh();},15000);
  const timeout=setTimeout(()=>{clearInterval(timer);setExpired(true);},360000);
  return()=>{clearInterval(timer);clearTimeout(timeout);};
 },[returned,active,router]);
 if(!returned)return children;
 if(active)return children;
 return <div role="status" className="app-notice"><p>{expired?tr(locale,'La confirmación está tardando más de lo habitual. No repitas el pago. Puedes volver a esta página para comprobarlo.','Confirmation is taking longer than usual. Do not pay again. You can return to this page to check.','A confirmação está a demorar mais do que o habitual. Não repita o pagamento. Pode voltar a esta página para verificar.'):tr(locale,'Estamos confirmando tu suscripción con Stripe. Esta pantalla se actualizará automáticamente.','We are confirming your subscription with Stripe. This screen will update automatically.','Estamos a confirmar a sua subscrição com o Stripe. Este ecrã será atualizado automaticamente.')}</p>{expired&&<button className="button button-outline" onClick={()=>router.refresh()}>{tr(locale,'Comprobar estado','Check status','Verificar estado')}</button>}</div>;
}
