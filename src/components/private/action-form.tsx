"use client";
import { useActionState, useRef } from "react";
import type { Locale } from "@/content/public-site";
import { privateCopy,tr } from "@/content/private-app";

export type FormState = { error?: string; success?: string };
export function ActionForm({ action, children, label, locale, className = "", disabled = false,saveAndExit=false }: {
  action: (state: FormState, form: FormData) => Promise<FormState>;
  children: React.ReactNode; label: string; locale: Locale; className?: string; disabled?: boolean;saveAndExit?:boolean;
}) {
  const preserveValues = useRef(false);
  const [state, submit, pending] = useActionState(async(previous:FormState,form:FormData)=>{
    const result=await action(previous,form);
    preserveValues.current=Boolean(result.error);
    return result;
  }, {});
  // React resets resolved form actions, including returned validation errors.
  return <form action={submit} onReset={event=>{if(preserveValues.current)event.preventDefault();}} className={`app-form ${className}`}>
    <fieldset disabled={pending || disabled}>{children}
      <button type="submit" className="button button-blue" disabled={pending || disabled}>{pending ? privateCopy[locale].saving : label}</button>
      {saveAndExit&&<button type="submit" name="exit" value="true" className="button button-outline" disabled={pending||disabled}>{tr(locale,'Guardar y salir','Save and exit','Guardar e sair')}</button>}
    </fieldset>
    {state.error && <p role="alert" className="form-message error">{state.error}</p>}
    {state.success && <p role="status" className="form-message success">{state.success}</p>}
  </form>;
}
