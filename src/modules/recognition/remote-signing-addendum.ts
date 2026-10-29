import {documentText,type DocumentLanguage} from './consent-jurisdiction.ts';

export function remoteSigningTitle(language:DocumentLanguage){return documentText(language,'Anexo de firma por correo','Email signing addendum','Anexo de assinatura por email','Zusatz zur Unterschrift per E-Mail','ელფოსტით ხელმოწერის დანართი');}

// This annex changes the signing channel only. Existing signed snapshots never
// receive it retroactively; future remote requests preserve the exact annex.
export function remoteSigningAddendum(language:DocumentLanguage){return documentText(language,
`Este anexo permite firmar este documento por correo. Para esta modalidad sustituye únicamente la exigencia de firma presencial o la exclusión de firma a distancia del documento principal. No amplía las personas autorizadas, las finalidades biométricas ni los plazos del permiso. Los justificantes ya firmados conservan sus condiciones.

Recibirás un enlace personal, válido durante siete días, para leer el documento completo y firmar tú mismo sin crear una cuenta. No lo reenvíes. Leer, desplazarse por el documento o recibir el correo no equivale a consentir. Debes marcar la declaración de consentimiento y dibujar tu firma.

Gymindex utiliza Resend para enviar el correo con tu dirección, el nombre del participante y el enlace privado. No envía fotos faciales ni firmas en ese mensaje. Resend conserva los datos del correo en Estados Unidos durante 30 días; las transferencias se amparan en las cláusulas contractuales tipo de su acuerdo de tratamiento. Información y garantías: https://resend.com/legal/dpa y https://resend.com/security. Puedes solicitar una copia al contacto de privacidad de este documento.

La firma queda pendiente hasta que el responsable comprueba la identidad y, si corresponde, la representación legal mediante presencia, videollamada o registros previamente verificados. Recibir el correo no acredita ser tutor. Se registran los últimos cuatro caracteres del documento, incluida la letra, la firma, la fecha y la comprobación. Es una firma electrónica simple, no cualificada ni con sello de tiempo certificado.

Puedes retirar el permiso desde el enlace mientras esté vigente o mediante el contacto de privacidad del documento después. La asistencia manual sigue disponible sin penalización. Este anexo no activa el reconocimiento ni cambia las condiciones de retirada, cierre del piloto o conservación del justificante.`,
`This addendum allows this document to be signed by email. For this method only, it replaces any requirement for in-person signing or exclusion of remote signing in the main document. It does not extend eligible participants, biometric purposes or consent periods. Previously signed evidence retains its conditions.

You receive a personal link, valid for seven days, to read the full document and sign yourself without creating an account. Do not forward it. Reading, scrolling or receiving an email does not constitute consent. You must select the consent declaration and draw your signature.

Gymindex uses Resend to send the email containing your address, the participant’s name and the private link. No facial photos or signatures are included in that email. Resend stores email data in the United States for 30 days; transfers rely on the standard contractual clauses in its data processing agreement. Details and safeguards: https://resend.com/legal/dpa and https://resend.com/security. You may request a copy from this document’s privacy contact.

The signature remains pending until the responsible person checks identity and, where applicable, legal authority in person, by video call or against previously verified records. Receiving an email does not prove guardianship. The last four identity-document characters, including any letter, signature, date and verification are recorded. This is a simple electronic signature, not a qualified signature or certified timestamp.

You may withdraw consent through the link while it remains valid, or through the document’s privacy contact afterwards. Manual attendance remains available without penalty. This addendum does not activate recognition or change withdrawal, pilot closure or evidence retention conditions.`,
`Este anexo permite assinar este documento por email. Nesta modalidade, substitui apenas a exigência de assinatura presencial ou a exclusão de assinatura à distância do documento principal. Não alarga os participantes autorizados, as finalidades biométricas nem os prazos do consentimento. Os comprovativos já assinados mantêm as suas condições.

Receberá uma ligação pessoal, válida durante sete dias, para ler o documento completo e assinar sem criar conta. Não a reencaminhe. Ler, percorrer o documento ou receber o email não constitui consentimento. Deve selecionar a declaração e desenhar a sua assinatura.

O Gymindex utiliza o Resend para enviar o email com o seu endereço, o nome do participante e a ligação privada. A mensagem não contém fotografias faciais nem assinaturas. O Resend conserva os dados do email nos Estados Unidos durante 30 dias; as transferências assentam nas cláusulas contratuais-tipo do acordo de tratamento. Informações e garantias: https://resend.com/legal/dpa e https://resend.com/security. Pode pedir uma cópia ao contacto de privacidade deste documento.

A assinatura aguarda a verificação da identidade e, quando aplicável, da representação legal pelo responsável, presencialmente, por videochamada ou através de registos previamente verificados. Receber o email não comprova representação legal. Registam-se os últimos quatro caracteres do documento, incluindo a letra, a assinatura, a data e a verificação. É uma assinatura eletrónica simples, não qualificada nem com selo temporal certificado.

Pode retirar o consentimento pela ligação enquanto estiver válida ou, depois, pelo contacto de privacidade do documento. O registo manual de presença continua disponível sem penalização. Este anexo não ativa o reconhecimento nem altera as condições de retirada, encerramento do piloto ou conservação do comprovativo.`,
`Dieser Zusatz ermöglicht die Unterschrift per E-Mail. Nur für dieses Verfahren ersetzt er eine Pflicht zur persönlichen Unterschrift oder einen Ausschluss der Fernunterzeichnung im Hauptdokument. Er erweitert weder den zugelassenen Personenkreis noch biometrische Zwecke oder Einwilligungsfristen. Bereits unterschriebene Nachweise behalten ihre Bedingungen.

Sie erhalten einen persönlichen Link, der sieben Tage gültig ist, um das vollständige Dokument zu lesen und selbst ohne Konto zu unterschreiben. Leiten Sie ihn nicht weiter. Lesen, Scrollen oder der Empfang einer E-Mail gelten nicht als Einwilligung. Sie müssen die Einwilligungserklärung auswählen und Ihre Unterschrift zeichnen.

Gymindex nutzt Resend für die E-Mail mit Ihrer Adresse, dem Namen der teilnehmenden Person und dem privaten Link. Die Nachricht enthält keine Gesichtsfotos oder Unterschriften. Resend speichert E-Mail-Daten 30 Tage in den USA. Übermittlungen beruhen auf den Standardvertragsklauseln des Auftragsverarbeitungsvertrags. Angaben und Garantien: https://resend.com/legal/dpa und https://resend.com/security. Eine Kopie erhalten Sie beim Datenschutzkontakt dieses Dokuments.

Die Unterschrift bleibt ausstehend, bis die verantwortliche Person Identität und gegebenenfalls Vertretungsbefugnis persönlich, per Videoanruf oder anhand zuvor geprüfter Unterlagen kontrolliert. E-Mail-Empfang belegt keine gesetzliche Vertretung. Erfasst werden die letzten vier Ausweiszeichen einschließlich Buchstaben, Unterschrift, Datum und Prüfung. Es handelt sich um eine einfache elektronische Unterschrift, keine qualifizierte Signatur und keinen zertifizierten Zeitstempel.

Sie können über den gültigen Link widerrufen, danach über den Datenschutzkontakt. Die manuelle Anwesenheitserfassung bleibt ohne Nachteile verfügbar. Dieser Zusatz aktiviert keine Gesichtserkennung und ändert keine Bedingungen für Widerruf, Pilotende oder Aufbewahrung des Nachweises.`,
`ეს დანართი დოკუმენტზე ელფოსტით ხელმოწერის საშუალებას იძლევა. მხოლოდ ამ მეთოდისთვის იგი ცვლის ძირითად დოკუმენტში პირადი დასწრებით ხელმოწერის მოთხოვნას ან დისტანციური ხელმოწერის აკრძალვას. არ ფართოვდება მონაწილეთა წრე, ბიომეტრიული მიზნები ან თანხმობის ვადები. ადრე ხელმოწერილი დოკუმენტების პირობები უცვლელია.

მიიღებთ პირად ბმულს, რომელიც შვიდი დღე მოქმედებს. წაიკითხეთ სრული დოკუმენტი და თავად მოაწერეთ ხელი ანგარიშის შექმნის გარეშე. ბმული სხვას არ გადასცეთ. კითხვა, გადახვევა ან წერილის მიღება თანხმობას არ ნიშნავს. უნდა მონიშნოთ თანხმობის განცხადება და დახატოთ ხელმოწერა.

Gymindex იყენებს Resend-ს წერილის გასაგზავნად თქვენი ელფოსტის მისამართით, მონაწილის სახელითა და პირადი ბმულით. წერილი არ შეიცავს სახის ფოტოებს ან ხელმოწერებს. Resend წერილის მონაცემებს აშშ-ში 30 დღე ინახავს. გადაცემას საფუძვლად უდევს დამუშავების შეთანხმების სტანდარტული სახელშეკრულებო დებულებები. ინფორმაცია და გარანტიები: https://resend.com/legal/dpa და https://resend.com/security. ასლი შეგიძლიათ მოითხოვოთ დოკუმენტში მითითებულ მონაცემთა დაცვის საკონტაქტო მისამართზე.

ხელმოწერა შემოწმების მოლოდინში რჩება, სანამ პასუხისმგებელი პირი ვინაობასა და საჭიროებისას წარმომადგენლობას პირადად, ვიდეოზარით ან ადრე გადამოწმებული ჩანაწერებით არ დაადასტურებს. წერილის მიღება კანონიერ წარმომადგენლობას არ ადასტურებს. ინახება საბუთის ბოლო ოთხი სიმბოლო ასოს ჩათვლით, ხელმოწერა, თარიღი და შემოწმება. ეს არის მარტივი ელექტრონული ხელმოწერა და არა კვალიფიციური ხელმოწერა ან სერტიფიცირებული დროის შტამპი.

თანხმობის გაწვევა შეგიძლიათ მოქმედი ბმულით, შემდეგ კი დოკუმენტში მითითებულ საკონტაქტო მისამართზე. დასწრების ხელით აღრიცხვა კვლავ ხელმისაწვდომია სანქციის გარეშე. დანართი არ ააქტიურებს ამოცნობას და არ ცვლის გაწვევის, საპილოტე ცდის დასრულების ან მტკიცებულების შენახვის პირობებს.`,
`Este anexo permite assinar este documento por email. Nesta modalidade, substitui apenas a exigência de assinatura presencial ou a exclusão de assinatura a distância do documento principal. Não amplia os participantes autorizados, as finalidades biométricas nem os prazos do consentimento. Os comprovantes já assinados mantêm suas condições.

Você receberá um link pessoal, válido por sete dias, para ler o documento completo e assinar sem criar conta. Não o encaminhe. Ler, rolar o documento ou receber o email não constitui consentimento. Selecione a declaração e desenhe sua assinatura.

O Gymindex utiliza o Resend para enviar o email com seu endereço, o nome do participante e o link privado. A mensagem não contém fotos faciais nem assinaturas. O Resend conserva os dados do email nos Estados Unidos por 30 dias. Consulte o acordo e as garantias de transferência em https://resend.com/legal/dpa e https://resend.com/security. As cláusulas europeias desse acordo não substituem a verificação, pelo controlador, do mecanismo exigido pela LGPD e pela ANPD. Solicite informações ao contato de privacidade deste documento.

A assinatura aguarda a verificação de identidade e, quando aplicável, de representação legal pelo responsável, presencialmente, por videochamada ou por registros previamente verificados. Receber o email não comprova representação legal. Registram-se os últimos quatro caracteres do documento, incluindo a letra, a assinatura, a data e a verificação. É uma assinatura eletrônica simples, não qualificada nem com carimbo de tempo certificado.

Você pode revogar o consentimento pelo link enquanto estiver válido ou, depois, pelo contato de privacidade do documento. O registro manual de presença continua disponível sem penalização. Este anexo não ativa o reconhecimento nem altera as condições de revogação, encerramento do piloto ou conservação do comprovante.`);
}
