'use client';
import {useEffect,useRef,useState,type ReactNode} from 'react';
import {Check,Download,FileText,PenLine,X} from 'lucide-react';
import {ConsentSigning} from './consent-signing';
import type {Locale} from '@/content/public-site';
import {tr} from '@/content/private-app';
export function ConsentFlow({locale,policyLocale,id,policyId,studentId,studentName,minor,children}:{locale:Locale;policyLocale:Locale;id:string;policyId:string;studentId:string;studentName:string;minor:boolean;children:ReactNode}){
 const dialog=useRef<HTMLDialogElement>(null),scroller=useRef<HTMLDivElement>(null),end=useRef<HTMLDivElement>(null),[read,setRead]=useState(false),[atEnd,setAtEnd]=useState(false);
 useEffect(()=>{const root=scroller.current,target=end.current;if(!root||!target)return;const observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting))setAtEnd(true);},{root,threshold:1});observer.observe(target);return()=>observer.disconnect();},[]);
 const pdf=`/api/consent-document?student=${studentId}&policy=${policyId}&download=1`;
 return <div className="consent-flow">
  <ol className="consent-steps" aria-label={tr(locale,'Pasos para autorizar','Consent steps','Passos para autorizar')}><li className={read?'done':'current'}><span>{read?<Check size={16} aria-hidden/>:'1'}</span>{tr(locale,'Leer el documento','Read the document','Ler o documento')}</li><li className={read?'current':''}><span>2</span>{tr(locale,'Comprobar y firmar','Check and sign','Verificar e assinar')}</li></ol>
  <div className="consent-flow-actions"><button className={`button ${read?'button-outline':'button-blue'}`} type="button" onClick={()=>dialog.current?.showModal()}><FileText size={18} aria-hidden/>{read?tr(locale,'Volver a leer','Read again','Ler novamente'):tr(locale,'Leer documento','Read document','Ler documento')}</button><a className="button button-outline" href={pdf}><Download size={17} aria-hidden/>{tr(locale,'Descargar PDF','Download PDF','Descarregar PDF')}</a></div>
  <dialog ref={dialog} className="consent-reader" onClick={e=>{if(e.target===dialog.current)dialog.current?.close();}}>
   <header><div><p>{tr(locale,'Documento de consentimiento','Consent document','Documento de consentimento')}</p><h2>{studentName}</h2></div><button type="button" onClick={()=>dialog.current?.close()} aria-label={tr(locale,'Cerrar documento','Close document','Fechar documento')}><X size={20} aria-hidden/></button></header>
   <div ref={scroller} className="consent-reader-scroll" tabIndex={0} aria-label={tr(locale,'Contenido del documento','Document contents','Conteúdo do documento')}>{children}<div ref={end} className="consent-reader-end"><Check size={18} aria-hidden/>{tr(locale,'Fin del documento','End of document','Fim do documento')}</div></div>
   <footer><p>{atEnd?tr(locale,'Puedes volver a consultar el documento antes de firmar.','You can read the document again before signing.','Pode voltar a consultar o documento antes de assinar.'):tr(locale,'Lee hasta el final para continuar.','Read to the end to continue.','Leia até ao fim para continuar.')}</p><button className="button button-blue" type="button" disabled={!atEnd} onClick={()=>{setRead(true);dialog.current?.close();}}><PenLine size={17} aria-hidden/>{tr(locale,'Continuar a la firma','Continue to signature','Continuar para a assinatura')}</button></footer>
  </dialog>
  {read&&<div className="consent-signing-step"><h3>{tr(locale,'Comprobar identidad y firmar','Check identity and sign','Verificar identidade e assinar')}</h3><p>{tr(locale,'Entrega el dispositivo al alumno o a su representante. El responsable de la academia debe estar presente.','Hand the device to the student or their representative. The academy staff witness must be present.','Entregue o dispositivo ao aluno ou ao representante. O responsável da academia deve estar presente.')}</p><ConsentSigning locale={locale} policyLocale={policyLocale} id={id} policyId={policyId} studentId={studentId} studentName={studentName} minor={minor}/></div>}
 </div>;
}
