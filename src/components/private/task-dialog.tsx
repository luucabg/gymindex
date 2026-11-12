'use client';
import {useEffect,useId,useRef,useState,type ReactNode} from 'react';
import {X} from 'lucide-react';
import {containDialogFocus} from './dialog-focus';
import {useUnsavedChanges} from './use-unsaved-changes';
import {tr} from '@/content/private-app';
import type {Locale} from '@/content/public-site';
import '@/styles/students.css';

// Short operational tasks keep their draft when closed, just like student creation.
export function TaskDialog({locale,title,description,children,primary=false,disabled=false,destructive=false,onClose,closeLabel}:{locale:Locale;title:string;description?:string;children:ReactNode;primary?:boolean;disabled?:boolean;destructive?:boolean;onClose?:()=>void;closeLabel?:string}){
 const dialog=useRef<HTMLDialogElement>(null),id=useId(),[open,setOpen]=useState(false),[dirty,setDirty]=useState(false);
 useUnsavedChanges(dirty,tr(locale,'Hay datos sin guardar en el formulario. ¿Salir y descartarlos?','This form has unsaved entries. Leave and discard them?','Existem dados por guardar. Sair e descartá-los?'));
 useEffect(()=>{if(!open)return;const before=document.body.style.overflow;document.body.style.overflow='hidden';return()=>{document.body.style.overflow=before;};},[open]);
 const busy=()=>Boolean(dialog.current?.querySelector('form[aria-busy="true"]'));
 const close=()=>{if(!busy())dialog.current?.close();};
 return <><button type="button" className={`button ${destructive?'button-danger':primary?'button-blue':'button-outline'}`} disabled={disabled} aria-haspopup="dialog" onClick={e=>{e.currentTarget.focus({preventScroll:true});dialog.current?.showModal();setOpen(true);}}>{title}</button>
 <dialog ref={dialog} className="student-create-dialog task-dialog" aria-labelledby={id} aria-describedby={description?`${id}-description`:undefined} onKeyDown={containDialogFocus} onInput={()=>setDirty(true)} onChange={()=>setDirty(true)} onReset={e=>{if(!e.defaultPrevented)setDirty(false);}} onClose={()=>{setOpen(false);if(destructive)setDirty(false);onClose?.();}} onCancel={e=>{if(busy())e.preventDefault();}} onClick={e=>{if(e.target===dialog.current)close();}}>
 <header><div><h2 id={id}>{title}</h2>{description&&<p id={`${id}-description`}>{description}</p>}</div><button type="button" onClick={close} aria-label={tr(locale,'Cerrar','Close','Fechar')}><X size={20} aria-hidden/></button></header>
 <div className="student-create-content">{children}<button type="button" className="button button-outline task-close" onClick={close}>{closeLabel||(destructive?tr(locale,'Cancelar','Cancel','Cancelar'):tr(locale,'Volver a la lista','Back to the list','Voltar à lista'))}</button></div>
 </dialog></>;
}
