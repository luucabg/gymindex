"use client";
import {useState} from "react";
import {ActionForm} from "./action-form";
import {SignaturePad} from "./signature-pad";
import {consentAction} from "@/modules/recognition/consent-actions";
import type {DocumentLanguage} from '@/modules/recognition/consent-jurisdiction';
import {consentDeclaration} from "@/modules/recognition/consent-text";
import {documentText as tr} from '@/modules/recognition/consent-jurisdiction';
import type {Locale} from "@/content/public-site";
export function ConsentSigning({locale,policyLocale,id,policyId,studentId,studentName,minor=false}:{locale:Locale;policyLocale:DocumentLanguage;id:string;policyId:string;studentId:string;studentName:string;minor?:boolean}){
 const [role,setRole]=useState(minor?"guardian":"adult");
 return <ActionForm locale={locale} action={consentAction} label={tr(policyLocale,"Firmar y guardar permiso","Sign and save consent","Assinar e guardar consentimento", "Unterschreiben und Einwilligung speichern")}>
  <input type="hidden" name="locale" value={locale}/><input type="hidden" name="operation" value="sign"/><input type="hidden" name="id" value={id}/><input type="hidden" name="policy_id" value={policyId}/><input type="hidden" name="student_id" value={studentId}/>
  <input type="hidden" name="read" value="yes"/>
  {minor&&<p className="app-notice">{tr(policyLocale,"La fecha de nacimiento indica que es menor de edad. Debe intervenir su representante legal.","The recorded birth date indicates a minor. Their legal guardian must be involved.","A data de nascimento indica que é menor. Deve intervir o representante legal.", "Das Geburtsdatum zeigt Minderjährigkeit an. Für diesen Ablauf wird eine gesetzliche Vertretung benötigt.")}</p>}
  <label>{tr(policyLocale,"¿Quién autoriza?","Who is authorising?","Quem autoriza?", "Wer erteilt die Einwilligung?")}<select name="signer_role" value={role} onChange={event=>setRole(event.target.value)}><option value="adult" disabled={minor}>{tr(policyLocale,"El alumno, mayor de edad","The adult student","O aluno, maior de idade", "Das volljährige Mitglied")}</option><option value="guardian">{tr(policyLocale,"Su representante legal","Their legal guardian","O representante legal", "Die gesetzliche Vertretung")}</option></select></label>
  <label>{tr(policyLocale,"Nombre completo de quien firma","Full name of the signatory","Nome completo de quem assina", "Vollständiger Name der unterzeichnenden Person")}<input key={role} name="signer" required minLength={2} maxLength={160} defaultValue={role==="adult"?studentName:""} readOnly={role==="adult"} autoComplete="off"/></label>
  <div className="form-row"><label>{tr(policyLocale,"Documento de identidad: últimos 4 caracteres","Identity document: last 4 characters","Documento de identificação: últimos 4 caracteres", "Ausweis: letzte vier Zeichen")}<input name="identity" required pattern="[A-Za-z0-9]{4}" minLength={4} maxLength={4} autoComplete="off" autoCapitalize="characters"/></label><label>{tr(policyLocale,"Nombre del responsable que comprueba la identidad","Name of the person checking identity","Nome do responsável que verifica a identidade", "Name der Person, die die Identität prüft")}<input name="witness" required minLength={2} maxLength={160} autoComplete="off"/></label></div>
  <p className="field-hint">{tr(policyLocale,"Comprueba el documento original en persona. En el justificante de firma solo se guardan los últimos cuatro caracteres.","Check the original identity document in person. The signature evidence stores only its last four characters.","Verifique o documento original presencialmente. No comprovativo da assinatura guardam-se apenas os últimos quatro caracteres.", "Prüfen Sie das Original des Ausweises persönlich. Der Unterschriftsnachweis speichert nur die letzten vier Zeichen.")}</p>
  <label className="consent-check"><input type="checkbox" name="checked" required/>{tr(policyLocale,"He comprobado la identidad y, si firma un representante, su representación legal. La persona ha podido leer el documento y hacer preguntas.","I checked identity and, for a guardian, their legal authority. The person has had the opportunity to read the document and ask questions.","Verifiquei a identidade e, no caso de um representante, a representação legal. A pessoa pôde ler o documento e fazer perguntas.", "Ich habe die Identität und gegebenenfalls die gesetzliche Vertretungsbefugnis geprüft. Die Person konnte das Dokument lesen und Fragen stellen.")}</label>
  <label className="consent-check" lang={policyLocale}><input type="checkbox" name="explicit" required/>{consentDeclaration(policyLocale)}</label>
  <SignaturePad locale={policyLocale}/>
 </ActionForm>;
}
