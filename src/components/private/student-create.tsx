'use client';
import {createContext,useContext,useEffect,useId,useRef,useState,type ReactNode} from 'react';
import {useUnsavedChanges} from './use-unsaved-changes';
import {containDialogFocus} from './dialog-focus';
import {Plus,X} from 'lucide-react';
import type {Locale} from '@/content/public-site';
import {privateCopy,tr} from '@/content/private-app';
import {ActionForm} from './action-form';
import {coreAction} from '@/modules/core/actions';

export function StudentCreateForm({locale,children}:{locale:Locale;children:ReactNode}){
 const [email,setEmail]=useState('');
 const inviting=email.trim().length>0;
 return <ActionForm action={coreAction} locale={locale} label={inviting?tr(locale,'Guardar y enviar invitación','Save and send invitation','Guardar e enviar convite'):tr(locale,'Guardar y abrir ficha','Save and open profile','Guardar e abrir ficha')}>
  {children}
  <label>{tr(locale,'Correo del alumno (opcional)','Student email (optional)','Email do aluno (facultativo)')}<input type="email" name="invite_email" maxLength={254} autoComplete="off" onInput={event=>setEmail(event.currentTarget.value)}/></label>
  <p className="field-hint">{tr(locale,'Recibirá un enlace para acceder a sus academias y su progreso. Disponible desde los 18 años.','They will receive a link to their academies and progress. Available from age 18.','Receberá uma ligação para aceder às academias e ao progresso. Disponível a partir dos 18 anos.')}</p>
  <div className="form-row"><label>{inviting?tr(locale,'Fecha de nacimiento para invitar','Date of birth for invitation','Data de nascimento para convidar'):tr(locale,'Fecha de nacimiento (opcional)','Date of birth (optional)','Data de nascimento (facultativa)')}<input type="date" name="birth_date" min="1900-01-01" required={inviting} autoComplete="off"/></label><label>{tr(locale,'DNI, NIE o pasaporte (opcional)','National ID or passport (optional)','Documento de identificação (facultativo)')}<input name="identity_number" maxLength={32} autoComplete="off" spellCheck={false}/></label></div>
 </ActionForm>;
}
const OpenStudent=createContext<()=>void>(()=>{});
export function StudentCreate({locale,form,children}:{locale:Locale;form:ReactNode;children:ReactNode}){
 const dialog=useRef<HTMLDialogElement>(null),title=useId(),[dirty,setDirty]=useState(false);
 useUnsavedChanges(dirty,tr(locale,'El alta aún no se ha guardado. ¿Salir y descartar lo que has escrito?','This student has not been saved. Leave and discard your entries?','O aluno ainda não foi guardado. Sair e descartar os dados introduzidos?'));
 useEffect(()=>{const openFromLink=()=>{if(location.hash==='#new'){dialog.current?.showModal();dialog.current?.querySelector<HTMLInputElement>('input[name=name]')?.focus();}};openFromLink();window.addEventListener('hashchange',openFromLink);return()=>window.removeEventListener('hashchange',openFromLink);},[]);
 const busy=()=>Boolean(dialog.current?.querySelector('form[aria-busy=true]'));
 const close=()=>{if(!busy())dialog.current?.close();};
 return <OpenStudent.Provider value={()=>{dialog.current?.showModal();dialog.current?.querySelector<HTMLInputElement>('input[name=name]')?.focus();}}>{children}
  <dialog ref={dialog} className="student-create-dialog" aria-labelledby={title} onKeyDown={containDialogFocus} onInput={()=>setDirty(true)} onChange={()=>setDirty(true)} onClose={()=>{if(location.hash==='#new')history.replaceState(history.state,'',location.pathname+location.search);}} onCancel={e=>{if(busy())e.preventDefault();}} onClick={e=>{if(e.target===dialog.current)close();}}>
   <header><h2 id={title}>{privateCopy[locale].addStudent}</h2><button type="button" onClick={close} aria-label={tr(locale,'Cerrar','Close','Fechar')}><X size={20} aria-hidden/></button></header>
   <div className="student-create-content">{form}</div>
  </dialog>
 </OpenStudent.Provider>;
}
export function StudentCreateButton({locale}:{locale:Locale}){const open=useContext(OpenStudent);return <button type="button" className="button button-blue" onClick={event=>{event.currentTarget.focus({preventScroll:true});open();}}><Plus size={17} aria-hidden/>{privateCopy[locale].addStudent}</button>;}
