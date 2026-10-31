import type {AcademyCountry} from '../../lib/geography.ts';

// Country notes supplement the versioned contract. Local review remains a release item.
export const countryLegalNotes: Record<AcademyCountry, {
 language: string;
 title: string;
 paragraphs: string[];
 sources: {label: string; url: string}[];
}> = {
 ES: {
  language: 'es', title: 'Academias en España',
  paragraphs: ['La academia actúa como responsable de los datos de sus alumnos. El acuerdo de tratamiento regula el trabajo de gymindex por su cuenta conforme al RGPD y la LOPDGDD. Puedes solicitar información, acceso, rectificación o supresión en soporte@gymindex.app y reclamar ante la AEPD.', 'La contratación está destinada a gestionar una actividad profesional. Los derechos obligatorios que puedan corresponder a consumidores se conservan.'],
  sources: [{label: 'AEPD', url: 'https://www.aepd.es'}, {label: 'LOPDGDD', url: 'https://www.boe.es/buscar/act.php?id=BOE-A-2018-16673'}],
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
  paragraphs: ['A academia é controladora dos dados dos alunos. O gymindex atua como operador quando trata esses dados sob suas instruções, nos termos da LGPD. Solicitações de acesso, correção, eliminação e outros direitos podem ser enviadas para soporte@gymindex.app. A ANPD é a autoridade de proteção de dados.', 'A Resolução CD/ANPD nº 32/2026 reconhece a adequação da União Europeia e do Espaço Econômico Europeu. Transferências posteriores para outros destinos precisam de mecanismo próprio aplicável. A localização europeia do serviço exige verificar também os suboperadores.', 'Quando houver relação de consumo e contratação fora do estabelecimento, o art. 49 do CDC prevê sete dias para arrependimento. A finalidade profissional declarada não afasta direitos obrigatórios quando a legislação de consumo for aplicável.'],
  sources: [{label: 'LGPD', url: 'https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm'}, {label: 'ANPD, transferências internacionais', url: 'https://www.gov.br/anpd/pt-br/assuntos/assuntos-internacionais/transferencia-internacional-de-dados'}, {label: 'Código de Defesa do Consumidor', url: 'https://www.planalto.gov.br/ccivil_03/leis/l8078compilado.htm'}],
 },
 GE: {
  language: 'ka', title: 'აკადემიები საქართველოში',
  paragraphs: ['აკადემია პასუხისმგებელია თავისი მოსწავლეების მონაცემებზე. gymindex ამუშავებს მათ აკადემიის მითითებების შესაბამისად. მოქმედებს საქართველოს კანონი პერსონალურ მონაცემთა დაცვის შესახებ. მონაცემებთან დაკავშირებული მოთხოვნების გაგზავნა შესაძლებელია მისამართზე soporte@gymindex.app. საჩივრით შეგიძლიათ მიმართოთ სახელმწიფო აუდიტის სამსახურს.', 'მონაცემთა საერთაშორისო გადაცემის საფუძველი უნდა შეესაბამებოდეს კანონის 37-ე მუხლს. ბიომეტრიული დამუშავება საჭიროებს ცალკე შეფასებას და შესაბამის სამართლებრივ საფუძველს. აკადემიის გამოწერა ავტომატურად არ იძლევა ბიომეტრიული დამუშავების უფლებას.'],
  sources: [{label: 'საქართველოს კანონი პერსონალურ მონაცემთა დაცვის შესახებ', url: 'https://matsne.gov.ge/document/view/5827307'}, {label: 'State Audit Office, data protection', url: 'https://pdp.sao.ge/en'}],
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
