'use client';
import Script from 'next/script';
import {useEffect,useRef,useState,useId} from 'react';
import type {Locale} from '@/content/public-site';
import {tr} from '@/content/private-app';
import {squareEndpoints,type SquareEnvironment} from '@/lib/payments/square-environment';
type Card={attach:(el:HTMLElement)=>Promise<void>;destroy:()=>Promise<void>;tokenize:(options:unknown)=>Promise<{status:string;token?:string;errors?:{code?:string;message?:string}[]}>};
type SDK={payments:(app:string,location:string)=>{card:()=>Promise<Card>;setLocale:(locale:string)=>Promise<void>}};
export type SquareCardContext={environment?:SquareEnvironment;applicationId:string;location:string;operation:string;intent?:'STORE'|'CHARGE';amount?:number};
export function SquareCard({locale,context,submit,replacement=false}:{locale:Locale;context:SquareCardContext;submit:(source:string)=>Promise<boolean>;replacement?:boolean}){
 const element=useRef<HTMLDivElement>(null),card=useRef<Card|null>(null),[loaded,setLoaded]=useState(false),[ready,setReady]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState(''),[sent,setSent]=useState(false),id=useId();
 const [consent,setConsent]=useState(false);
 const t=(es:string,en:string,pt:string)=>tr(locale,es,en,pt);
 useEffect(()=>{
  if(!loaded)return;let active=true;let instance:Card|undefined;
  void(async()=>{try{
   const sdk=(window as unknown as {Square:SDK}).Square;
   const payments=sdk.payments(context.applicationId,context.location);
   await payments.setLocale(locale==='es'?'es-ES':'en-IE');
   instance=await payments.card();
   if(!active){await instance.destroy();return;}await instance.attach(element.current!);
   if(active){card.current=instance;setReady(true);}
  }catch{if(active)setError(tr(locale,'No se pudo cargar el formulario seguro. Recarga la página.','The secure form could not load. Reload this page.','Não foi possível carregar o formulário seguro. Recarregue a página.'));}})();
  return()=>{active=false;card.current=null;void instance?.destroy().catch(()=>{});};
 },[loaded,context.applicationId,context.location,locale]);
 return <section className="app-section" aria-labelledby={id}>
  <Script src={`${squareEndpoints[context.environment||'sandbox'].sdk}/v1/square.js`} onReady={()=>setLoaded(true)} onError={()=>setError(t('No se pudo conectar con Square.','Could not connect to Square.','Não foi possível ligar ao Square.'))}/>
  <h3 id={id}>{context.environment==='live'?t('Tarjeta','Card','Cartão'):t('Tarjeta de prueba','Test card','Cartão de teste')}</h3>
  <p className="field-hint">{t('Square recibe los datos de tarjeta de forma segura. gymindex no guarda su número ni su código de seguridad.','Square securely receives the card details. gymindex does not store the card number or security code.','O Square recebe os dados do cartão de forma segura. O gymindex não guarda o número nem o código de segurança.')}</p>
  <div ref={element} hidden={sent}/>{!ready&&!error&&!sent&&<p role="status">{t('Cargando formulario seguro…','Loading secure form…','A carregar formulário seguro…')}</p>}
  {replacement&&!sent&&<label className="checkbox-label"><input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)}/>{t('Autorizo a guardar esta tarjeta para las próximas cuotas.','I authorise saving this card for future membership payments.','Autorizo guardar este cartão para as próximas quotas.')}</label>}
  {error&&<p role="alert" className="app-alert">{error}</p>}
  {sent?<p role="status">{replacement?t('Tarjeta actualizada. Las cuotas pendientes siguen pendientes hasta su pago.','Card updated. Outstanding fees remain due until paid.','Cartão atualizado. As quotas pendentes mantêm-se até serem pagas.'):t('Solicitud enviada. Actualiza el estado para comprobar el pago.','Request sent. Refresh the status to check payment.','Pedido enviado. Atualize o estado para verificar o pagamento.')}</p>:<button className="button button-blue" disabled={!ready||busy||(replacement&&!consent)} onClick={async()=>{
   setBusy(true);setError('');try{
    if(context.intent==='CHARGE'&&(!Number.isSafeInteger(context.amount)||context.amount!<=0))throw new Error('invalid_amount');
    const result=await card.current!.tokenize({intent:context.intent||'STORE',...(context.intent==='CHARGE'?{amount:(context.amount!/100).toFixed(2),currencyCode:'EUR'}:{}),billingContact:{},customerInitiated:true,sellerKeyedIn:false});
    if(result.status!=='OK'||!result.token)throw new Error('card_validation_failed');
    if(await submit(result.token)){setSent(true);void card.current?.destroy().catch(()=>{});card.current=null;}
   }catch{setError(t('No se ha validado la tarjeta. Revisa los datos o prueba otra.','Card verification failed. Check the details or try another card.','Não foi possível validar o cartão. Verifique os dados ou tente outro.'));}finally{setBusy(false);}
  }}>{busy?t('Procesando…','Processing…','A processar…'):replacement?t('Guardar nueva tarjeta','Save new card','Guardar novo cartão'):t('Confirmar cuota con esta tarjeta','Confirm membership with this card','Confirmar quota com este cartão')}</button>}
 </section>;
}
