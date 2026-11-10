"use client";
import { useActionState, useEffect, useRef, useSyncExternalStore } from "react";
import {unstable_rethrow} from 'next/navigation';
import type { Locale } from "@/content/public-site";
import { privateCopy,tr } from "@/content/private-app";

export type FormState = { error?: string; success?: string };
const subscribe = () => () => {};
export function ActionForm({ action, children, label, locale, className = "", disabled = false,saveAndExit=false,pendingLabel,submitDisabled=false,resetOnSuccess=true,dirty=false }: {
  action: (state: FormState, form: FormData) => Promise<FormState>;
  children: React.ReactNode; label: string; locale: Locale; className?: string; disabled?: boolean;saveAndExit?:boolean;pendingLabel?:string;submitDisabled?:boolean;resetOnSuccess?:boolean;dirty?:boolean;
}) {
  const preserveValues = useRef(false);
  const formRef = useRef<HTMLFormElement>(null);
  // Prevent early edits from being replaced when React attaches on a slow device.
  const ready = useSyncExternalStore(subscribe, () => true, () => false);
  const feedback = useRef<HTMLParagraphElement>(null);
  const [state, submit, pending] = useActionState(async(previous:FormState,form:FormData)=>{
    if(!navigator.onLine){
      preserveValues.current=true;
      return {error:tr(locale,"Sin conexión. Conservamos lo que has escrito en esta página. Vuelve a guardar cuando recuperes la conexión.","Offline. Your entries are still on this page. Save again when your connection returns.","Sem ligação. Mantemos o que escreveu nesta página. Volte a guardar quando recuperar a ligação.")};
    }
    let result:FormState;
    try{result=await action(previous,form);}catch(error){
      unstable_rethrow(error);
      preserveValues.current=true;
      return {error:tr(locale,'No hemos podido confirmar el guardado. Conservamos tus datos en esta página. Comprueba la conexión y revisa el estado antes de reintentar.','We could not confirm the save. Your entries remain on this page. Check your connection and the current status before retrying.','Não foi possível confirmar a gravação. Os dados mantêm-se nesta página. Verifique a ligação e o estado antes de tentar novamente.')};
    }
    preserveValues.current=Boolean(result.error)||!resetOnSuccess;
    if(result.success&&formRef.current)delete formRef.current.dataset.unsaved;
    if(result.success&&["photo","session","schedule","class-program","attendance","attendance-register"].includes(String(form.get("operation"))))window.dispatchEvent(new Event("gymindex:class-updated"));
    return result;
  }, {});
  useEffect(()=>{if(state.error&&!pending)feedback.current?.focus();},[state,pending]);
  // React resets resolved form actions, including returned validation errors.
  return <form ref={formRef} action={submit} aria-busy={pending} data-unsaved={dirty?'true':undefined} onInput={event=>{event.currentTarget.dataset.unsaved='true';}} onChange={event=>{event.currentTarget.dataset.unsaved='true';}} onReset={event=>{if(preserveValues.current)event.preventDefault();else delete event.currentTarget.dataset.unsaved;}} className={`app-form ${className}`}>
    <fieldset disabled={!ready || pending || disabled}>{children}
      <button type="submit" className="button button-blue" disabled={pending || disabled || submitDisabled}>{pending ? pendingLabel||privateCopy[locale].saving : label}</button>
      {saveAndExit&&<button type="submit" name="exit" value="true" className="button button-outline" disabled={pending||disabled}>{tr(locale,'Guardar y salir','Save and exit','Guardar e sair')}</button>}
    </fieldset>
    {!pending&&state.error && <p ref={feedback} tabIndex={-1} role="alert" className="form-message error">{state.error}</p>}
    {!pending&&state.success && <p role="status" className="form-message success">{state.success}</p>}
  </form>;
}
