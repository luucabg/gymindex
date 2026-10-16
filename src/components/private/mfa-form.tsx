"use client";
import Image from "next/image";
import { useActionState } from "react";
import { mfaAction } from "@/modules/platform/actions";
import { privateCopy,tr } from "@/content/private-app";
import type { Locale } from "@/content/public-site";
export function MfaForm({locale,factorId}:{locale:Locale;factorId?:string}){
 const [state,action,pending]=useActionState(mfaAction,{});const id=state.factorId||factorId;const t=privateCopy[locale];
 return <form action={action} className="app-form"><input type="hidden" name="locale" value={locale}/><input type="hidden" name="operation" value={id?"verify":"enroll"}/><input type="hidden" name="factor_id" value={id||""}/><fieldset disabled={pending}>
 {state.qr&&<Image src={state.qr} alt={tr(locale,"Código QR para configurar tu autenticador","QR code to set up your authenticator","Código QR para configurar o autenticador")} width={220} height={220} unoptimized/>}
 {id?<label>{tr(locale,"Código del autenticador","Authenticator code","Código do autenticador")}<input name="code" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} autoComplete="one-time-code" required/></label>:<p>{tr(locale,"Protege el panel de administración con tu aplicación de autenticación.","Protect the administration panel with your authenticator app.","Proteja o painel de administração com a aplicação de autenticação.")}</p>}
 <button className="button button-blue" disabled={pending}>{pending?t.saving:id?tr(locale,"Verificar","Verify","Verificar"):tr(locale,"Configurar autenticador","Set up authenticator","Configurar autenticador")}</button></fieldset>{state.error&&<p role="alert" className="form-message error">{state.error}</p>}{state.success&&<p role="status" className="form-message success">{state.success}</p>}</form>;
}
