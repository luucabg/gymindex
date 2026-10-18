import Image from "next/image";
import {FileText,Download} from "lucide-react";
import {notFound} from "next/navigation";
import Link from "./academy-link";
import {ActionForm} from "./action-form";
import {ConsentFlow} from "./consent-flow";
import {ConsentPolicyEditor} from "./consent-policy-editor";
import {PrintConsent} from "./print-consent";
import {consentAction} from "@/modules/recognition/consent-actions";
import {isDocumentLanguage,documentText,documentCountryName} from '@/modules/recognition/consent-jurisdiction';
import {consentDeclaration} from "@/modules/recognition/consent-text";
import {tr} from "@/content/private-app";
import {type Locale} from "@/content/public-site";
import {checked,type OrganizationContext,type Student} from "@/modules/core/data";
import type {PageProps} from "./academy-pages";
import type {Database} from "@/lib/db/database.types";
type Policy=Database["public"]["Tables"]["biometric_policies"]["Row"];

function PolicyText({policy,declaration}:{policy:Policy;locale:Locale;declaration?:string}){
 const language=isDocumentLanguage(policy.locale)?policy.locale:"es";
 return <div className="consent-document-text" lang={language}>
  <dl><dt>{documentText(language,"Responsable del tratamiento","Data controller","Responsável pelo tratamento","Verantwortlicher","დამუშავებისთვის პასუხისმგებელი პირი","Controlador dos dados")}</dt><dd>{policy.controller_name}</dd><dt>{documentText(language,"Dirección","Address","Morada","Anschrift","მისამართი","Endereço")}</dt><dd>{policy.controller_address}</dd><dt>{documentText(language,"Contacto para ejercer derechos o retirar el permiso","Contact to exercise rights or withdraw consent","Contacto para exercer direitos ou retirar o consentimento","Kontakt zur Ausübung Ihrer Rechte und zum Widerruf","კონტაქტი უფლებების განსახორციელებლად ან თანხმობის გასაწვევად","Contato para exercer direitos ou revogar o consentimento")}</dt><dd>{policy.contact_email}</dd>
  {policy.country_code&&<><dt>{documentText(language,'País de la sede','Location country','País da unidade','Standortland',"ფილიალის ქვეყანა")}</dt><dd>{policy.country_code==='OTHER'?policy.country_name:documentCountryName(language,policy.country_code)}</dd></>}
  {policy.supervisory_authority&&<><dt>{documentText(language,'Autoridad de protección de datos','Data protection authority','Autoridade de proteção de dados','Datenschutzaufsichtsbehörde',"მონაცემთა დაცვის ორგანო")}</dt><dd>{policy.supervisory_authority}</dd></>}
  </dl>
  <p className="consent-terms">{policy.terms}</p>
  <p>{declaration??consentDeclaration(language)}</p>
  <p>{documentText(language,`Este justificante se conserva durante ${policy.evidence_months} meses desde la firma. No incluye autorización para otros usos.`,`This evidence is retained for ${policy.evidence_months} months from signing. It does not authorise other uses.`,`Este comprovativo é conservado durante ${policy.evidence_months} meses após a assinatura. Não autoriza outras utilizações.`,`Dieser Nachweis wird ${policy.evidence_months} Monate ab der Unterschrift aufbewahrt. Er erlaubt keine anderen Verwendungen.`,`ეს ჩანაწერი ხელმოწერიდან ${policy.evidence_months} თვის განმავლობაში ინახება. ის სხვა გამოყენებას არ იძლევა.`)}</p>
 </div>;
}

export async function BiometricConsent({locale,context,student,birthDate}:{locale:Locale;context:OrganizationContext;student:Student;birthDate?:string|null}){
 if(context.member.role==="instructor")return null;
 const [policies,records]=await Promise.all([
  context.db.from("biometric_policies").select("*").eq("location_id",student.location_id).eq("active",true).maybeSingle(),
  context.db.from("biometric_consents").select("id,policy_id,signed_at,revoked_at,expires_at").eq("student_id",student.id).gt("expires_at",new Date().toISOString()).order("signed_at",{ascending:false}).limit(20),
 ]);
 if(policies.error)throw new Error("consent_policy_unavailable");const policy=policies.data,history=checked(records);
 const current=history.find(record=>!record.revoked_at),valid=current&&current.policy_id===policy?.id;
 const base=`/${locale}/app/o/${context.org.slug}`,canSign=context.writable&&student.active;
 const today=new Intl.DateTimeFormat('sv-SE',{timeZone:context.locations.find(l=>l.id===student.location_id)?.timezone||context.org.timezone}).format(new Date());
 const adultDate=new Date(today+'T12:00:00Z');adultDate.setUTCFullYear(adultDate.getUTCFullYear()-18);const minor=Boolean(birthDate&&birthDate>adultDate.toISOString().slice(0,10));
 return <section id="facial-consent" className="app-editor" aria-label={tr(locale,"Permiso de reconocimiento facial","Facial recognition consent","Consentimento de reconhecimento facial")}>
  <div className="consent-heading"><h2>{tr(locale,"Permiso de reconocimiento facial","Facial recognition consent","Consentimento de reconhecimento facial")}</h2><span className={`status-pill ${valid?"good":""}`}>{valid?tr(locale,"Firmado","Signed","Assinado"):current?tr(locale,"Condiciones actualizadas","Updated conditions","Condições atualizadas"):history.length?tr(locale,"Retirado","Withdrawn","Retirado"):tr(locale,"Sin permiso firmado","No signed consent","Sem consentimento assinado")}</span></div>
  <p>{tr(locale,"Es opcional. El alumno puede usar la asistencia manual y retirar su permiso cuando quiera.","This is optional. Students can use manual attendance and withdraw consent at any time.","É facultativo. O aluno pode usar o registo manual e retirar o consentimento quando quiser.")}</p>
  <p className="field-hint">{tr(locale,"Cada alumno que elija el reconocimiento facial debe dar su permiso específico antes de utilizarlo. Si corresponde, firma su representante legal. Una autorización para aparecer en fotos no sustituye este permiso.","Each student choosing facial recognition must give specific consent before it is used. Their legal guardian signs where appropriate. A photo release does not replace this consent.","Cada aluno que escolha o reconhecimento facial deve dar consentimento específico antes da utilização. O representante legal assina quando aplicável. Uma autorização de imagem não substitui este consentimento.")}</p>
  {!policy?<div className="consent-first-step"><FileText size={24} aria-hidden/><h3>{tr(locale,"Primero, el documento de tu sede","First, your location's document","Primeiro, o documento da unidade")}</h3><p>{tr(locale,"Configúralo una vez. Después gymindex lo completará con los datos de cada alumno para leerlo y firmarlo aquí.","Set it up once. gymindex will then fill in each student's details so it can be read and signed here.","Configure uma vez. Depois, o gymindex preenche os dados de cada aluno para ler e assinar aqui.")}</p>{["owner","admin"].includes(context.member.role)&&<Link className="button button-blue" href={`${base}/recognition?location=${student.location_id}#consent-policies`}>{tr(locale,"Configurar documento de esta sede","Set up this location's document","Configurar documento desta unidade")}</Link>}</div>:!valid&&canSign&&<ConsentFlow key={policy.id} locale={locale} policyLocale={isDocumentLanguage(policy.locale)?policy.locale:"es"} id={crypto.randomUUID()} studentId={student.id} studentName={student.name} policyId={policy.id} minor={minor}><h3>{student.name}</h3><p>{context.locations.find(l=>l.id===student.location_id)?.name} / {tr(locale,"Versión","Version","Versão")} {policy.version}</p><PolicyText policy={policy} locale={locale}/></ConsentFlow>}
  {history.length>0&&<ul className="consent-history">{history.map(record=><li key={record.id}><Link href={`${base}/consents/${record.id}`}>{tr(locale,"Ver documento","View document","Ver documento")} ({new Intl.DateTimeFormat(locale,{dateStyle:"medium",timeZone:context.org.timezone}).format(new Date(record.signed_at))})</Link>{record.revoked_at&&<span>{tr(locale,"Retirado o sustituido","Withdrawn or superseded","Retirado ou substituído")}</span>}</li>)}</ul>}
  {current&&<details className="app-details"><summary>{tr(locale,"Retirar permiso","Withdraw consent","Retirar consentimento")}</summary><p>{tr(locale,"Se cancelarán las revisiones faciales pendientes. Se conservarán la asistencia y este justificante durante el plazo indicado.","Pending facial reviews will be cancelled. Attendance and this evidence will be retained for the stated period.","As revisões faciais pendentes serão canceladas. As presenças e este comprovativo serão conservados pelo prazo indicado.")}</p><ActionForm locale={locale} action={consentAction} label={tr(locale,"Confirmar retirada","Confirm withdrawal","Confirmar retirada")}><input type="hidden" name="locale" value={locale}/><input type="hidden" name="operation" value="withdraw"/><input type="hidden" name="id" value={current.id}/></ActionForm></details>}
 </section>;
}

export async function ConsentPolicies({locale,context,locationId}:{locale:Locale;context:OrganizationContext;locationId?:string}){
 if(!["owner","admin"].includes(context.member.role))return null;
 const policies=checked(await context.db.from("biometric_policies").select("*").eq("organization_id",context.org.id).eq("active",true));
 return <section id="consent-policies" className="app-editor consent-policy-setup"><h2>{tr(locale,"Prepara los permisos de tus alumnos","Set up student consent","Prepare os consentimentos dos alunos")}</h2>
  <ol className="consent-setup-guide"><li><strong>{tr(locale,"1. Configura la sede","1. Set up the location","1. Configure a unidade")}</strong><p>{tr(locale,"Indica quién responde por los datos. gymindex genera el texto y tu responsable de privacidad lo revisa.","Enter who is responsible for the data. gymindex generates the text and your privacy adviser reviews it.","Indique quem responde pelos dados. O gymindex gera o texto e o responsável de privacidade revê-o.")}</p></li><li><strong>{tr(locale,"2. Abre la ficha del alumno","2. Open the student's profile","2. Abra a ficha do aluno")}</strong><p>{tr(locale,"En «Permiso facial», el alumno lee su documento y decide si autoriza. Si corresponde, interviene su representante legal.","Under Facial consent, the student reads their document and decides whether to authorise. Their legal guardian is involved where appropriate.","Em Consentimento facial, o aluno lê o documento e decide se autoriza. O representante legal intervém quando aplicável.")}</p></li><li><strong>{tr(locale,"3. Firma y guarda su copia","3. Sign and save the copy","3. Assine e guarde a cópia")}</strong><p>{tr(locale,"La firma se dibuja con el dedo o ratón. El PDF firmado queda disponible en su ficha.","The signature is drawn with a finger or mouse. The signed PDF stays available in the profile.","A assinatura é desenhada com o dedo ou rato. O PDF assinado fica disponível na ficha.")}</p></li></ol>
  <p className="field-hint">{tr(locale,"El permiso es voluntario y se puede retirar. La asistencia manual sigue disponible. Preparar o firmar este documento no activa el motor facial ni sustituye las comprobaciones de protección de datos.","Consent is voluntary and can be withdrawn. Manual attendance remains available. Preparing or signing this document does not activate facial processing or replace data protection checks.","O consentimento é facultativo e pode ser retirado. O registo manual continua disponível. Preparar ou assinar o documento não ativa o motor facial nem substitui as verificações de proteção de dados.")}</p>
  {context.locations.filter(loc=>!locationId||locationId===loc.id).map(location=>{const policy=policies.find(p=>p.location_id===location.id);return <details className="app-details" key={location.id} open={Boolean(locationId)}><summary>{location.name}: {policy?tr(locale,`documento versión ${policy.version}`,`document version ${policy.version}`,`documento versão ${policy.version}`):tr(locale,"configurar documento","set up document","configurar documento")}</summary>
   {context.writable&&<ConsentPolicyEditor locale={locale} location={{id:location.id,name:location.name}} policy={policy} id={crypto.randomUUID()}/>}
  </details>;})}
  <Link className="button button-outline" href={`/${locale}/app/o/${context.org.slug}/students`}>{tr(locale,"Ir a las fichas de alumnos","Go to student profiles","Ir para as fichas dos alunos")}</Link>
 </section>;
}

export async function ConsentDocumentPage({locale,context,id}:PageProps){
 const result=await context.db.from("biometric_consents").select("*").eq("id",id!).eq("organization_id",context.org.id).gt("expires_at",new Date().toISOString()).maybeSingle();
 if(result.error||!result.data)notFound();const record=result.data;
 const snapshot=record.snapshot as {policy:Policy;student_name:string;location_name:string;organization_name:string;declaration:string};
 return <article className="consent-document"><div className="consent-print-actions"><Link href={`/${locale}/app/o/${context.org.slug}/students/${record.student_id}`}>{tr(locale,"Volver al alumno","Back to student","Voltar ao aluno")}</Link><a className="button button-blue" href={`/api/consent-document?record=${record.id}&download=1`}><Download size={17} aria-hidden/>{tr(locale,"Descargar PDF firmado","Download signed PDF","Descarregar PDF assinado")}</a><PrintConsent locale={locale}/></div>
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
