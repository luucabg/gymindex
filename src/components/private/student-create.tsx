'use client';
import {createContext,useContext,useEffect,useId,useRef,type ReactNode} from 'react';
import {Plus,X} from 'lucide-react';
import type {Locale} from '@/content/public-site';
import {privateCopy,tr} from '@/content/private-app';
const OpenStudent=createContext<()=>void>(()=>{});
export function StudentCreate({locale,form,children}:{locale:Locale;form:ReactNode;children:ReactNode}){
 const dialog=useRef<HTMLDialogElement>(null),title=useId();
 useEffect(()=>{const openFromLink=()=>{if(location.hash==='#new')dialog.current?.showModal();};openFromLink();window.addEventListener('hashchange',openFromLink);return()=>window.removeEventListener('hashchange',openFromLink);},[]);
 const busy=()=>Boolean(dialog.current?.querySelector('form[aria-busy=true]'));
 const close=()=>{if(!busy())dialog.current?.close();};
 return <OpenStudent.Provider value={()=>{dialog.current?.showModal();dialog.current?.querySelector<HTMLInputElement>('input[name=name]')?.focus();}}>{children}
  <dialog ref={dialog} className="student-create-dialog" aria-labelledby={title} onClose={()=>{if(location.hash==='#new')history.replaceState(history.state,'',location.pathname+location.search);}} onCancel={e=>{if(busy())e.preventDefault();}} onClick={e=>{if(e.target===dialog.current)close();}}>
   <header><div><h2 id={title}>{privateCopy[locale].addStudent}</h2><p>{tr(locale,'Empieza con su nombre, sede y deporte. Podrás completar la ficha después.','Start with their name, location and discipline. Complete the profile afterwards.','Comece pelo nome, unidade e modalidade. Poderá completar a ficha depois.')}</p></div><button type="button" onClick={close} aria-label={tr(locale,'Cerrar','Close','Fechar')}><X size={20} aria-hidden/></button></header>
   <div className="student-create-content">{form}</div>
  </dialog>
 </OpenStudent.Provider>;
}
export function StudentCreateButton({locale}:{locale:Locale}){const open=useContext(OpenStudent);return <button type="button" className="button button-blue" onClick={open}><Plus size={17} aria-hidden/>{privateCopy[locale].addStudent}</button>;}
