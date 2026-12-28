import {academyCountries} from '../../lib/geography.ts';
import {markets,gdprUrl,euConsumerUrl} from './markets.ts';

export const legalCountries=academyCountries;
export type LegalCountry=typeof legalCountries[number];
export function isLegalCountry(value:unknown):value is LegalCountry {
 return legalCountries.some(code=>code===value);
}

// Country notes supplement the versioned contract. Local review remains a release item.
export const countryLegalNotes: Record<LegalCountry, {
 language: string;
 title: string;
 paragraphs: string[];
 sources: {label: string; url: string}[];
}> = {
 ES: {
  language: 'es', title: 'Academias en España',
  paragraphs: [
   'Tu academia decide cómo se utilizan tu ficha, tus asistencias y tus cuotas. Pídele a ella que corrija una asistencia, te dé acceso a tu ficha o revise una publicación. Para tu cuenta personal de gymindex o la suscripción al programa, escribe a soporte@gymindex.app. Puedes reclamar ante la AEPD.',
   'El responsable debe responder a las solicitudes de derechos en un mes. Si la complejidad o el número de solicitudes lo exige, puede ampliar el plazo hasta dos meses más y debe explicar los motivos dentro del primer mes.',
   'Si la base es el consentimiento y el alumno tiene menos de 14 años, debe constar la autorización de quien ejerza la patria potestad o tutela. Comprueba también si el acto exige representación legal. El alta del alumno no autoriza a publicar fotos.',
   'Identificar caras para pasar lista exige una base del artículo 6 del RGPD y una excepción aplicable del artículo 9. Documenta por qué sería necesario frente a la lista manual y evalúa el impacto antes de un tratamiento de alto riesgo. Una firma por sí sola no acredita proporcionalidad.',
   'Si una brecha puede suponer un riesgo para las personas, el responsable debe avisar a la autoridad sin dilación indebida y, si es posible, dentro de las 72 horas desde que tenga constancia. Si es probable un riesgo alto, debe informar también a las personas afectadas sin dilación indebida, salvo las excepciones legales. Documenta también los incidentes que no requieran aviso.',
   'El servicio se dirige a academias. Si te corresponde protección como consumidor en un contrato de servicios a distancia, el plazo general de desistimiento es de 14 días naturales desde su celebración, sujeto a las excepciones legales. Para una cuota deportiva, consulta el contrato con tu academia.',
  ],
  sources: [
   {label:'RGPD, arts. 6, 9, 12, 28 y 33 a 35',url:'https://eur-lex.europa.eu/legal-content/ES/TXT/?uri=CELEX%3A32016R0679'},
   {label:'LOPDGDD, art. 7',url:'https://www.boe.es/buscar/act.php?id=BOE-A-2018-16673#a7'},
   {label:'AEPD',url:'https://www.aepd.es/'},
   {label:'Consumo, arts. 102 a 108',url:'https://www.boe.es/buscar/act.php?id=BOE-A-2007-20555#a102'},
  ],
 },
 IE: {
  language: 'en', title: 'Academies in Ireland',
  paragraphs: ['The academy controls its student records. The data processing agreement governs gymindex’s work on its behalf under the GDPR and the Data Protection Act 2018. Send privacy requests to soporte@gymindex.app. You may complain to the Data Protection Commission.', 'The subscription is intended for professional academy management. Mandatory consumer rights continue to apply wherever the customer legally qualifies for them.'],
  sources: [{label: 'Data Protection Commission', url: 'https://www.dataprotection.ie'}, {label: 'Data Protection Act 2018', url: 'https://www.irishstatutebook.ie/eli/2018/act/7/enacted/en/html'}],
 },
 PT: {
  language: 'pt', title: 'Academias em Portugal',
  paragraphs: ['A academia é responsável pelos dados dos seus alunos. O acordo de tratamento regula a atuação do gymindex como subcontratante ao abrigo do RGPD e da Lei n.º 58/2019. Pode exercer os seus direitos em suporte através de soporte@gymindex.app e apresentar reclamação à CNPD.', 'A subscrição destina-se à gestão profissional da academia. Mantêm-se os direitos imperativos que sejam aplicáveis aos consumidores.'],
  sources: [{label: 'CNPD', url: 'https://www.cnpd.pt'}, {label: 'Lei n.º 58/2019', url: 'https://diariodarepublica.pt/dr/detalhe/lei/58-2019-123815982'}],
 },
 DE: {
  language: 'de', title: 'Akademien in Deutschland',
  paragraphs: ['Die Akademie ist für die Daten ihrer Mitglieder verantwortlich. Der Auftragsverarbeitungsvertrag regelt die Verarbeitung durch gymindex nach DSGVO und BDSG. Datenschutzanfragen können an soporte@gymindex.app gerichtet werden. Eine Beschwerde bei der zuständigen Datenschutzaufsichtsbehörde bleibt möglich.', 'Das Abonnement dient der beruflichen Verwaltung der Akademie. Zwingende Verbraucherrechte bleiben bestehen, wenn die gesetzlichen Voraussetzungen erfüllt sind. Für Verbraucherverträge können besondere Widerrufs- und Kündigungsanforderungen gelten, einschließlich § 312k BGB.'],
  sources: [{label: 'BDSG', url: 'https://www.gesetze-im-internet.de/bdsg_2018/'}, {label: '§ 312k BGB', url: 'https://www.gesetze-im-internet.de/bgb/__312k.html'}, {label: 'Datenschutzkonferenz', url: 'https://www.datenschutzkonferenz-online.de/datenschutzaufsichtsbehoerden.html'}],
 },
 FR: {
  language: 'fr', title: 'Académies en France',
  paragraphs: ['L’académie est responsable des données de ses élèves. L’accord de sous-traitance encadre le traitement effectué par gymindex selon le RGPD et la loi Informatique et Libertés. Vous pouvez exercer vos droits auprès de soporte@gymindex.app et adresser une réclamation à la CNIL.', 'L’abonnement est destiné à la gestion professionnelle de l’académie. Les dispositions impératives applicables aux consommateurs restent applicables lorsque leurs conditions sont réunies.'],
  sources: [{label: 'CNIL, droits des personnes', url: 'https://www.cnil.fr/fr/mes-demarches/les-droits-pour-maitriser-vos-donnees-personnelles'}, {label: 'CNIL, sous-traitance', url: 'https://www.cnil.fr/fr/qualification-juridique-sous-traitance'}],
 },
 PL: {
  language: 'pl', title: 'Akademie w Polsce',
  paragraphs: ['Akademia jest administratorem danych swoich uczniów. Umowa powierzenia określa przetwarzanie przez gymindex zgodnie z RODO i właściwym prawem polskim. Wnioski dotyczące danych można przesyłać na adres soporte@gymindex.app. Przysługuje prawo wniesienia skargi do Prezesa UODO.', 'Abonament służy do zawodowego zarządzania akademią. Obowiązkowe uprawnienia konsumenckie mają zastosowanie, jeżeli spełnione są ustawowe warunki, także w przypadkach szczególnej ochrony osób prowadzących jednoosobową działalność.'],
  sources: [{label: 'UODO', url: 'https://uodo.gov.pl'}, {label: 'Inspekcja Handlowa, ochrona konsumentów', url: 'https://wiih.rzeszow.pl/dla-konsumenta-/czy-jestem-konsumentem'}, {label: 'UODO, obowiązki administratora i podmiotu przetwarzającego', url: 'https://www.uodo.gov.pl/pl/676/4258'}],
 },
 IT: {
  language: 'it', title: 'Accademie in Italia',
  paragraphs: ['L’accademia è titolare dei dati dei propri allievi. L’accordo sul trattamento disciplina le attività di gymindex come responsabile ai sensi del GDPR e della normativa italiana applicabile. Le richieste sui dati possono essere inviate a soporte@gymindex.app. È possibile presentare reclamo al Garante per la protezione dei dati personali.', 'L’abbonamento è destinato alla gestione professionale dell’accademia. Restano applicabili i diritti inderogabili dei consumatori quando ne ricorrono i presupposti.'],
  sources: [{label: 'Garante per la protezione dei dati personali', url: 'https://www.garanteprivacy.it/it/i-miei-diritti'}],
 },
 NL: {
  language: 'nl', title: 'Academies in Nederland',
  paragraphs: ['De academie is verantwoordelijk voor de gegevens van haar leerlingen. De verwerkersovereenkomst regelt de verwerking door gymindex op grond van de AVG en de toepasselijke Nederlandse wetgeving. Vragen en verzoeken over persoonsgegevens kunt u sturen naar soporte@gymindex.app. U kunt een klacht indienen bij de Autoriteit Persoonsgegevens.', 'Het abonnement is bedoeld voor professioneel beheer van de academie. Dwingende consumentenrechten blijven van toepassing wanneer aan de wettelijke voorwaarden is voldaan.'],
  sources: [{label: 'Autoriteit Persoonsgegevens', url: 'https://www.autoriteitpersoonsgegevens.nl'}],
 },
 BR: {
  language: 'pt-BR', title: 'Academias no Brasil',
  paragraphs: [
   'A academia é a controladora das fichas, chamadas e mensalidades. Procure a academia para acessar ou corrigir esses dados. O gymindex atua como operador sob suas instruções. Para sua conta pessoal ou assinatura do software, escreva para soporte@gymindex.app. Você também pode recorrer à ANPD.',
   'A LGPD prevê confirmação ou acesso em formato simplificado imediatamente ou uma declaração completa em até 15 dias a partir do pedido, observadas as regras específicas aplicáveis. Esse prazo se refere à confirmação e ao acesso.',
   'O melhor interesse de crianças e adolescentes deve prevalecer. Identifique a base legal para cada finalidade. Se o tratamento de dados de uma criança depender de consentimento, obtenha autorização específica e em destaque de pelo menos um dos pais ou responsável legal e verifique a autorização.',
   'A biometria vinculada a uma pessoa é um dado sensível. Avalie o artigo 11 da LGPD, a necessidade do tratamento e a opção de chamada manual. A autorização de uso de imagem para divulgação é independente.',
   'A Resolução CD/ANPD nº 32/2026 reconhece a adequação da União Europeia no âmbito indicado na decisão. Verifique o destino e os suboperadores em cada transferência posterior. Um servidor na Europa não garante por si só a regularidade de todo o fluxo.',
   'Se um incidente puder causar risco ou dano relevante, a regra geral é que o controlador comunique a ANPD e os titulares afetados em três dias úteis a partir do conhecimento de que dados pessoais foram afetados. Verifique prazos especiais. O operador deve avisar o controlador sem demora injustificada.',
   'Quando houver relação de consumo e contratação fora do estabelecimento, o artigo 49 do CDC prevê sete dias para arrependimento, contados da assinatura ou do recebimento do produto ou serviço, conforme o caso.',
  ],
  sources: [
   {label:'LGPD, arts. 11, 14, 18 e 19',url:'https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm'},
   {label:'ANPD, crianças e adolescentes',url:'https://bibliotecadigital.mj.gov.br/bitstream/1/10215/2/Enunciado_ANPD_2023_1.html'},
   {label:'ANPD, transferências internacionais',url:'https://www.gov.br/anpd/pt-br/assuntos/assuntos-internacionais/transferencia-internacional-de-dados'},
   {label:'ANPD, incidentes',url:'https://www.gov.br/anpd/pt-br/anpd/canais_atendimento/agente-de-tratamento/comunicado-de-incidente-de-seguranca-cis'},
   {label:'Código de Defesa do Consumidor',url:'https://www.planalto.gov.br/ccivil_03/leis/l8078compilado.htm'},
  ],
 },
 GE: {
  language: 'ka', title: 'აკადემიები საქართველოში',
  paragraphs: [
   'მოსწავლის ჩანაწერების, დასწრებისა და საწევრო გადასახადების შესახებ მიმართეთ აკადემიას. მონაცემთა დამუშავებისთვის პასუხისმგებელია აკადემია. gymindex ამ მონაცემებს მისი მითითებით ამუშავებს. პირად ანგარიშთან ან პროგრამის გამოწერასთან დაკავშირებით მოგვწერეთ მისამართზე soporte@gymindex.app. საჩივრით შეგიძლიათ მიმართოთ სახელმწიფო აუდიტის სამსახურს.',
   'მონაცემებზე წვდომისა და ასლის მიღების ზოგადი ვადაა 10 სამუშაო დღე. განსაკუთრებულ შემთხვევაში ვადა დასაბუთებით შეიძლება გაგრძელდეს კიდევ მაქსიმუმ 10 სამუშაო დღით. ამის შესახებ დაუყოვნებლივ უნდა გეცნობოთ.',
   'თუ მონაცემები თანხმობის საფუძველზე მუშავდება და მოსწავლეს 16 წელი არ შესრულებია, საჭიროა მშობლის ან სხვა კანონიერი წარმომადგენლის თანხმობის შემოწმება. არასრულწლოვნის განსაკუთრებული კატეგორიის მონაცემებისთვის საჭიროა წარმომადგენლის წერილობითი თანხმობა, გარდა კანონით პირდაპირ გათვალისწინებული შემთხვევებისა. გაითვალისწინეთ ბავშვის საუკეთესო ინტერესები.',
   'სახის ამოცნობამდე შეაფასეთ, შესაძლებელია თუ არა მიზნის მიღწევა დასწრების ხელით აღრიცხვით. ბიომეტრიული მონაცემების დამუშავებისთვის უნდა შესრულდეს კანონის მე-6 და მე-9 მუხლების პირობები. ფოტოს გამოქვეყნებას ცალკე სამართლებრივი საფუძველი სჭირდება.',
   'საზღვარგარეთ მონაცემების გადაცემამდე შეამოწმეთ მიმღები, დაცვის გარანტიები და შემდგომი გადაცემები. თუ საფუძველია კანონის 37-ე მუხლის მე-2 პუნქტის „ბ“ ქვეპუნქტით გათვალისწინებული შეთანხმება, წინასწარ მიიღეთ სახელმწიფო აუდიტის სამსახურის ნებართვა.',
   'აღრიცხეთ ინციდენტი და მიღებული ზომები. კანონის 29-ე მუხლით გათვალისწინებულ შემთხვევებში სახელმწიფო აუდიტის სამსახურს აცნობეთ ინციდენტის გამოვლენიდან არაუგვიანეს 72 საათისა. ცალკე შეაფასეთ მონაცემთა სუბიექტის ინფორმირების ვალდებულება.',
   'თუ თქვენზე ვრცელდება მომხმარებლის უფლებების დაცვის კანონის შესაბამისი წესები, მომსახურების დისტანციურ ხელშეკრულებაზე უარის თქმის ზოგადი ვადაა 14 კალენდარული დღე ხელშეკრულების დადებიდან. მოქმედებს კანონით გათვალისწინებული გამონაკლისები. ხელშეკრულების დადებამდე მოითხოვეთ სრული ინფორმაცია ქართულ ენაზე.',
  ],
  sources: [
   {label:'პერსონალურ მონაცემთა დაცვის შესახებ',url:'https://matsne.gov.ge/ka/document/view/5827307'},
   {label:'სახელმწიფო აუდიტის სამსახური',url:'https://pdp.sao.ge/en'},
   {label:'მომხმარებლის უფლებების დაცვის შესახებ',url:'https://matsne.gov.ge/ka/document/view/5420598'},
  ],
 },
 AT: {
  language: 'de', title: 'Akademien in Österreich',
  paragraphs: [
   'Für Auskunft, Berichtigung oder Löschung von Trainingsdaten wenden Sie sich an Ihre Akademie. Für Ihr gymindex-Konto ist gymindex zuständig.',
   'Sie können ohne Gesichtserkennung teilnehmen. Prüfen Sie vor der Nutzung die Vorgaben der DSGVO und des österreichischen Datenschutzgesetzes.',
  ],
  sources: [
   {label:markets.AT.authority,url:markets.AT.url},
   {label:'2016/679 (EU)',url:gdprUrl},
   {label:'Your Europe',url:euConsumerUrl},
  ],
 },
 BE: {
  language: 'fr', title: 'Académies en Belgique',
  paragraphs: [
   'Demandez à votre académie de rectifier une présence ou de vous communiquer votre dossier. Pour votre compte gymindex, contactez directement le service.',
   'La présence peut être enregistrée sans reconnaissance faciale. Vérifiez la compétence de l’autorité selon le responsable du traitement.',
  ],
  sources: [
   {label:markets.BE.authority,url:markets.BE.url},
   {label:'2016/679 (EU)',url:gdprUrl},
   {label:'Your Europe',url:euConsumerUrl},
  ],
 },
 BG: {
  language: 'bg', title: 'Академии в България',
  paragraphs: [
   'За достъп до досието или корекция на присъствие се обърнете към академията. За личния профил в gymindex се свържете с услугата.',
   'Присъствието може да се отбелязва ръчно. Записването в академията не разрешава лицево разпознаване.',
  ],
  sources: [
   {label:markets.BG.authority,url:markets.BG.url},
   {label:'2016/679 (EU)',url:gdprUrl},
   {label:'Your Europe',url:euConsumerUrl},
  ],
 },
 HR: {
  language: 'hr', title: 'Akademije u Hrvatskoj',
  paragraphs: [
   'Za pristup evidenciji ili ispravak dolazaka obratite se akademiji. Za osobni račun obratite se službi gymindex.',
   'Dolazak se može zabilježiti ručno. Upis nije odobrenje za prepoznavanje lica.',
  ],
  sources: [
   {label:markets.HR.authority,url:markets.HR.url},
   {label:'2016/679 (EU)',url:gdprUrl},
   {label:'Your Europe',url:euConsumerUrl},
  ],
 },
 CY: {
  language: 'el', title: 'Ακαδημίες στην Κύπρο',
  paragraphs: [
   'Για πρόσβαση στον φάκελό σας ή διόρθωση παρουσιών επικοινωνήστε με την ακαδημία. Για τον προσωπικό λογαριασμό σας απευθυνθείτε στο gymindex.',
   'Η παρουσία μπορεί να καταγραφεί χειροκίνητα. Η εγγραφή δεν επιτρέπει την αναγνώριση προσώπου.',
  ],
  sources: [
   {label:markets.CY.authority,url:markets.CY.url},
   {label:'2016/679 (EU)',url:gdprUrl},
   {label:'Your Europe',url:euConsumerUrl},
  ],
 },
 CZ: {
  language: 'cs', title: 'Akademie v Česku',
  paragraphs: [
   'O přístup k záznamům nebo opravu docházky požádejte svou akademii. Se záležitostmi osobního účtu se obraťte na gymindex.',
   'Docházku lze evidovat ručně. Přihlášení do akademie není souhlasem s rozpoznáváním obličeje.',
  ],
  sources: [
   {label:markets.CZ.authority,url:markets.CZ.url},
   {label:'2016/679 (EU)',url:gdprUrl},
   {label:'Your Europe',url:euConsumerUrl},
  ],
 },
 DK: {
  language: 'da', title: 'Akademier i Danmark',
  paragraphs: [
   'Kontakt akademiet for at få indsigt i dine oplysninger eller få rettet fremmøde. Kontakt gymindex om din personlige konto.',
   'Fremmøde kan registreres manuelt. Tilmelding giver ikke samtykke til ansigtsgenkendelse.',
  ],
  sources: [
   {label:markets.DK.authority,url:markets.DK.url},
   {label:'2016/679 (EU)',url:gdprUrl},
   {label:'Your Europe',url:euConsumerUrl},
  ],
 },
 EE: {
  language: 'et', title: 'Spordikoolid Eestis',
  paragraphs: [
   'Oma andmetega tutvumiseks või kohaloleku parandamiseks pöördu spordikooli poole. Isikliku konto küsimustes pöördu gymindexi poole.',
   'Kohalolekut saab märkida käsitsi. Registreerumine ei anna luba näotuvastuseks.',
  ],
  sources: [
   {label:markets.EE.authority,url:markets.EE.url},
   {label:'2016/679 (EU)',url:gdprUrl},
   {label:'Your Europe',url:euConsumerUrl},
  ],
 },
 FI: {
  language: 'fi', title: 'Akatemiat Suomessa',
  paragraphs: [
   'Voit tarkastaa tietosi tai pyytää läsnäolotiedon oikaisua ottamalla yhteyttä akatemiaasi. Henkilökohtaista tiliä koskevissa asioissa ota yhteyttä gymindexiin.',
   'Läsnäolon voi kirjata käsin. Ilmoittautuminen ei anna lupaa kasvojentunnistukseen.',
  ],
  sources: [
   {label:markets.FI.authority,url:markets.FI.url},
   {label:'2016/679 (EU)',url:gdprUrl},
   {label:'Your Europe',url:euConsumerUrl},
  ],
 },
 GR: {
  language: 'el', title: 'Ακαδημίες στην Ελλάδα',
  paragraphs: [
   'Ζητήστε από την ακαδημία πρόσβαση στο αρχείο σας ή διόρθωση μιας παρουσίας. Για τον λογαριασμό σας επικοινωνήστε με το gymindex.',
   'Η καταγραφή παρουσίας μπορεί να γίνει χωρίς βιομετρικά στοιχεία. Η εγγραφή δεν αποτελεί συγκατάθεση για αναγνώριση προσώπου.',
  ],
  sources: [
   {label:markets.GR.authority,url:markets.GR.url},
   {label:'2016/679 (EU)',url:gdprUrl},
   {label:'Your Europe',url:euConsumerUrl},
  ],
 },
 HU: {
  language: 'hu', title: 'Akadémiák Magyarországon',
  paragraphs: [
   'Az adatok megismerését és a jelenléti adatok javítását az akadémiától kérheti. Személyes fiókjával kapcsolatban forduljon a gymindexhez.',
   'A jelenlét kézzel is rögzíthető. A beiratkozás nem jelent hozzájárulást az arcfelismeréshez.',
  ],
  sources: [
   {label:markets.HU.authority,url:markets.HU.url},
   {label:'2016/679 (EU)',url:gdprUrl},
   {label:'Your Europe',url:euConsumerUrl},
  ],
 },
 LV: {
  language: 'lv', title: 'Akadēmijas Latvijā',
  paragraphs: [
   'Lai piekļūtu saviem datiem vai labotu apmeklējumu, sazinieties ar akadēmiju. Par personīgo kontu sazinieties ar gymindex.',
   'Apmeklējumu var reģistrēt manuāli. Reģistrācija nav piekrišana sejas atpazīšanai.',
  ],
  sources: [
   {label:markets.LV.authority,url:markets.LV.url},
   {label:'2016/679 (EU)',url:gdprUrl},
   {label:'Your Europe',url:euConsumerUrl},
  ],
 },
 LT: {
  language: 'lt', title: 'Akademijos Lietuvoje',
  paragraphs: [
   'Dėl prieigos prie duomenų ar lankomumo įrašų taisymo kreipkitės į akademiją. Dėl asmeninės paskyros kreipkitės į gymindex.',
   'Lankomumą galima žymėti rankiniu būdu. Registracija nėra sutikimas naudoti veido atpažinimą.',
  ],
  sources: [
   {label:markets.LT.authority,url:markets.LT.url},
   {label:'2016/679 (EU)',url:gdprUrl},
   {label:'Your Europe',url:euConsumerUrl},
  ],
 },
 LU: {
  language: 'fr', title: 'Académies au Luxembourg',
  paragraphs: [
   'Pour accéder à votre dossier ou faire rectifier une présence, adressez-vous à votre académie. Contactez gymindex pour votre compte personnel.',
   'La présence peut être notée manuellement. L’inscription ne vaut pas accord pour la reconnaissance faciale.',
  ],
  sources: [
   {label:markets.LU.authority,url:markets.LU.url},
   {label:'2016/679 (EU)',url:gdprUrl},
   {label:'Your Europe',url:euConsumerUrl},
  ],
 },
 MT: {
  language: 'en', title: 'Academies in Malta',
  paragraphs: [
   'Ask the academy for access to training records or a correction to attendance. Contact gymindex for requests about your personal account.',
   'You can check in manually. Joining the academy does not authorise facial identification.',
  ],
  sources: [
   {label:markets.MT.authority,url:markets.MT.url},
   {label:'2016/679 (EU)',url:gdprUrl},
   {label:'Your Europe',url:euConsumerUrl},
  ],
 },
 RO: {
  language: 'ro', title: 'Academii în România',
  paragraphs: [
   'Pentru acces la dosar sau corectarea prezenței, contactează academia. Pentru contul personal, contactează gymindex.',
   'Prezența poate fi înregistrată manual. Înscrierea nu reprezintă un acord pentru recunoașterea facială.',
  ],
  sources: [
   {label:markets.RO.authority,url:markets.RO.url},
   {label:'2016/679 (EU)',url:gdprUrl},
   {label:'Your Europe',url:euConsumerUrl},
  ],
 },
 SK: {
  language: 'sk', title: 'Akadémie na Slovensku',
  paragraphs: [
   'O prístup k záznamom alebo opravu dochádzky požiadajte akadémiu. V súvislosti s osobným účtom sa obráťte na gymindex.',
   'Dochádzku možno evidovať ručne. Prihlásenie nie je súhlasom s rozpoznávaním tváre.',
  ],
  sources: [
   {label:markets.SK.authority,url:markets.SK.url},
   {label:'2016/679 (EU)',url:gdprUrl},
   {label:'Your Europe',url:euConsumerUrl},
  ],
 },
 SI: {
  language: 'sl', title: 'Akademije v Sloveniji',
  paragraphs: [
   'Za dostop do podatkov ali popravek prisotnosti se obrnite na akademijo. Za osebni račun se obrnite na gymindex.',
   'Prisotnost je mogoče beležiti ročno. Vpis ne pomeni soglasja za prepoznavanje obraza.',
  ],
  sources: [
   {label:markets.SI.authority,url:markets.SI.url},
   {label:'2016/679 (EU)',url:gdprUrl},
   {label:'Your Europe',url:euConsumerUrl},
  ],
 },
 SE: {
  language: 'sv', title: 'Akademier i Sverige',
  paragraphs: [
   'Kontakta akademin för att få tillgång till dina uppgifter eller rätta närvaron. Kontakta gymindex om ditt personliga konto.',
   'Närvaro kan registreras manuellt. Anmälan innebär inte samtycke till ansiktsigenkänning.',
  ],
  sources: [
   {label:markets.SE.authority,url:markets.SE.url},
   {label:'2016/679 (EU)',url:gdprUrl},
   {label:'Your Europe',url:euConsumerUrl},
  ],
 },
 MX: {
  language: 'es', title: 'Academias en México',
  paragraphs: [
   'Consulta el aviso de privacidad de tu academia para ejercer los derechos de acceso, rectificación, cancelación y oposición (ARCO) sobre tu ficha. Pide también el procedimiento para revocar tu autorización.',
   'La asistencia puede registrarse a mano. Si se propone identificarte por el rostro, pide que se expliquen la finalidad, los destinatarios y el plazo de conservación. Si los datos son sensibles y el tratamiento se basa en tu consentimiento, debe ser expreso y por escrito.',
   'Si contratas en línea como consumidor, comprueba los avisos y la forma de cancelar los cargos recurrentes antes de aceptar.',
  ],
  sources: [
   {label:markets.MX.authority,url:markets.MX.url},
   {label:'LFPDPPP',url:'https://www.diputados.gob.mx/LeyesBiblio/pdf/LFPDPPP.pdf'},
   {label:'Ley Federal de Protección al Consumidor, artículo 76 Bis',url:'https://gaceta.diputados.gob.mx/PDF/66/2025/sep/DOF12DIC2025-Art76BisLeyFedProtConsumidor.pdf'},
  ],
 },
 CO: {
  language: 'es', title: 'Academias en Colombia',
  paragraphs: [
   'Puedes consultar, actualizar y rectificar tu información y solicitar prueba de la autorización cuando corresponda. Presenta primero la consulta o reclamo ante el responsable o encargado antes de acudir a la SIC.',
   'Los datos biométricos son sensibles. Deben explicarte que es facultativo responder sobre ellos. Rechazar el reconocimiento facial no impide entrenar ni pasar lista manualmente.',
   'Para datos de niños y adolescentes se deben respetar sus derechos prevalentes y su interés superior. El documento de un adulto no sustituye esa evaluación.',
  ],
  sources: [
   {label:markets.CO.authority,url:markets.CO.url},
   {label:'Ley 1581 de 2012',url:'https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=49981'},
   {label:'Estatuto del Consumidor',url:'https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=44306'},
  ],
 },
 AR: {
  language: 'es', title: 'Academias en Argentina',
  paragraphs: [
   'Podés pedir a la academia acceso, rectificación, actualización o supresión de tu ficha. Para los datos de tu cuenta personal, escribí al contacto de gymindex. La AAIP atiende denuncias de protección de datos.',
   'Antes de autorizar un uso de tu imagen, pedí información sobre la finalidad, quién la recibe y cómo retirar el permiso. Podés registrar la asistencia de forma manual. Publicar fotos requiere una decisión distinta.',
   'Si contratás a distancia como consumidor, revisá el derecho de revocación y las excepciones aplicables. Cancelar una renovación y revocar la contratación son trámites distintos.',
  ],
  sources: [
   {label:markets.AR.authority,url:markets.AR.url},
   {label:'Ley 25.326',url:'https://www.argentina.gob.ar/normativa/nacional/ley-25326-64790/actualizacion'},
   {label:'Código Civil y Comercial',url:'https://www.argentina.gob.ar/normativa/nacional/ley-26994-235975/actualizacion'},
  ],
 },
 US: {
  language: 'en-US', title: 'Academies in the United States',
  paragraphs: ['Applicable privacy, automatic-renewal and sales-tax requirements can depend on the state and on statutory thresholds. The academy must identify its operating states and the states relevant to its students. Send privacy requests to soporte@gymindex.app. Mandatory federal and state rights remain available.', 'Where the CCPA applies, the data processing agreement limits gymindex to the contracted business purposes and requires cooperation with rights requests. Biometric processing requires a separate state-specific assessment, including applicable notice, consent and deletion requirements.', 'The recurring price and frequency are shown before payment. The owner can manage renewal from the subscription settings. Any additional mandatory cancellation or renewal-notice requirements must be assessed for the relevant state.'],
  sources: [{label: 'California privacy law, effective 2026', url: 'https://cppa.ca.gov/regulations/pdf/ccpa_statute_eff_20260101.pdf'}, {label: 'FTC, ROSCA', url: 'https://www.ftc.gov/legal-library/browse/statutes/restore-online-shoppers-confidence-act'}],
 },
 GB: {
  language: 'en-GB', title: 'Academies in the United Kingdom',
  paragraphs: ['The academy controls its student records. Processing on its behalf is governed by the data processing agreement and applicable UK data protection law. Privacy requests can be sent to soporte@gymindex.app. Complaints may be made to the Information Commissioner’s Office.', 'The subscription is intended for professional academy management. Mandatory consumer rights remain applicable where the statutory conditions are met. International transfers require the appropriate safeguards for the actual recipient and destination.'],
  sources: [{label: 'Information Commissioner’s Office', url: 'https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/'}],
 },
};
