"use client";
import {useState} from "react";
import {ActionForm} from "./action-form";
import {SignaturePad} from "./signature-pad";
import {consentAction} from "@/modules/recognition/consent-actions";
import {consentDeclaration} from "@/modules/recognition/consent-text";
import {tr} from "@/content/private-app";
import type {Locale} from "@/content/public-site";
export function ConsentSigning({locale,policyLocale,id,policyId,studentId,studentName,minor=false}:{locale:Locale;policyLocale:Locale;id:string;policyId:string;studentId:string;studentName:string;minor?:boolean}){
 const [role,setRole]=useState(minor?"guardian":"adult");
 return <ActionForm locale={locale} action={consentAction} label={tr(locale,"Firmar y guardar permiso","Sign and save consent","Assinar e guardar consentimento")}>
  <input type="hidden" name="locale" value={locale}/><input type="hidden" name="operation" value="sign"/><input type="hidden" name="id" value={id}/><input type="hidden" name="policy_id" value={policyId}/><input type="hidden" name="student_id" value={studentId}/>
  <input type="hidden" name="read" value="yes"/>
  {minor&&<p className="app-notice">{tr(locale,"La fecha de nacimiento indica que es menor de edad. Debe intervenir su representante legal.","The recorded birth date indicates a minor. Their legal guardian must be involved.","A data de nascimento indica que é menor. Deve intervir o representante legal.")}</p>}
  <label>{tr(locale,"¿Quién autoriza?","Who is authorising?","Quem autoriza?")}<select name="signer_role" value={role} onChange={event=>setRole(event.target.value)}><option value="adult" disabled={minor}>{tr(locale,"El alumno, mayor de edad","The adult student","O aluno, maior de idade")}</option><option value="guardian">{tr(locale,"Su representante legal","Their legal guardian","O representante legal")}</option></select></label>
  <label>{tr(locale,"Nombre completo de quien firma","Full name of the signatory","Nome completo de quem assina")}<input key={role} name="signer" required minLength={2} maxLength={160} defaultValue={role==="adult"?studentName:""} readOnly={role==="adult"} autoComplete="off"/></label>
  <div className="form-row"><label>{tr(locale,"Documento de identidad: últimos 4 caracteres","Identity document: last 4 characters","Documento de identificação: últimos 4 caracteres")}<input name="identity" required pattern="[A-Za-z0-9]{4}" minLength={4} maxLength={4} autoComplete="off" autoCapitalize="characters"/></label><label>{tr(locale,"Nombre del responsable que comprueba la identidad","Name of the person checking identity","Nome do responsável que verifica a identidade")}<input name="witness" required minLength={2} maxLength={160} autoComplete="off"/></label></div>
  <p className="field-hint">{tr(locale,"Comprueba el documento original en persona. En el justificante de firma solo se guardan los últimos cuatro caracteres.","Check the original identity document in person. The signature evidence stores only its last four characters.","Verifique o documento original presencialmente. No comprovativo da assinatura guardam-se apenas os últimos quatro caracteres.")}</p>
  <label className="consent-check"><input type="checkbox" name="checked" required/>{tr(locale,"He comprobado la identidad y, si firma un representante, su representación legal. La persona ha podido leer el documento y hacer preguntas.","I checked identity and, for a guardian, their legal authority. The person has had the opportunity to read the document and ask questions.","Verifiquei a identidade e, no caso de um representante, a representação legal. A pessoa pôde ler o documento e fazer perguntas.")}</label>
  <label className="consent-check" lang={policyLocale}><input type="checkbox" name="explicit" required/>{consentDeclaration(policyLocale)}</label>
  <SignaturePad locale={locale}/>
 </ActionForm>;
}
