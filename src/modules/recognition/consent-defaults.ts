import {documentText,type DocumentLanguage,type ConsentJurisdiction} from './consent-jurisdiction.ts';
import type {ConsentDetails} from './consent-template.ts';

export function consentCountry(country:string):ConsentJurisdiction['country']{
 const code=country.toUpperCase();
 return ['ES','IE','DE','PT','BR','GE'].includes(code)?code as ConsentJurisdiction['country']:'OTHER';
}

// These describe the platform, not an academy's identity or a legal approval.
// Keep criteria aligned with consent expiry, reference cleanup and private file access.
export function defaultConsentDetails(language:DocumentLanguage,location:string,region?:string):ConsentDetails{
 const t=(es:string,en:string,pt:string,de:string,ka:string,br=pt)=>documentText(language,es,en,pt,de,ka,br);
 const facialRegion=region==='eu-central-1'?t('Frankfurt, Alemania','Frankfurt, Germany','Frankfurt, Alemanha','Frankfurt, Deutschland','ფრანკფურტი, გერმანია'):
  region==='eu-west-1'?t('Dublín, Irlanda','Dublin, Ireland','Dublim, Irlanda','Dublin, Irland','დუბლინი, ირლანდია'):null;
 return {
  location,
  provider:'Amazon Web Services (Amazon Rekognition)',
  countries:facialRegion?t(`Reconocimiento facial en ${facialRegion}. Cloudflare R2 almacena los archivos privados; Supabase gestiona la base de datos y Vercel aloja la aplicación. Estos proveedores operan internacionalmente, incluidos Estados Unidos. El contacto de privacidad facilita los destinos y garantías aplicables antes de activar el tratamiento`,
   `Facial recognition in ${facialRegion}. Cloudflare R2 stores private files; Supabase manages the database and Vercel hosts the application. These providers operate internationally, including in the United States. The privacy contact provides applicable destinations and safeguards before processing is enabled`,
   `Reconhecimento facial em ${facialRegion}. O Cloudflare R2 guarda os ficheiros privados; o Supabase gere a base de dados e o Vercel aloja a aplicação. Estes prestadores operam internacionalmente, incluindo nos Estados Unidos. O contacto de privacidade informa os destinos e garantias aplicáveis antes da ativação`,
   `Gesichtserkennung in ${facialRegion}. Cloudflare R2 speichert private Dateien; Supabase verwaltet die Datenbank und Vercel betreibt die Anwendung. Diese Anbieter sind international tätig, auch in den USA. Der Datenschutzkontakt informiert vor der Aktivierung über die geltenden Empfängerländer und Garantien`,
   `სახის ამოცნობა: ${facialRegion}. Cloudflare R2 ინახავს პირად ფაილებს, Supabase მართავს მონაცემთა ბაზას, Vercel კი აპლიკაციას მასპინძლობს. ეს მომწოდებლები საერთაშორისო დონეზე, მათ შორის აშშ-ში, მოქმედებენ. დამუშავების ჩართვამდე კონფიდენციალურობის საკონტაქტო პირი გაცნობებთ შესაბამის ქვეყნებსა და გარანტიებს`):t(
   'La región del reconocimiento facial todavía no está configurada. No se inicia el análisis hasta informar de su ubicación y de los destinos de almacenamiento y acceso de AWS, Cloudflare R2, Supabase y Vercel, incluidos los posibles accesos internacionales',
   'The facial recognition region has not been configured yet. Analysis does not start until the location and the storage and access destinations of AWS, Cloudflare R2, Supabase and Vercel, including possible international access, have been disclosed',
   'A região de reconhecimento facial ainda não está configurada. A análise só começa após informar a localização e os destinos de armazenamento e acesso de AWS, Cloudflare R2, Supabase e Vercel, incluindo possíveis acessos internacionais',
   'Die Region der Gesichtserkennung ist noch nicht eingerichtet. Die Analyse beginnt erst nach Information über den Standort sowie Speicher- und Zugriffsländer von AWS, Cloudflare R2, Supabase und Vercel einschließlich möglicher internationaler Zugriffe',
   'სახის ამოცნობის რეგიონი ჯერ არ არის დაყენებული. ანალიზი არ დაიწყება, სანამ არ გეცნობებათ მდებარეობა და AWS-ის, Cloudflare R2-ის, Supabase-ისა და Vercel-ის შენახვისა და წვდომის ქვეყნები, შესაძლო საერთაშორისო წვდომის ჩათვლით'),
  templateRetention:t(
   'Solo mientras el alumno esté activo y su permiso siga vigente. Al retirarlo, caducar, cambiar las condiciones aceptadas o eliminar la ficha, las referencias dejan de usarse y se solicita su eliminación al proveedor. El borrado físico se ejecuta mediante procesos con reintentos',
   'Only while the student is active and consent remains valid. Withdrawal, expiry, changed accepted terms or deletion of the profile stops use of the references and requests their deletion from the provider. Physical erasure is handled by retryable processes',
   'Apenas enquanto o aluno estiver ativo e o consentimento válido. A retirada, caducidade, alteração das condições aceites ou eliminação da ficha impede o uso das referências e solicita a sua eliminação ao prestador. O apagamento físico usa processos com novas tentativas',
   'Nur solange das Mitglied aktiv und seine Einwilligung gültig ist. Widerruf, Ablauf, geänderte Einwilligungsbedingungen oder Löschung des Profils beenden die Nutzung der Referenzen und veranlassen ihre Löschung beim Anbieter. Die physische Löschung erfolgt durch wiederholbare Prozesse',
   'მხოლოდ სანამ მოსწავლე აქტიურია და თანხმობა მოქმედებს. გაუქმების, ვადის გასვლის, მიღებული პირობების ცვლილების ან პროფილის წაშლისას ნიმუშების გამოყენება წყდება და მომწოდებელს ეგზავნება წაშლის მოთხოვნა. ფიზიკური წაშლა განმეორებითი მცდელობებით სრულდება'),
  recipients:t(
   'Personal autorizado de la academia para revisar coincidencias y asistencias; gymindex y sus proveedores AWS para el análisis facial, Cloudflare R2 para archivos privados, Supabase para fichas y permisos y Vercel para ejecutar la aplicación. No se comparten referencias faciales con otras academias',
   'Authorised academy staff review matches and attendance; gymindex and its providers AWS for facial analysis, Cloudflare R2 for private files, Supabase for profiles and consent, and Vercel for running the application. Facial references are not shared with other academies',
   'Pessoal autorizado da academia para rever correspondências e presenças; gymindex e os seus prestadores AWS para análise facial, Cloudflare R2 para ficheiros privados, Supabase para fichas e consentimentos e Vercel para executar a aplicação. As referências faciais não são partilhadas com outras academias',
   'Berechtigte Akademiemitarbeiter prüfen Treffer und Anwesenheiten; gymindex und seine Anbieter AWS für Gesichtsanalyse, Cloudflare R2 für private Dateien, Supabase für Profile und Einwilligungen sowie Vercel für den Betrieb der Anwendung. Gesichtsreferenzen werden nicht mit anderen Akademien geteilt',
   'აკადემიის უფლებამოსილი პერსონალი ამოწმებს დამთხვევებსა და დასწრებას; gymindex და მისი მომწოდებლები: AWS სახის ანალიზისთვის, Cloudflare R2 პირადი ფაილებისთვის, Supabase პროფილებისა და თანხმობისთვის, Vercel აპლიკაციის მუშაობისთვის. სახის ნიმუშები სხვა აკადემიებს არ გადაეცემა'),
  transfers:t(
   'Una región europea no excluye accesos desde otros países. Las transferencias que lo requieran deben contar con una decisión de adecuación aplicable o garantías como cláusulas contractuales tipo y las medidas complementarias necesarias. Puedes pedir al contacto de privacidad información y copia de las garantías. Este consentimiento no sustituye esas garantías',
   'A European region does not rule out access from other countries. Transfers requiring safeguards must rely on an applicable adequacy decision or safeguards such as standard contractual clauses and necessary supplementary measures. Ask the privacy contact for information and a copy of the safeguards. This consent does not replace them',
   'Uma região europeia não exclui acessos de outros países. As transferências que o exijam devem contar com decisão de adequação aplicável ou garantias como cláusulas contratuais-tipo e medidas complementares necessárias. Pode pedir informação e cópia das garantias ao contacto de privacidade. Este consentimento não as substitui',
   'Eine europäische Region schließt Zugriffe aus anderen Ländern nicht aus. Soweit erforderlich, müssen Übermittlungen auf einem anwendbaren Angemessenheitsbeschluss oder Garantien wie Standardvertragsklauseln und nötigen ergänzenden Maßnahmen beruhen. Informationen und eine Kopie der Garantien erhalten Sie beim Datenschutzkontakt. Diese Einwilligung ersetzt sie nicht',
   'ევროპული რეგიონი არ გამორიცხავს სხვა ქვეყნებიდან წვდომას. საჭირო გადაცემები უნდა ეყრდნობოდეს მოქმედ ადეკვატურობის გადაწყვეტილებას ან გარანტიებს, როგორიცაა სტანდარტული სახელშეკრულებო პირობები და დამატებითი ზომები. ინფორმაცია და გარანტიების ასლი მოითხოვეთ კონფიდენციალურობის კონტაქტთან. თანხმობა ამ გარანტიებს არ ცვლის'),
  attendanceRetention:t(
   'Se guardan separadas de las referencias faciales mientras la academia mantenga la ficha para gestionar asistencia y progreso. Retirar este permiso no borra por sí solo esas asistencias. Puedes solicitar su supresión al contacto indicado; la academia debe justificar cualquier conservación adicional y no mantenerlas indefinidamente',
   'Attendance is stored separately from facial references while the academy keeps the profile to manage attendance and progress. Withdrawing this consent does not itself erase attendance. Request erasure from the stated contact; the academy must justify any further retention and must not retain records indefinitely',
   'As presenças são guardadas separadamente das referências faciais enquanto a academia mantiver a ficha para gerir presenças e progresso. Retirar este consentimento não elimina essas presenças. Pode pedir eliminação ao contacto indicado; a academia deve justificar conservação adicional e não a manter indefinidamente',
   'Anwesenheiten werden getrennt von Gesichtsreferenzen gespeichert, solange die Akademie das Profil zur Verwaltung von Anwesenheit und Fortschritt führt. Der Widerruf löscht sie nicht automatisch. Löschung kann beim angegebenen Kontakt verlangt werden; weitere Aufbewahrung ist zu begründen und darf nicht unbefristet sein',
   'დასწრება ინახება სახის ნიმუშებისგან დამოუკიდებლად, სანამ აკადემია პროფილს დასწრებისა და პროგრესის სამართავად ინახავს. თანხმობის გაუქმება დასწრებას ავტომატურად არ შლის. წაშლა შეგიძლიათ მოითხოვოთ მითითებულ კონტაქტთან; დამატებით შენახვას სჭირდება დასაბუთება და ის უვადო არ უნდა იყოს'),
  backups:t(
   'Las copias de recuperación no se usan para reutilizar datos suprimidos. Si se restaura una copia, deben reaplicarse las retiradas y supresiones antes de reactivar el reconocimiento. No se promete borrado instantáneo de todas las copias; el contacto de privacidad informa de los ciclos y excepciones aplicables',
   'Recovery copies are not used to reuse erased data. Following a restoration, withdrawals and erasures must be reapplied before recognition resumes. Instant erasure from all copies is not promised; the privacy contact provides applicable backup cycles and exceptions',
   'As cópias de recuperação não servem para reutilizar dados eliminados. Num restauro, retiradas e eliminações devem ser reaplicadas antes de reativar o reconhecimento. Não se promete apagamento imediato de todas as cópias; o contacto de privacidade informa os ciclos e exceções aplicáveis',
   'Sicherungskopien dienen nicht zur Wiederverwendung gelöschter Daten. Nach einer Wiederherstellung sind Widerrufe und Löschungen vor erneuter Gesichtserkennung anzuwenden. Eine sofortige Löschung aus allen Kopien wird nicht zugesagt; der Datenschutzkontakt informiert über Sicherungszyklen und Ausnahmen',
   'სარეზერვო ასლები არ გამოიყენება წაშლილი მონაცემების ხელახლა გამოსაყენებლად. აღდგენისას გაუქმებები და წაშლები ხელახლა უნდა შესრულდეს ამოცნობის ჩართვამდე. ყველა ასლიდან მყისიერი წაშლა არ არის დაპირებული; კონფიდენციალურობის კონტაქტი გაცნობებთ მოქმედ ციკლებსა და გამონაკლისებს'),
  privacyOfficer:t(
   'Utiliza el contacto de privacidad de la cabecera. Si la academia tiene un delegado de protección de datos, debe facilitar también su contacto antes de recoger la autorización',
   'Use the privacy contact in the heading. If the academy has a data protection officer, it must also provide their contact before collecting consent',
   'Utilize o contacto de privacidade do cabeçalho. Se a academia tiver encarregado de proteção de dados, deve informar também o seu contacto antes de recolher o consentimento',
   'Nutzen Sie den Datenschutzkontakt im Kopf des Dokuments. Hat die Akademie einen Datenschutzbeauftragten, muss sie dessen Kontakt ebenfalls vor Einholung der Einwilligung mitteilen',
   'გამოიყენეთ დოკუმენტის დასაწყისში მითითებული კონფიდენციალურობის კონტაქტი. თუ აკადემიას ჰყავს მონაცემთა დაცვის ოფიცერი, თანხმობის მიღებამდე მისი კონტაქტიც უნდა მოგაწოდოთ'),
 };
}
