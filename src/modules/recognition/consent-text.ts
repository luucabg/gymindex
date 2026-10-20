import type {DocumentLanguage} from './consent-jurisdiction.ts';
import {documentText} from './consent-jurisdiction.ts';
export type ConsentValidity='fixed'|'until_withdrawn';
export function consentDuration(locale:DocumentLanguage,mode:string|undefined,months:number){
 if(mode==='until_withdrawn')return {
  validity:documentText(locale,
   'Esta autorización seguirá siendo válida mientras el alumno mantenga su relación con esta sede y se conserven la finalidad y las condiciones aceptadas. El alumno o, cuando corresponda, su representante legal puede retirarla en cualquier momento, sin penalización. Si cambian la finalidad o las condiciones, debe obtenerse un nuevo permiso antes de continuar.',
   'This authorisation remains valid while the student maintains their relationship with this location and the accepted purpose and conditions remain unchanged. The student or, where appropriate, their legal guardian may withdraw it at any time, without penalty. A new consent must be obtained before continuing if the purpose or conditions change.',
   'Esta autorização mantém-se válida enquanto o aluno mantiver a relação com esta unidade e a finalidade e as condições aceites não se alterarem. O aluno ou, quando aplicável, o seu representante legal pode retirá-la a qualquer momento, sem penalização. Se a finalidade ou as condições mudarem, é necessário obter novo consentimento antes de continuar.',
   'Diese Einwilligung bleibt gültig, solange die Beziehung des Mitglieds zu diesem Standort besteht und der akzeptierte Zweck sowie die Bedingungen unverändert bleiben. Das Mitglied oder gegebenenfalls seine gesetzliche Vertretung kann sie jederzeit ohne Nachteile widerrufen. Ändern sich Zweck oder Bedingungen, ist vor der weiteren Verarbeitung eine neue Einwilligung einzuholen.',
   'ეს თანხმობა ძალაში რჩება, სანამ მოსწავლე ამ ფილიალთან ურთიერთობას ინარჩუნებს და მიღებული მიზანი და პირობები უცვლელია. მოსწავლეს ან, საჭიროების შემთხვევაში, მის კანონიერ წარმომადგენელს შეუძლია ნებისმიერ დროს, სანქციის გარეშე, თანხმობის გაწვევა. მიზნის ან პირობების შეცვლისას, დამუშავების გაგრძელებამდე საჭიროა ახალი თანხმობა.',
   'Esta autorização continua válida enquanto o aluno mantiver sua relação com esta unidade e a finalidade e as condições aceitas não mudarem. O aluno ou, quando aplicável, seu representante legal pode revogá-la a qualquer momento, sem penalidade. Se a finalidade ou as condições mudarem, um novo consentimento deve ser obtido antes de continuar.'),
  retention:documentText(locale,
   `Este justificante se conserva mientras el permiso esté vigente y durante ${months} meses después de que finalice. Su archivo no autoriza a seguir utilizando las referencias faciales. Las fotos, referencias y asistencias tienen los plazos indicados en sus apartados.`,
   `This evidence is retained while consent is valid and for ${months} months after it ends. Keeping the evidence does not authorise further use of facial references. Photos, references and attendance have the retention periods stated in their sections.`,
   `Este comprovativo é conservado enquanto o consentimento estiver em vigor e durante ${months} meses após o seu fim. O arquivo não autoriza a utilização das referências faciais. Fotos, referências e presenças têm os prazos indicados nos respetivos pontos.`,
   `Dieser Nachweis wird während der Gültigkeit der Einwilligung und für ${months} Monate nach deren Ende aufbewahrt. Seine Aufbewahrung erlaubt keine weitere Nutzung der Gesichtsreferenzen. Für Fotos, Referenzen und Anwesenheitsdaten gelten die in den jeweiligen Abschnitten angegebenen Fristen.`,
   `ეს მტკიცებულება ინახება თანხმობის მოქმედების პერიოდში და მისი დასრულებიდან ${months} თვის განმავლობაში. მისი შენახვა არ იძლევა სახის ნიმუშების შემდგომი გამოყენების უფლებას. ფოტოებზე, სახის ნიმუშებსა და დასწრების მონაცემებზე ვრცელდება შესაბამის ნაწილებში მითითებული ვადები.`,
   `Este comprovante é mantido enquanto o consentimento estiver válido e por ${months} meses após seu término. Seu arquivamento não autoriza o uso das referências faciais. Fotos, referências e presenças têm os prazos indicados nas respectivas seções.`),
 };
 return {validity:'',retention:documentText(locale,
  `Este justificante se conserva ${months} meses desde la firma. Al finalizar, se elimina y el permiso caduca.`,
  `This evidence is retained for ${months} months after signing. It is then deleted and consent expires.`,
  `Este comprovativo é conservado durante ${months} meses após a assinatura. No final é eliminado e o consentimento caduca.`,
  `Dieser Nachweis wird ${months} Monate nach der Unterschrift aufbewahrt. Danach wird er gelöscht und die Einwilligung läuft ab.`,
  `ეს ჩანაწერი ხელმოწერიდან ${months} თვის განმავლობაში ინახება. შემდეგ იშლება და ნებართვა იწურება.`)};
}
// Persist the displayed lifetime clause with the terms, rather than regenerating
// legal wording when an already signed document is downloaded years later.
export function consentTerms(locale:DocumentLanguage,terms:string,mode:string|undefined,months:number){
 terms=terms.replace(/\r\n?/g,'\n');
 const duration=consentDuration(locale,mode,months);
 const suffix=mode==='until_withdrawn'?`\n\n${duration.validity}\n\n${duration.retention}`:'';
 return suffix&&!terms.endsWith(suffix)?terms+suffix:terms;
}
export function editableConsentTerms(locale:DocumentLanguage,terms:string,mode:string|undefined,months:number){
 terms=terms.replace(/\r\n?/g,'\n');
 const suffix=consentTerms(locale,'',mode,months);
 return suffix&&terms.endsWith(suffix)?terms.slice(0,-suffix.length):terms;
}
export function consentDeclaration(locale:DocumentLanguage){
 return {
  ka:"აშკარად ვეთანხმები ბიომეტრიულ სახის ამოცნობას დასწრების აღრიცხვისთვის ამ პირობებით. ეს ნებაყოფლობითია. შემიძლია თანხმობის გაწვევა და ხელით აღრიცხვის გამოყენება სანქციის გარეშე. არ ვაძლევ ნებართვას ფოტოების გამოქვეყნებას ან რეკლამას. წავიკითხე დოკუმენტი და შემიძლია ასლის მიღება.",
  'pt-BR':"Consinto expressamente no reconhecimento facial biométrico para registrar presença nas condições deste documento. É opcional. Posso revogar o consentimento e usar o registro manual sem penalidade. Não autorizo a publicação de fotos nem publicidade. Li este documento e posso obter uma cópia.",
  de:"Ich willige ausdrücklich in die biometrische Gesichtserkennung zur Anwesenheitserfassung unter diesen Bedingungen ein. Dies ist freiwillig. Ich kann widerrufen und die manuelle Erfassung ohne Nachteile nutzen. Ich erlaube weder die Veröffentlichung von Fotos noch Werbung. Ich habe dieses Dokument gelesen und kann eine Kopie erhalten.",
  es:"Consiento expresamente el reconocimiento facial biométrico para registrar la asistencia en estas condiciones. Es opcional. Puedo retirar el consentimiento y utilizar el registro manual sin penalización. No autorizo la publicación de fotografías ni publicidad. He leído este documento y puedo obtener una copia.",
  en:"I explicitly consent to biometric facial recognition for attendance under these conditions. This is optional. I can withdraw consent and use manual attendance without a penalty. This does not authorise publication of photographs or advertising. I have read this document and can obtain a copy.",
  pt:"Consinto expressamente no reconhecimento facial biométrico para registar presenças nas condições deste documento. É facultativo. Posso retirar o consentimento e usar o registo manual sem penalização. Não autorizo a publicação de fotografias nem publicidade. Li este documento e posso obter uma cópia.",
 }[locale];
}
