"use client";
import { useActionState, useEffect, useRef } from "react";
import type { Locale } from "@/content/public-site";
import { privateCopy,tr } from "@/content/private-app";

export type FormState = { error?: string; success?: string };
export function ActionForm({ action, children, label, locale, className = "", disabled = false,saveAndExit=false,pendingLabel }: {
  action: (state: FormState, form: FormData) => Promise<FormState>;
  children: React.ReactNode; label: string; locale: Locale; className?: string; disabled?: boolean;saveAndExit?:boolean;pendingLabel?:string;
}) {
  const preserveValues = useRef(false);
  const feedback = useRef<HTMLParagraphElement>(null);
  const [state, submit, pending] = useActionState(async(previous:FormState,form:FormData)=>{
    const result=await action(previous,form);
    preserveValues.current=Boolean(result.error);
    if(result.success&&["photo","session","schedule","attendance"].includes(String(form.get("operation"))))window.dispatchEvent(new Event("gymindex:class-updated"));
    return result;
  }, {});
  useEffect(()=>{if(state.error&&!pending)feedback.current?.focus();},[state,pending]);
  // React resets resolved form actions, including returned validation errors.
  return <form action={submit} aria-busy={pending} onReset={event=>{if(preserveValues.current)event.preventDefault();}} className={`app-form ${className}`}>
    <fieldset disabled={pending || disabled}>{children}
      <button type="submit" className="button button-blue" disabled={pending || disabled}>{pending ? pendingLabel||privateCopy[locale].saving : label}</button>
      {saveAndExit&&<button type="submit" name="exit" value="true" className="button button-outline" disabled={pending||disabled}>{tr(locale,'Guardar y salir','Save and exit','Guardar e sair')}</button>}
    </fieldset>
    {!pending&&state.error && <p ref={feedback} tabIndex={-1} role="alert" className="form-message error">{state.error}</p>}
    {!pending&&state.success && <p role="status" className="form-message success">{state.success}</p>}
  </form>;
}
