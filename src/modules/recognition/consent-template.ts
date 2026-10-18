import {jurisdictionText,type ConsentJurisdiction,type DocumentLanguage} from './consent-jurisdiction.ts';
import {localConsentSections} from './consent-local-terms.ts';
export type ConsentDetails={location:string;provider:string;countries:string;templateRetention:string;recipients:string;transfers:string;attendanceRetention:string;backups:string;privacyOfficer:string};
// Facts must describe the controller's actual treatment. Generation does not certify legal compliance.
export function consentTemplate(locale:DocumentLanguage,d:ConsentDetails,jurisdiction:ConsentJurisdiction){
 const localTerms=jurisdictionText(locale,jurisdiction);
 for(const value of Object.values(d))if(!value.trim())throw new Error('incomplete_consent_details');
 const {location,provider,countries,templateRetention,recipients,transfers,attendanceRetention,backups,privacyOfficer}=Object.fromEntries(Object.entries(d).map(([key,value])=>[key,value.trim().replace(/\.+$/,'')])) as ConsentDetails;
 const common={
 ka:`1. მიზანი და ნებაყოფლობითი არჩევანი
ფილიალში ${location} შეგიძლიათ ნება დართოთ თქვენი სახის ნიმუშების შედარებას გაკვეთილის ჯგუფურ ფოტოზე გამოსახულ პირებთან, დასწრების შეთავაზების მიზნით. მწვრთნელი დამთხვევებს შენახვამდე ამოწმებს. დაშვებაზე, გადახდაზე, სანქციებზე ან ხარისხის მინიჭებაზე მხოლოდ ავტომატური გადაწყვეტილებები არ მიიღება. ეს არ მოიცავს რეკლამას, ფოტოების გამოქვეყნებას, მოდელების სწავლებას ან სხვა მიზნით იდენტიფიცირებას.

2. მონაცემები და სამართლებრივი საფუძველი
გამოიყენება მოსწავლის სახელი, ამ მიზნით მოწოდებული ფოტოები, მისი ამომცნობი სახის ნიმუშები და კონკრეტული გაკვეთილისა და თარიღისთვის შეთავაზებული დამთხვევა. სახის ნიმუშები განსაკუთრებული კატეგორიის ბიომეტრიული მონაცემებია. ამ ნებაყოფლობითი დამუშავებისთვის მოთხოვნილია თანხმობა GDPR-ის მე-6 მუხლის პირველი პუნქტის „ა“ და აშკარა თანხმობა მე-9 მუხლის მე-2 პუნქტის „ა“ ქვეპუნქტების საფუძველზე. ის არ არის ჩარიცხვის ან ვარჯიშის კანონიერი ან სახელშეკრულებო პირობა. ჩვეულებრივ ჩარიცხვას, გადახდებსა და დასწრებას ცალკე კონფიდენციალურობის ინფორმაცია აქვს.

3. პასუხისმგებელი, მიმღებები და ქვეყნები
დამუშავებისთვის პასუხისმგებელი პირი და მისი საკონტაქტო მონაცემები დოკუმენტის დასაწყისშია. მონაცემთა დაცვის ოფიცრის კონტაქტი, თუ დანიშნულია: ${privacyOfficer}. gymindex პლატფორმას აკადემიის დავალებითა და მითითებებით უზრუნველყოფს. სახის ამოცნობის მომწოდებელი: ${provider}. სხვა მიმღებები ან მიმღებთა კატეგორიები და მათი ფუნქციები: ${recipients}. დამუშავების, შენახვისა და წვდომის ქვეყნები ან რეგიონები: ${countries}. საერთაშორისო გადაცემა, გარანტიები და მათი ასლის მიღების გზა: ${transfers}.

4. შენახვა და წაშლა
გაკვეთილის ფოტოებზე წვდომა დადასტურებული ატვირთვიდან არაუგვიანეს 72 საათში სრულდება. შემდეგ ავტომატური გასუფთავება საცავიდან წაშლას ითხოვს; ტექნიკურმა ხარვეზმა ფიზიკური წაშლა შეიძლება შეაფერხოს. ეს მომსახურების წესია და არა ზოგადი კანონიერი ვადა. საცნობარო ფოტოებისა და ბიომეტრიული ნიმუშების შენახვის ვადა და წაშლის კრიტერიუმები: ${templateRetention}. თანხმობის გაწვევისას მათი გამოყენება წყდება და წაშლა იწყება. დადასტურებული დასწრება: ${attendanceRetention}. სარეზერვო ასლების წაშლის ვადები და აღდგენისას დაცვის ზომები: ${backups}. gymindex ვერ შლის გარე მოწყობილობაზე შენახულ ასლებს. მათი მფლობელი პასუხისმგებელია დაცვასა და წაშლაზე.

5. ალტერნატივა და გადაღების საზღვრები
ხელით აღრიცხვა უზრუნველყოფს გაკვეთილებზე იმავე წვდომას დამატებითი ხარჯის, სანქციის ან უარესი მოპყრობის გარეშე. უარი ან თანხმობის გაწვევა არ მოქმედებს ჩარიცხვაზე, გადასახადებზე ან ხარისხის მინიჭებაზე. აკადემიამ ფოტო ისე უნდა გადაიღოს, რომ მასში მხოლოდ მოქმედი ნებართვის მქონე პირები მოხვდნენ. დაუშვებელია უნებართვო სახეების ჯერ დამუშავება და შემდეგ გამორიცხვა. შეცდომის გასწორება შეგიძლიათ მწვრთნელს სთხოვოთ. ხელით აღრიცხვისთვის ამ თანხმობის ხელმოწერა საჭირო არ არის.

6. თანხმობის გაწვევა და უფლებები
თანხმობის გაწვევა ნებისმიერ დროს შეგიძლიათ პერსონალთან ან მითითებულ კონტაქტზე, მიზეზისა და საფასურის გარეშე. გაწვევა არ ცვლის წინა კანონიერი დამუშავების კანონიერებას. შეგიძლიათ მოითხოვოთ წვდომა, შესწორება, წაშლა, შეზღუდვა და, შესაბამის შემთხვევაში, მონაცემთა გადატანა ან წინააღმდეგობის გამოხატვა. ჩვეულებრივ პასუხის ვადა ერთი თვეა; დასაშვები გაგრძელება უნდა დასაბუთდეს და გეცნობოთ. შეგიძლიათ მიმართოთ უფლებამოსილ საზედამხედველო ორგანოს, მათ შორის საცხოვრებელი, სამუშაო ან სავარაუდო დარღვევის ადგილის მიხედვით.

7. ხელმოწერა, არასრულწლოვნები და მტკიცებულება
ხელს აწერს თანხმობის გაცემის უნარის მქონე მოსწავლე ან მოქმედი წესების შესაბამისად მონაწილეობს მისი კანონიერი წარმომადგენელი. პერსონალი ადგილზე ამოწმებს ვინაობას და წარმომადგენლობას და იძლევა გასაგებ განმარტებას. მტკიცებულება შეიცავს მიღებულ ვერსიას, მითითებულ საიდენტიფიკაციო მონაცემებს, ხელმომწერსა და მის კავშირს მოსწავლესთან, ხელმოწერის გამოსახულებას, შემოწმებული საბუთის ბოლო ოთხ სიმბოლოს, დამსწრე პასუხისმგებელ პირსა და სერვერის თარიღს. ხელმოწერის წნევა, სიჩქარე და მოძრაობის ტრაექტორია არ ინახება. ნებართვის დასადასტურებლად და შესაძლო სამართლებრივი მოთხოვნებისთვის მტკიცებულება ინახება ქვემოთ მითითებული თვეების განმავლობაში, თანხმობის გაწვევის შემდეგაც. პასუხისმგებელმა პირმა ეს ვადა უნდა დაასაბუთოს; ის არ იძლევა გაწვევის შემდეგ სახის ამოცნობის გაგრძელების უფლებას. ხელმოწერილი ასლის ჩამოტვირთვა შესაძლებელია და პერსონალმა ის ხელმომწერს უნდა მიაწოდოს. ხელმოწერა არ ნიშნავს უფლებებზე უარს და არ ათავისუფლებს აკადემიას ან gymindex-ს პასუხისმგებლობისგან.`,
 'pt-BR':`1. Finalidade e escolha livre
Na unidade ${location}, você pode autorizar a comparação das suas referências faciais com as pessoas em uma foto da aula para sugerir sua presença. O professor confere as correspondências antes de salvar. Não são tomadas decisões exclusivamente automatizadas sobre acesso, cobranças, sanções ou graduações. Não estão autorizados publicidade, publicação de imagens, treinamento de modelos ou identificação para outras finalidades.

2. Dados e fundamento
São usados o nome do aluno, as fotos fornecidas para esta finalidade, as referências faciais que o identificam e uma sugestão de presença para uma aula e data. As referências faciais são dados biométricos de categoria especial. Para este tratamento opcional são solicitados o consentimento do artigo 6.1.a e o consentimento explícito do artigo 9.2.a do RGPD. Ele não é um requisito legal ou contratual para se matricular ou treinar. Matrícula, pagamentos e controle comum de presença têm informações de privacidade separadas.

3. Responsável, destinatários e países
O responsável pelo tratamento e seus contatos estão no início do documento. Contato do encarregado de proteção de dados, se designado: ${privacyOfficer}. O gymindex fornece a plataforma por conta da academia e conforme suas instruções. Fornecedor do reconhecimento facial: ${provider}. Outros destinatários ou categorias com acesso e suas funções: ${recipients}. Países ou regiões de tratamento, armazenamento e acesso: ${countries}. Transferências internacionais, garantias e como obter uma cópia delas: ${transfers}.

4. Conservação e exclusão
O acesso às fotos da aula termina em até 72 horas após o envio confirmado. A limpeza automática solicita então a exclusão do armazenamento; falhas do serviço podem atrasar a exclusão física. Esse prazo é uma decisão do serviço, não um prazo legal geral. Imagens de referência e modelos faciais, prazo e critérios de exclusão: ${templateRetention}. Ao revogar o consentimento, o uso é interrompido e a exclusão é iniciada. Presenças confirmadas: ${attendanceRetention}. Backups, prazos de exclusão e medidas de restauração: ${backups}. O gymindex não pode apagar cópias salvas em dispositivos externos. Quem as mantiver deve cuidar da proteção e exclusão.

5. Alternativa e limites da captura
O registro manual garante o mesmo acesso às aulas, sem custo adicional, penalidade ou tratamento desfavorável. Recusar ou revogar o consentimento não afeta matrícula, mensalidades ou graduação. A academia deve organizar a foto para incluir apenas pessoas com autorização vigente. Não deve analisar primeiro rostos sem autorização para descartá-los depois. Você pode pedir ao professor que corrija uma correspondência incorreta. Não é necessário assinar este consentimento para usar o registro manual.

6. Revogação e direitos
Você pode revogar o consentimento a qualquer momento com a equipe ou pelo contato de privacidade indicado, sem justificar ou pagar. A revogação não afeta o tratamento anterior que tenha sido lícito. Você pode solicitar acesso, correção, exclusão, limitação e, quando aplicável, portabilidade ou oposição. A academia normalmente deve responder em um mês e explicar qualquer prorrogação permitida. Você pode reclamar à autoridade competente, especialmente a do local onde reside, trabalha ou ocorreu a infração.

7. Assinatura, menores e comprovante
Assina o aluno com capacidade para autorizar, ou participa seu representante legal conforme as regras aplicáveis à unidade. A equipe verifica pessoalmente identidade e representação e oferece uma explicação compreensível ao aluno. O comprovante guarda a versão aceita, os dados de identificação informados, o signatário e sua relação com o aluno, a imagem da assinatura, os últimos quatro caracteres do documento verificado, a testemunha e a data do servidor. Não guarda pressão, velocidade ou trajetória da assinatura. É conservado para comprovar a autorização e atender a possíveis responsabilidades pelos meses indicados abaixo, inclusive após a revogação. O responsável deve justificar esse prazo; ele não permite continuar o reconhecimento após a revogação. A cópia assinada pode ser baixada e a equipe deve entregá-la ao signatário. A assinatura não implica renúncia a direitos nem isenta a academia ou o gymindex de responsabilidade.`,
 de:`1. Zweck und freiwillige Entscheidung
Am Standort ${location} können Sie erlauben, dass Ihre Gesichtsreferenzen mit Personen auf einem Gruppenfoto der Unterrichtsstunde verglichen werden, um Ihre Anwesenheit vorzuschlagen. Die Lehrkraft prüft die Treffer vor dem Speichern. Über Zugang, Zahlungen, Sanktionen oder Graduierungen wird nicht ausschließlich automatisiert entschieden. Werbung, Veröffentlichung von Bildern, Modelltraining und Identifizierung für andere Zwecke sind nicht umfasst.

2. Daten und Rechtsgrundlage
Verarbeitet werden der Name des Mitglieds, für diesen Zweck bereitgestellte Fotos, identifizierende Gesichtsreferenzen und ein vorgeschlagener Treffer für eine bestimmte Unterrichtsstunde und ein Datum. Gesichtsreferenzen sind biometrische Daten einer besonderen Kategorie. Für diese freiwillige Verarbeitung wird eine Einwilligung nach Artikel 6 Absatz 1 Buchstabe a und eine ausdrückliche Einwilligung nach Artikel 9 Absatz 2 Buchstabe a DSGVO eingeholt. Sie ist weder gesetzliche noch vertragliche Voraussetzung für Anmeldung oder Training. Für die gewöhnliche Verwaltung von Anmeldung, Zahlungen und Anwesenheit gelten gesonderte Datenschutzhinweise.

3. Verantwortlicher, Empfänger und Länder
Der Verantwortliche und seine Kontaktdaten stehen am Anfang des Dokuments. Kontakt der Datenschutzbeauftragten, sofern benannt: ${privacyOfficer}. gymindex stellt die Plattform im Auftrag der Akademie nach deren Weisungen bereit. Anbieter der Gesichtserkennung: ${provider}. Weitere Empfänger oder Empfängerkategorien und ihre Aufgaben: ${recipients}. Länder oder Regionen der Verarbeitung, Speicherung und Zugriffe: ${countries}. Internationale Datenübermittlungen, Garantien und Bezug einer Kopie dieser Garantien: ${transfers}.

4. Aufbewahrung und Löschung
Der Zugriff auf Unterrichtsfotos endet spätestens 72 Stunden nach dem bestätigten Hochladen. Die automatische Bereinigung fordert anschließend die Löschung aus dem Speicher an; technische Störungen können die tatsächliche Löschung verzögern. Dies ist eine Festlegung des Dienstes und keine allgemeine gesetzliche Frist. Aufbewahrung und Löschkriterien für Referenzbilder und biometrische Vorlagen: ${templateRetention}. Nach einem Widerruf wird ihre Verwendung beendet und die Löschung veranlasst. Bestätigte Anwesenheitsdaten: ${attendanceRetention}. Löschfristen für Sicherungskopien und Schutzmaßnahmen bei Wiederherstellung: ${backups}. gymindex kann keine auf externen Geräten gespeicherten Kopien löschen. Wer solche Kopien aufbewahrt, muss ihren Schutz und ihre Löschung gewährleisten.

5. Alternative und Grenzen der Aufnahme
Die manuelle Anwesenheitserfassung bietet denselben Zugang zum Unterricht ohne Zusatzkosten, Sanktionen oder Benachteiligung. Ablehnung oder Widerruf beeinflussen weder Anmeldung noch Beiträge oder Graduierungen. Die Akademie muss Fotos so organisieren, dass nur Personen mit aktueller Einwilligung enthalten sind. Gesichter ohne Einwilligung dürfen nicht zunächst analysiert und erst anschließend verworfen werden. Fehlerhafte Zuordnungen können von der Lehrkraft korrigiert werden. Für die manuelle Erfassung ist keine Unterzeichnung dieser Einwilligung erforderlich.

6. Widerruf und Rechte
Sie können jederzeit gegenüber dem Personal oder über den angegebenen Datenschutzkontakt widerrufen, ohne Begründung und ohne Kosten. Die Rechtmäßigkeit einer vorherigen rechtmäßigen Verarbeitung bleibt unberührt. Sie können Auskunft, Berichtigung, Löschung, Einschränkung und, soweit anwendbar, Datenübertragbarkeit oder Widerspruch verlangen. Die Akademie muss grundsätzlich innerhalb eines Monats antworten und eine zulässige Verlängerung begründen und mitteilen. Sie können sich bei der zuständigen Datenschutzaufsichtsbehörde beschweren, insbesondere an Ihrem gewöhnlichen Aufenthaltsort, Arbeitsplatz oder am Ort des mutmaßlichen Verstoßes.

7. Unterschrift, Minderjährige und Nachweis
Es unterschreibt das einwilligungsfähige Mitglied oder die gesetzliche Vertretung wird nach den anwendbaren Regeln einbezogen. Das Personal prüft Identität und Vertretungsbefugnis persönlich und erklärt den Inhalt verständlich. Der Nachweis enthält die akzeptierte Fassung, die angegebenen Identitätsdaten, die unterzeichnende Person und ihr Verhältnis zum Mitglied, das Unterschriftsbild, die letzten vier Zeichen des geprüften Ausweises, die bezeugende Person und das Serverdatum. Druck, Geschwindigkeit und Bewegungsverlauf der Unterschrift werden nicht gespeichert. Zur Dokumentation der Einwilligung und möglicher rechtlicher Ansprüche wird der Nachweis für die unten angegebene Anzahl von Monaten aufbewahrt, auch nach einem Widerruf. Der Verantwortliche muss diese Frist begründen; sie erlaubt keine weitere Gesichtserkennung nach Widerruf. Eine unterschriebene Kopie kann heruntergeladen werden und ist vom Personal bereitzustellen. Die Unterschrift stellt keinen Verzicht auf Rechte dar und befreit weder die Akademie noch gymindex von ihrer Verantwortung.`,
 es:`1. Finalidad y elección voluntaria
En ${location}, puedes autorizar que se comparen tus referencias faciales con las personas de una foto de clase para proponer tu asistencia. El profesor revisa las coincidencias antes de guardarlas. No se toman decisiones exclusivamente automatizadas sobre acceso, cobros, sanciones o graduaciones. No se autoriza publicidad, publicación de imágenes, entrenamiento de modelos ni identificación para otros fines.

2. Datos y fundamento
Se utilizan el nombre del alumno, las fotografías aportadas para esta finalidad, las referencias faciales que permiten identificarle y el resultado propuesto para una clase y fecha. Las referencias faciales son datos biométricos de categoría especial. Para este tratamiento opcional se solicita el consentimiento del artículo 6.1.a y el consentimiento explícito del artículo 9.2.a del RGPD. No es un requisito legal o contractual para matricularse o entrenar. La gestión ordinaria de matrícula, pagos y asistencia tiene su propia información de privacidad.

3. Responsable, destinatarios y países
El responsable y su contacto figuran al inicio del documento. Contacto del delegado de protección de datos, si se ha designado: ${privacyOfficer}. gymindex presta la plataforma por cuenta de la academia, siguiendo sus instrucciones. Proveedor facial: ${provider}. Otros destinatarios o categorías con acceso y su función: ${recipients}. Países o regiones de tratamiento, almacenamiento y acceso: ${countries}. Transferencias internacionales, garantías y forma de obtener copia de ellas: ${transfers}.

4. Conservación y borrado
El acceso a las fotos de clase caduca como máximo a las 72 horas desde su subida confirmada. El proceso automático solicita después su eliminación del almacenamiento; puede haber demoras por fallos del servicio. Este plazo es una decisión del servicio, no un plazo legal general. Plazo y criterio de borrado de imágenes de referencia y plantillas faciales: ${templateRetention}. Al retirar el permiso se detiene su uso y se tramita su eliminación. Asistencias confirmadas: ${attendanceRetention}. Copias de seguridad, plazos de eliminación y medidas al restaurar: ${backups}. Una copia guardada en un dispositivo externo no se elimina desde gymindex. Quien la conserve debe gestionar su protección y borrado.

5. Alternativa y límites de la captura
Puedes registrar la asistencia manualmente, con el mismo acceso a las clases y sin coste adicional, penalización ni peor trato. Negarte o retirar el permiso no afecta a matrícula, cuotas ni graduaciones. La academia debe organizar la foto para que solo incluya personas con autorización vigente. No debe analizar primero caras sin autorización para descartarlas después. Puedes pedir al profesor que corrija una coincidencia errónea. No es necesario firmar este permiso para usar la alternativa manual.

6. Retirada y derechos
Puedes retirar el consentimiento en cualquier momento ante el personal de la academia o escribiendo al contacto de privacidad indicado, sin justificarlo ni pagar por ello. La retirada no afecta al tratamiento anterior que fuera lícito. Puedes solicitar acceso, rectificación, supresión, limitación y, cuando proceda, portabilidad u oposición. La academia debe responder normalmente en un mes; si necesita una prórroga permitida, debe comunicarla y motivarla. Puedes reclamar ante la autoridad de protección de datos competente, en particular la de tu residencia habitual, trabajo o lugar de la infracción.

7. Firma, menores y justificante
Firma el alumno con capacidad para autorizar o interviene su representante legal según las reglas aplicables a la sede. La academia comprueba presencialmente identidad y representación y ofrece una explicación comprensible para el alumno. El justificante guarda la versión aceptada, los datos identificativos indicados, el firmante y su relación con el alumno, la imagen de la firma, los últimos cuatro caracteres del documento comprobado, el testigo y la fecha del servidor. No guarda presión, velocidad ni trayectoria de la firma. Se conserva para acreditar la autorización y atender posibles responsabilidades durante los meses indicados al final, incluso si se retira el permiso. Ese plazo debe estar justificado por el responsable; no permite seguir reconociendo caras tras la retirada. La copia firmada se puede descargar y el personal debe facilitarla al firmante. La firma no implica renunciar a derechos ni exime de responsabilidad a la academia o a gymindex.`,
 en:`1. Purpose and voluntary choice
At ${location}, you may authorise comparison of your facial references with people in a class photograph to suggest your attendance. The instructor reviews matches before saving them. There are no solely automated decisions about access, charges, penalties or promotion. This does not authorise advertising, image publication, model training or identification for other purposes.

2. Data and legal basis
The student's name, photographs supplied for this purpose, identifying facial references and a proposed match to a class and date are used. Facial references are special-category biometric data. This optional processing seeks consent under Article 6(1)(a) and explicit consent under Article 9(2)(a) GDPR. It is not a legal or contractual requirement to enrol or train. Ordinary enrolment, payment and attendance management have their own privacy information.

3. Controller, recipients and countries
The controller and contact details appear at the start. Data protection officer contact, if appointed: ${privacyOfficer}. gymindex provides the platform on the academy's instructions. Facial provider: ${provider}. Other recipients or categories with access and their roles: ${recipients}. Processing, storage and access countries or regions: ${countries}. International transfers, safeguards and how to obtain a copy: ${transfers}.

4. Retention and erasure
Access to class photographs expires no later than 72 hours after confirmed upload. Automated cleanup then requests deletion from storage; service failures can delay physical deletion. This is a service decision, not a general legal retention period. Reference images and facial templates, retention and erasure criteria: ${templateRetention}. Withdrawal stops their use and initiates deletion. Confirmed attendance records: ${attendanceRetention}. Backup deletion periods and restoration safeguards: ${backups}. gymindex cannot delete copies saved on external devices. Whoever retains them must manage their protection and deletion.

5. Alternative and capture limits
Manual attendance offers the same class access without additional cost, penalty or less favourable treatment. Refusal or withdrawal does not affect enrolment, fees or promotion. The academy must arrange photographs so that only people with current authorisation appear. It must not analyse unauthorised faces first and discard them afterwards. You can ask the instructor to correct a mistaken match. No signature of this consent is needed for manual attendance.

6. Withdrawal and rights
You may withdraw at any time through academy staff or the listed privacy contact, without giving a reason or paying a fee. Withdrawal does not affect earlier processing that was lawful. You may request access, rectification, erasure, restriction and, where applicable, portability or objection. The academy normally must respond within one month and explain any permitted extension. You may complain to the competent supervisory authority, particularly where you habitually reside, work or where an infringement occurred.

7. Signature, children and evidence
The student with capacity to authorise signs, or their legal representative is involved under the location's applicable rules. Staff check identity and authority in person and offer an explanation the student can understand. Evidence contains the accepted version, stated identifying details, signatory and relationship to the student, signature image, last four characters of the checked document, witness and server date. Signature pressure, speed and movement are not stored. Evidence is retained to demonstrate authorisation and address possible liabilities for the months stated below, including after withdrawal. The controller must justify this period; it does not permit continued recognition after withdrawal. The signed copy can be downloaded and staff must provide it to the signatory. Signing waives no rights and does not exempt the academy or gymindex from liability.`,
 pt:`1. Finalidade e escolha livre
Em ${location}, pode autorizar a comparação das suas referências faciais com as pessoas numa fotografia da aula para propor a sua presença. O professor revê as correspondências antes de guardar. Não há decisões exclusivamente automatizadas sobre acesso, cobranças, sanções ou graduações. Não se autorizam publicidade, publicação de imagens, treino de modelos nem identificação para outros fins.

2. Dados e fundamento
Utilizam-se o nome do aluno, fotografias fornecidas para esta finalidade, referências faciais de identificação e uma correspondência proposta para uma aula e data. As referências faciais são dados biométricos de categoria especial. Para este tratamento facultativo solicita-se o consentimento do artigo 6.º, n.º 1, alínea a), e o consentimento explícito do artigo 9.º, n.º 2, alínea a), do RGPD. Não é um requisito legal nem contratual para se inscrever ou treinar. A gestão normal de inscrições, pagamentos e presenças tem informação de privacidade própria.

3. Responsável, destinatários e países
O responsável e os contactos constam do início. Contacto do encarregado de proteção de dados, se designado: ${privacyOfficer}. O gymindex presta a plataforma seguindo as instruções da academia. Fornecedor facial: ${provider}. Outros destinatários ou categorias com acesso e respetivas funções: ${recipients}. Países ou regiões de tratamento, armazenamento e acesso: ${countries}. Transferências internacionais, garantias e como obter cópia: ${transfers}.

4. Conservação e apagamento
O acesso às fotografias de aula termina até 72 horas após o carregamento confirmado. A limpeza automática solicita depois a eliminação do armazenamento; falhas do serviço podem atrasá-la. É uma decisão do serviço, não um prazo legal geral. Imagens de referência e modelos faciais, prazo e critérios de eliminação: ${templateRetention}. A retirada interrompe a utilização e inicia a eliminação. Presenças confirmadas: ${attendanceRetention}. Cópias de segurança, prazos de eliminação e medidas de restauro: ${backups}. O gymindex não pode apagar cópias guardadas em dispositivos externos. Quem as conservar deve gerir a proteção e eliminação.

5. Alternativa e limites da captura
O registo manual permite o mesmo acesso às aulas, sem custo adicional, penalização nem tratamento desfavorável. Recusar ou retirar o consentimento não afeta inscrição, quotas nem graduação. A academia deve organizar a fotografia para incluir apenas pessoas com autorização vigente. Não deve analisar primeiro rostos sem autorização e descartá-los depois. Pode pedir a correção de uma correspondência errada. Não é necessário assinar este consentimento para usar o registo manual.

6. Retirada e direitos
Pode retirar o consentimento a qualquer momento junto do pessoal ou pelo contacto de privacidade indicado, sem justificar nem pagar. A retirada não afeta o tratamento anterior que tenha sido lícito. Pode pedir acesso, retificação, apagamento, limitação e, quando aplicável, portabilidade ou oposição. A academia deve normalmente responder num mês e explicar uma eventual prorrogação permitida. Pode reclamar à autoridade de controlo competente, em especial a da residência habitual, local de trabalho ou infração.

7. Assinatura, menores e comprovativo
Assina o aluno com capacidade para autorizar, ou intervém o representante legal segundo as regras aplicáveis à unidade. O pessoal verifica presencialmente a identidade e representação e oferece uma explicação compreensível ao aluno. O comprovativo inclui versão aceite, dados de identificação indicados, signatário e relação com o aluno, imagem da assinatura, últimos quatro caracteres do documento verificado, testemunha e data do servidor. Não guarda pressão, velocidade nem trajetória. Conserva-se para demonstrar a autorização e atender a possíveis responsabilidades durante os meses indicados abaixo, incluindo após a retirada. O responsável deve justificar esse prazo; não permite continuar o reconhecimento após a retirada. A cópia assinada pode ser descarregada e deve ser facultada pelo pessoal ao signatário. A assinatura não implica renúncia a direitos nem isenta a academia ou o gymindex de responsabilidade.`,
 }[locale];
 const local=localConsentSections(locale,jurisdiction.country);
 const sections=common.split('\n\n');
 if(local){
  sections[1]=sections[1].split('\n')[0]+'\n'+local.basis;
  sections[5]=sections[5].split('\n')[0]+'\n'+local.rights;
  sections[6]+=' '+local.minors;
 }
 return sections.join('\n\n')+'\n\n'+localTerms;
}
