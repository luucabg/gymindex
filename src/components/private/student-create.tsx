'use client';
import {createContext,useContext,useEffect,useId,useRef,useState,type ReactNode} from 'react';
import {useUnsavedChanges} from './use-unsaved-changes';
import {containDialogFocus} from './dialog-focus';
import {Plus,X} from 'lucide-react';
import type {Locale} from '@/content/public-site';
import {privateCopy,tr} from '@/content/private-app';
const OpenStudent=createContext<()=>void>(()=>{});
export function StudentCreate({locale,form,children}:{locale:Locale;form:ReactNode;children:ReactNode}){
 const dialog=useRef<HTMLDialogElement>(null),title=useId(),[dirty,setDirty]=useState(false);
 useUnsavedChanges(dirty,tr(locale,'El alta aún no se ha guardado. ¿Salir y descartar lo que has escrito?','This student has not been saved. Leave and discard your entries?','O aluno ainda não foi guardado. Sair e descartar os dados introduzidos?'));
 useEffect(()=>{const openFromLink=()=>{if(location.hash==='#new'){dialog.current?.showModal();dialog.current?.querySelector<HTMLInputElement>('input[name=name]')?.focus();}};openFromLink();window.addEventListener('hashchange',openFromLink);return()=>window.removeEventListener('hashchange',openFromLink);},[]);
 const busy=()=>Boolean(dialog.current?.querySelector('form[aria-busy=true]'));
 const close=()=>{if(!busy())dialog.current?.close();};
 return <OpenStudent.Provider value={()=>{dialog.current?.showModal();dialog.current?.querySelector<HTMLInputElement>('input[name=name]')?.focus();}}>{children}
  <dialog ref={dialog} className="student-create-dialog" aria-labelledby={title} onKeyDown={containDialogFocus} onInput={()=>setDirty(true)} onChange={()=>setDirty(true)} onClose={()=>{if(location.hash==='#new')history.replaceState(history.state,'',location.pathname+location.search);}} onCancel={e=>{if(busy())e.preventDefault();}} onClick={e=>{if(e.target===dialog.current)close();}}>
   <header><div><h2 id={title}>{privateCopy[locale].addStudent}</h2><p>{tr(locale,'Empieza con su nombre, sede y deporte. Podrás completar la ficha después.','Start with their name, location and discipline. Complete the profile afterwards.','Comece pelo nome, unidade e modalidade. Poderá completar a ficha depois.')}</p></div><button type="button" onClick={close} aria-label={tr(locale,'Cerrar','Close','Fechar')}><X size={20} aria-hidden/></button></header>
   <div className="student-create-content">{form}<p className="field-hint">{tr(locale,'Si cierras este formulario, conservamos el borrador mientras sigas en esta lista.','Closing this form keeps your draft while you stay on this list.','Ao fechar o formulário, o rascunho mantém-se enquanto estiver nesta lista.')}</p></div>
  </dialog>
 </OpenStudent.Provider>;
}
export function StudentCreateButton({locale}:{locale:Locale}){const open=useContext(OpenStudent);return <button type="button" className="button button-blue" onClick={event=>{event.currentTarget.focus({preventScroll:true});open();}}><Plus size={17} aria-hidden/>{privateCopy[locale].addStudent}</button>;}
