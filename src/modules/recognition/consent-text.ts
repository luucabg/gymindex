import type {DocumentLanguage} from './consent-jurisdiction.ts';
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
