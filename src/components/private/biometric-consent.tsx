import Image from "next/image";
import {notFound} from "next/navigation";
import Link from "./academy-link";
import {ActionForm} from "./action-form";
import {ConsentSigning} from "./consent-signing";
import {PrintConsent} from "./print-consent";
import {consentAction} from "@/modules/recognition/consent-actions";
import {consentDeclaration} from "@/modules/recognition/consent-text";
import {tr} from "@/content/private-app";
import {isLocale,type Locale} from "@/content/public-site";
import {checked,type OrganizationContext,type Student} from "@/modules/core/data";
import type {PageProps} from "./academy-pages";
import type {Database} from "@/lib/db/database.types";
type Policy=Database["public"]["Tables"]["biometric_policies"]["Row"];

function PolicyText({policy,locale,declaration}:{policy:Policy;locale:Locale;declaration?:string}){
 const language=isLocale(policy.locale)?policy.locale:"es";
 return <div className="consent-document-text" lang={language}>
  <dl><dt>{tr(locale,"Responsable del tratamiento","Data controller","Responsável pelo tratamento")}</dt><dd>{policy.controller_name}</dd><dt>{tr(locale,"Dirección","Address","Morada")}</dt><dd>{policy.controller_address}</dd><dt>{tr(locale,"Contacto para ejercer derechos o retirar el permiso","Contact to exercise rights or withdraw consent","Contacto para exercer direitos ou retirar o consentimento")}</dt><dd>{policy.contact_email}</dd></dl>
  <p className="consent-terms">{policy.terms}</p>
  <p>{declaration??consentDeclaration(language)}</p>
  <p>{tr(locale,`Este justificante se conserva durante ${policy.evidence_months} meses desde la firma. No incluye autorización para otros usos.`,`This evidence is retained for ${policy.evidence_months} months from signing. It does not authorise other uses.`,`Este comprovativo é conservado durante ${policy.evidence_months} meses após a assinatura. Não autoriza outras utilizações.`)}</p>
 </div>;
}

export async function BiometricConsent({locale,context,student}:{locale:Locale;context:OrganizationContext;student:Student}){
 if(context.member.role==="instructor")return null;
 const [policies,records]=await Promise.all([
  context.db.from("biometric_policies").select("*").eq("location_id",student.location_id).eq("active",true).maybeSingle(),
  context.db.from("biometric_consents").select("id,policy_id,signed_at,revoked_at,expires_at").eq("student_id",student.id).gt("expires_at",new Date().toISOString()).order("signed_at",{ascending:false}).limit(20),
 ]);
 if(policies.error)throw new Error("consent_policy_unavailable");const policy=policies.data,history=checked(records);
 const current=history.find(record=>!record.revoked_at),valid=current&&current.policy_id===policy?.id;
 const base=`/${locale}/app/o/${context.org.slug}`,canSign=context.writable&&student.active;
 return <section className="app-editor" aria-label={tr(locale,"Permiso de reconocimiento facial","Facial recognition consent","Consentimento de reconhecimento facial")}>
  <div className="consent-heading"><h2>{tr(locale,"Permiso de reconocimiento facial","Facial recognition consent","Consentimento de reconhecimento facial")}</h2><span className={`status-pill ${valid?"good":""}`}>{valid?tr(locale,"Firmado","Signed","Assinado"):current?tr(locale,"Condiciones actualizadas","Updated conditions","Condições atualizadas"):history.length?tr(locale,"Retirado","Withdrawn","Retirado"):tr(locale,"Sin permiso firmado","No signed consent","Sem consentimento assinado")}</span></div>
  <p>{tr(locale,"Es opcional. El alumno puede usar la asistencia manual y retirar su permiso cuando quiera.","This is optional. Students can use manual attendance and withdraw consent at any time.","É facultativo. O aluno pode usar o registo manual e retirar o consentimento quando quiser.")}</p>
  {!policy?<p className="app-notice">{tr(locale,"Antes de recoger firmas, el propietario debe preparar las condiciones y los datos del responsable de esta sede.","Before collecting signatures, the owner must prepare the conditions and data controller details for this location.","Antes de recolher assinaturas, o proprietário deve preparar as condições e os dados do responsável desta unidade.")} {["owner","admin"].includes(context.member.role)&&<Link href={`${base}/recognition?location=${student.location_id}#consent-policies`}>{tr(locale,"Preparar documento","Prepare document","Preparar documento")}</Link>}</p>:!valid&&canSign&&<details className="app-details"><summary>{tr(locale,"Leer y firmar permiso","Read and sign consent","Ler e assinar consentimento")}</summary>
   <h3>{student.name}</h3><p>{context.locations.find(l=>l.id===student.location_id)?.name} / {tr(locale,"Versión","Version","Versão")} {policy.version}</p>
   <PolicyText policy={policy} locale={locale}/>
   <ConsentSigning locale={locale} policyLocale={isLocale(policy.locale)?policy.locale:"es"} id={crypto.randomUUID()} studentId={student.id} studentName={student.name} policyId={policy.id}/>
  </details>}
  {history.length>0&&<ul className="consent-history">{history.map(record=><li key={record.id}><Link href={`${base}/consents/${record.id}`}>{tr(locale,"Ver documento","View document","Ver documento")} ({new Intl.DateTimeFormat(locale,{dateStyle:"medium",timeZone:context.org.timezone}).format(new Date(record.signed_at))})</Link>{record.revoked_at&&<span>{tr(locale,"Retirado o sustituido","Withdrawn or superseded","Retirado ou substituído")}</span>}</li>)}</ul>}
  {current&&<details className="app-details"><summary>{tr(locale,"Retirar permiso","Withdraw consent","Retirar consentimento")}</summary><p>{tr(locale,"Se cancelarán las revisiones faciales pendientes. Se conservarán la asistencia y este justificante durante el plazo indicado.","Pending facial reviews will be cancelled. Attendance and this evidence will be retained for the stated period.","As revisões faciais pendentes serão canceladas. As presenças e este comprovativo serão conservados pelo prazo indicado.")}</p><ActionForm locale={locale} action={consentAction} label={tr(locale,"Confirmar retirada","Confirm withdrawal","Confirmar retirada")}><input type="hidden" name="locale" value={locale}/><input type="hidden" name="operation" value="withdraw"/><input type="hidden" name="id" value={current.id}/></ActionForm></details>}
 </section>;
}

export async function ConsentPolicies({locale,context,locationId}:{locale:Locale;context:OrganizationContext;locationId?:string}){
 if(!["owner","admin"].includes(context.member.role))return null;
 const policies=checked(await context.db.from("biometric_policies").select("*").eq("organization_id",context.org.id).eq("active",true));
 return <section id="consent-policies" className="app-editor"><h2>{tr(locale,"Documento de consentimiento por sede","Consent document by location","Documento de consentimento por unidade")}</h2>
  <p>{tr(locale,"Completa estos datos con el asesor de protección de datos de la sede. Guardar el documento no activa el reconocimiento facial ni acredita que el tratamiento sea legal.","Complete these details with the location's data protection adviser. Saving a document does not activate facial recognition or establish that processing is lawful.","Preencha estes dados com o assessor de proteção de dados da unidade. Guardar o documento não ativa o reconhecimento facial nem comprova a licitude do tratamento.")}</p>
  {context.locations.filter(loc=>!locationId||locationId===loc.id).map(location=>{const policy=policies.find(p=>p.location_id===location.id);return <details className="app-details" key={location.id}><summary>{location.name}: {policy?tr(locale,`versión ${policy.version}`,`version ${policy.version}`,`versão ${policy.version}`):tr(locale,"preparar documento","prepare document","preparar documento")}</summary>
   {policy&&<PolicyText policy={policy} locale={locale}/>}
   {context.writable&&<ActionForm locale={locale} action={consentAction} label={policy?tr(locale,"Guardar nueva versión","Save new version","Guardar nova versão"):tr(locale,"Guardar condiciones revisadas","Save reviewed conditions","Guardar condições revistas")}>
    <input type="hidden" name="locale" value={locale}/><input type="hidden" name="operation" value="policy"/><input type="hidden" name="id" value={crypto.randomUUID()}/><input type="hidden" name="location_id" value={location.id}/>
    <label>{tr(locale,"Idioma del documento","Document language","Idioma do documento")}<select name="policy_locale" defaultValue={policy?.locale||locale}><option value="es">Español</option><option value="en">English</option><option value="pt">Português</option></select></label>
    <label>{tr(locale,"Nombre legal del responsable","Legal name of the data controller","Nome legal do responsável")}<input name="controller" required minLength={2} maxLength={160} defaultValue={policy?.controller_name}/></label>
    <label>{tr(locale,"Dirección del responsable","Data controller address","Morada do responsável")}<input name="address" required minLength={5} maxLength={400} defaultValue={policy?.controller_address}/></label>
    <label>{tr(locale,"Correo para privacidad y retirada del permiso","Email for privacy and consent withdrawal","Email para privacidade e retirada do consentimento")}<input name="email" type="email" required maxLength={254} defaultValue={policy?.contact_email}/></label>
    <label>{tr(locale,"Condiciones revisadas para esta sede","Reviewed conditions for this location","Condições revistas para esta unidade")}<textarea name="terms" required minLength={100} maxLength={16000} rows={10} defaultValue={policy?.terms}/></label>
    <p className="field-hint">{tr(locale,"Incluye finalidad, base jurídica, proveedor, destinatarios, países, plazos de fotos y plantillas faciales, derechos, retirada y contacto de la autoridad de control. Explica la alternativa manual sin perjuicio y cómo se atenderán las solicitudes. No uses una autorización genérica para fotos.","Include purpose, legal basis, provider, recipients, countries, photo and facial template retention, rights, withdrawal and supervisory authority contact. Explain manual attendance without disadvantage and how requests are handled. Do not use a generic photo release.","Inclua finalidade, fundamento jurídico, fornecedor, destinatários, países, prazos de fotografias e modelos faciais, direitos, retirada e contacto da autoridade de controlo. Explique a alternativa manual sem prejuízo e como serão tratados os pedidos. Não use uma autorização genérica para fotografias.")}</p>
    <label>{tr(locale,"Conservar el justificante firmado durante (meses)","Retain signed evidence for (months)","Conservar o comprovativo assinado durante (meses)")}<input name="months" type="number" required min={1} max={120} defaultValue={policy?.evidence_months}/></label>
    <p className="field-hint">{tr(locale,"Elige el plazo justificado por tu asesor. Al terminar, se elimina el justificante y caduca el permiso. Es un plazo distinto al de las fotos de clase, disponibles durante 72 horas.","Choose the period justified by your adviser. At its end, the evidence is deleted and consent expires. This differs from class photos, which are available for 72 hours.","Escolha o prazo justificado pelo assessor. No final, o comprovativo é eliminado e o consentimento caduca. É um prazo distinto do das fotografias de aula, disponíveis durante 72 horas.")}</p>
    <label className="consent-check"><input type="checkbox" name="reviewed" required/>{tr(locale,"Confirmo que el responsable ha revisado estas condiciones, incluido el tratamiento de menores cuando proceda. Entiendo que cada nueva versión requiere volver a obtener el permiso.","I confirm the controller has reviewed these conditions, including processing children's data where applicable. I understand each new version requires renewed consent.","Confirmo que o responsável reviu estas condições, incluindo o tratamento de dados de menores quando aplicável. Compreendo que cada nova versão exige renovar o consentimento.")}</label>
   </ActionForm>}
  </details>;})}
 </section>;
}

export async function ConsentDocumentPage({locale,context,id}:PageProps){
 const result=await context.db.from("biometric_consents").select("*").eq("id",id!).eq("organization_id",context.org.id).gt("expires_at",new Date().toISOString()).maybeSingle();
 if(result.error||!result.data)notFound();const record=result.data;
 const snapshot=record.snapshot as {policy:Policy;student_name:string;location_name:string;organization_name:string;declaration:string};
 return <article className="consent-document"><div className="consent-print-actions"><Link href={`/${locale}/app/o/${context.org.slug}/students/${record.student_id}`}>{tr(locale,"Volver al alumno","Back to student","Voltar ao aluno")}</Link><PrintConsent locale={locale}/></div>
  <h1>{tr(locale,"Consentimiento de reconocimiento facial","Facial recognition consent","Consentimento de reconhecimento facial")}</h1>
  <h2>{snapshot.student_name}</h2><p>{snapshot.organization_name} / {snapshot.location_name}</p>
  <PolicyText policy={snapshot.policy} locale={locale} declaration={snapshot.declaration}/>
  <dl><dt>{tr(locale,"Firmante","Signatory","Signatário")}</dt><dd>{record.signer_name} ({record.signer_role==="guardian"?tr(locale,"representante legal","legal guardian","representante legal"):tr(locale,"alumno mayor de edad","adult student","aluno maior de idade")})</dd><dt>{tr(locale,"Documento comprobado presencialmente, últimos 4 caracteres","Document checked in person, last 4 characters","Documento verificado presencialmente, últimos 4 caracteres")}</dt><dd>{record.identity_last4}</dd><dt>{tr(locale,"Responsable presente","Staff witness","Responsável presente")}</dt><dd>{record.witness_name}</dd><dt>{tr(locale,"Firma registrada (UTC)","Signature recorded (UTC)","Assinatura registada (UTC)")}</dt><dd>{new Date(record.signed_at).toISOString()}</dd><dt>{tr(locale,"Conservación hasta (UTC)","Retained until (UTC)","Conservação até (UTC)")}</dt><dd>{new Date(record.expires_at).toISOString()}</dd></dl>
  <Image src={record.signature} width={600} height={180} unoptimized alt={tr(locale,"Firma registrada","Recorded signature","Assinatura registada")} className="consent-signature"/>
  {record.revoked_at&&<p>{tr(locale,"Permiso retirado o sustituido el","Consent withdrawn or superseded on","Consentimento retirado ou substituído em")} {new Date(record.revoked_at).toISOString()}</p>}
  <p className="field-hint">{tr(locale,"Firma electrónica recogida en presencia del responsable. No es una firma electrónica cualificada ni un sello de tiempo certificado.","Electronic signature collected in the presence of a staff witness. It is not a qualified electronic signature or a certified timestamp.","Assinatura eletrónica recolhida na presença do responsável. Não é uma assinatura eletrónica qualificada nem um selo temporal certificado.")}</p>
  <small>{tr(locale,"Documento","Document","Documento")}: {record.id}. {tr(locale,"Versión","Version","Versão")}: {snapshot.policy.version}.</small><small className="consent-fingerprint">SHA-256: {record.record_hash}</small>
 </article>;
}
