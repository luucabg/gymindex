import Link from 'next/link';
import {notFound} from 'next/navigation';
import {Brand} from '@/components/brand';
import {PrintConsent} from '@/components/private/print-consent';
import {isLocale} from '@/content/public-site';
import {tr} from '@/content/private-app';
import {isAcademyCountry} from '@/lib/geography';
import {countryLegalNotes,isLegalCountry,legalCountries} from '@/content/legal/countries';
import {businessContact} from '@/lib/business.mjs';
import {estimatePlan, formatMoney} from '@/lib/pricing';
import '@/styles/legal.css';

export default async function CountryLegalPage({params, searchParams}: {
 params: Promise<{locale: string}>;
 searchParams: Promise<{country?: string|string[]}>;
}) {
 const {locale} = await params;
 const {country = 'ES'} = await searchParams;
 if (!isLocale(locale) || !isLegalCountry(country)) notFound();
 const available=isAcademyCountry(country);
 const business=businessContact();
 const email=business?.email??'soporte@gymindex.app';
 const note = countryLegalNotes[country];
 const names = new Intl.DisplayNames([locale], {type: 'region'});
 const t = (es: string, en: string, pt: string) => tr(locale, es, en, pt);
 const monthly = estimatePlan(1, false), yearly = estimatePlan(1, true);
 const countryQuery='?country='+country;
 const subject=t('Consulta sobre datos personales','Personal data enquiry','Consulta sobre dados pessoais');
 const withdrawal=t('Deseo desistir del contrato de suscripción a gymindex. Mi nombre y la referencia de mi suscripción son ','I wish to withdraw from my gymindex subscription agreement. My name and subscription reference are ','Quero exercer o direito de arrependimento da assinatura do gymindex. Meu nome e a referência da assinatura são ');
 return <main className="legal-page">
  <header><Link href={`/${locale}`} aria-label="gymindex"><Brand/></Link><nav aria-label={t('Idioma', 'Language', 'Idioma')}>
   {(['es', 'en', 'pt'] as const).map(language => <Link key={language} href={`/${language}/legal/countries?country=${country}`} lang={language} aria-current={language === locale ? 'page' : undefined}>{language.toUpperCase()}</Link>)}
  </nav></header>
  <h1>{t('Contratación por país', 'Subscriptions by country', 'Contratação por país')}</h1>
  <p>{t('Consulta la disponibilidad, las condiciones y tus derechos según el país de la academia.', 'Check availability, terms and your rights in the academy’s country.', 'Consulte a disponibilidade, as condições e seus direitos no país da academia.')}</p>
  <form className="legal-country-picker" method="get">
   <label htmlFor="legal-country">{t('País', 'Country', 'País')}</label>
   <select id="legal-country" name="country" defaultValue={country}>{legalCountries.map(code => <option value={code} key={code}>{names.of(code)}{!isAcademyCountry(code)?t(' (solo información)',' (information only)',' (somente informações)'):''}</option>)}</select>
   <button type="submit" className="button button-blue">{t('Consultar', 'View', 'Consultar')}</button>
  </form>
  <p className="legal-status"><strong>{names.of(country)}</strong>{' / '}
   {available?t('Gestión de academias. La lista manual está disponible. Los cobros a alumnos y la biometría requieren comprobaciones independientes.','Academy management. Manual attendance is available. Student payments and biometrics require separate checks.','Gestão de academias. A chamada manual está disponível. Cobranças de alunos e biometria exigem verificações separadas.'):
    t('Contratación no disponible. Las restricciones sobre software de gestión y transferencias de datos requieren una revisión previa. No subas datos de alumnos.','Subscriptions unavailable. Restrictions on management software and data transfers require prior review. Do not upload student data.','Contratação indisponível. As restrições sobre software de gestão e transferência de dados exigem avaliação prévia. Não envie dados de alunos.')}
  </p>
  {country==='GE'&&<p>{t('En Georgia, antes de enviar datos a otro país comprueba las garantías del artículo 37. Su vía contractual del apartado 2.b exige permiso previo. Si contratas como consumidor, pide la información completa en georgiano.','For Georgia, verify article 37 safeguards before an international transfer. The contractual route in paragraph 2(b) requires prior permission. If you subscribe as a consumer, request full information in Georgian.','Na Geórgia, verifique as garantias do artigo 37 antes da transferência internacional. A via contratual do item 2.b exige autorização prévia. Se contratar como consumidor, solicite todas as informações em georgiano.')}</p>}
  <nav className="legal-jumps" aria-label={t('En esta página','On this page','Nesta página')}>
   <a href="#local-rules">{t('Normas locales','Local rules','Regras locais')}</a>
   <a href="#rights">{t('Ejercer derechos','Exercise rights','Exercer direitos')}</a>
   {available&&<><a href="#renewal">{t('Precio y renovación','Pricing and renewal','Preço e renovação')}</a><a href="#withdrawal">{t('Desistimiento','Withdrawal','Arrependimento')}</a></>}
  </nav>
  <section lang={note.language} id="local-rules">
   <h2>{note.title}</h2>
   {country==='GE'&&<p>პროგრამა განკუთვნილია აკადემიების მართვისთვის. პირველი ფილიალის ფასი თვეში {formatMoney(monthly.total,locale)} ან წელიწადში {formatMoney(yearly.total,locale)} შეადგენს. ყოველი დამატებითი ფილიალის ფასი თვეში {formatMoney(estimatePlan(2,false).additional,locale)} ან წელიწადში {formatMoney(estimatePlan(2,true).additional,locale)} შეადგენს. გადახდა ხდება ევროში. ბანკმა შეიძლება დააკისროს კონვერტაციის საკომისიო. საცდელი პერიოდი 7 დღეა და ბარათი არ არის საჭირო. გამოწერა ავტომატურად განახლდება, სანამ პარამეტრებიდან არ გააუქმებთ. ხელშეკრულება და პროგრამის ინტერფეისი ხელმისაწვდომია ესპანურ, ინგლისურ და პორტუგალიურ ენებზე.</p>}
   {note.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
   <ul className="legal-provider-links">{note.sources.map(source => <li key={source.url}><a href={source.url} rel="noreferrer">{source.label}</a></li>)}</ul>
  </section>
  <section id="rights">
   <h2>{t('Cómo ejercer tus derechos','How to exercise your rights','Como exercer seus direitos')}</h2>
   <p>{t('Para corregir tu ficha, revisar una asistencia o retirar un permiso de imagen, contacta con tu academia. Para tu cuenta de gymindex, indica a soporte qué necesitas y la cuenta afectada. Evita adjuntar documentos de identidad, información médica o fotos de menores.','Contact your academy to correct a record, review attendance or withdraw photo permission. For your gymindex account, tell support what you need and which account is affected. Avoid attaching identity documents, medical information or photos of children.','Para corrigir sua ficha, revisar uma presença ou retirar a autorização de imagem, fale com a academia. Para sua conta do gymindex, informe ao suporte o que precisa e qual é a conta. Evite anexar documentos de identidade, dados médicos ou fotos de menores.')}</p>
   <p><a href={`mailto:${email}?subject=${encodeURIComponent(subject)}`}>{email}</a></p>
  </section>
  {available&&<><section id="renewal"><h2>{t('Precio y renovación', 'Price and renewal', 'Preço e renovação')}</h2>
   <p>{t(`La primera sede cuesta ${formatMoney(monthly.total, locale)} al mes o ${formatMoney(yearly.total, locale)} al año. Cada sede adicional cuesta ${formatMoney(estimatePlan(2, false).additional, locale)} al mes o ${formatMoney(estimatePlan(2, true).additional, locale)} al año.`, `The first location costs ${formatMoney(monthly.total, locale)} per month or ${formatMoney(yearly.total, locale)} per year. Each additional location costs ${formatMoney(estimatePlan(2, false).additional, locale)} per month or ${formatMoney(estimatePlan(2, true).additional, locale)} per year.`, `O primeiro local custa ${formatMoney(monthly.total, locale)} por mês ou ${formatMoney(yearly.total, locale)} por ano. Cada local adicional custa ${formatMoney(estimatePlan(2, false).additional, locale)} por mês ou ${formatMoney(estimatePlan(2, true).additional, locale)} por ano.`)}</p>
   <p>{t('Los cargos se realizan en euros (EUR). Tu banco puede aplicar conversión de moneda o comisiones. Stripe muestra el importe y la frecuencia antes de confirmar. La renovación es automática hasta que la canceles desde Configuración, en Suscripción a gymindex.', 'Charges are in euros (EUR). Your bank may apply currency conversion or fees. Stripe shows the amount and frequency before confirmation. Renewal is automatic until you cancel from Settings, under your gymindex subscription.', 'As cobranças são em euros (EUR). O seu banco pode aplicar conversão cambial ou comissões. O Stripe mostra o valor e a frequência antes da confirmação. A renovação é automática até a cancelar em Configuração, na subscrição do gymindex.')}</p>
   <p>{t('Puedes probar siete días sin tarjeta. Al contratar, conservas los días gratuitos restantes. Si necesitas ayuda para cancelar o ejercer tus derechos, escribe a soporte@gymindex.app.', 'You can try seven days without a card. Subscribing preserves your remaining free days. For help cancelling or exercising your rights, contact soporte@gymindex.app.', 'Pode experimentar sete dias sem cartão. Ao subscrever, mantém os dias gratuitos restantes. Para ajuda com o cancelamento ou o exercício de direitos, escreva para soporte@gymindex.app.')}</p>
  </section>
  <section id="withdrawal">
   <h2>{t('Desistimiento y cancelación','Withdrawal and cancellation','Arrependimento e cancelamento')}</h2>
   <p>{t('Cancelar la renovación evita el próximo periodo. Si tienes derecho a desistir, comunica tu decisión dentro del plazo aplicable. Puedes usar este modelo para la suscripción al programa. Completa el mensaje, envíalo y guarda una copia. Abrir el correo no presenta la solicitud.','Cancelling renewal stops the next period. If you have a right of withdrawal, communicate your decision within the applicable period. For a software subscription you can use this template. Complete and send the message and keep a copy. Opening your email does not submit a request.','Cancelar a renovação evita o próximo período. Se você tiver direito de arrependimento, comunique sua decisão dentro do prazo aplicável. Para a assinatura do software, use este modelo se quiser. Complete e envie a mensagem e guarde uma cópia. Abrir o e-mail não envia o pedido.')}</p>
   <a href={`mailto:${email}?subject=${encodeURIComponent(t('Desistimiento de suscripción','Subscription withdrawal','Arrependimento da assinatura'))}&body=${encodeURIComponent(withdrawal)}`}>{t('Preparar correo de desistimiento','Draft a withdrawal email','Preparar e-mail de arrependimento')}</a>
  </section>
  <section><h2>{t('Funciones de tu academia', 'Your academy’s features', 'Funções da sua academia')}</h2>
   {(country==='BR'||country==='GE')?<p>{t('En este país puedes registrar cuotas y anotar pagos manualmente. Gymindex no ofrece aquí el cobro automático a alumnos mediante Square. La suscripción al programa se gestiona por separado.','You can record fees and payments manually in this country. Gymindex does not offer automatic student payments through Square here. The software subscription is managed separately.','Neste país você pode registrar mensalidades e anotar pagamentos manualmente. O gymindex não oferece cobrança automática de alunos pelo Square aqui. A assinatura do software é gerenciada separadamente.')}</p>:
   <p>{t('La suscripción da acceso a la gestión de la academia. La conexión para cobrar a alumnos depende del país y del vendedor admitidos por Square. El reconocimiento facial requiere una revisión independiente de la sede, los permisos de las personas y las garantías aplicables.', 'The subscription provides academy management. Collecting student payments depends on the country and seller supported by Square. Facial recognition requires a separate review of the location, individual permissions and applicable safeguards.', 'A subscrição dá acesso à gestão da academia. A cobrança a alunos depende do país e do vendedor admitidos pelo Square. O reconhecimento facial exige uma análise independente do local, das autorizações individuais e das garantias aplicáveis.')}</p>}
   <p>{t('La aplicación y el contrato completo están disponibles en español, inglés y portugués. Las notas de esta página añaden información en el idioma del país. La legislación aplicable depende de los hechos y conserva los derechos obligatorios de cada parte.', 'The application and full contract are available in Spanish, English and Portuguese. This page adds notes in the country’s language. Applicable law depends on the circumstances and preserves each party’s mandatory rights.', 'A aplicação e o contrato completo estão disponíveis em espanhol, inglês e português. Esta página acrescenta notas no idioma do país. A legislação aplicável depende das circunstâncias e preserva os direitos imperativos de cada parte.')}</p>
  </section></>}
  <div className="legal-tools"><PrintConsent locale={locale}/></div>
  <nav className="legal-related" aria-label={t('Documentos legales', 'Legal documents', 'Documentos legais')}>
   {available&&<Link href={`/${locale}/legal/terms${countryQuery}`}>{t('Condiciones de contratación', 'Subscription terms', 'Condições de subscrição')}</Link>}
   <Link href={`/${locale}/legal/privacy${countryQuery}`}>{t('Privacidad', 'Privacy', 'Privacidade')}</Link>
   {available&&<Link href={`/${locale}/legal/processing${countryQuery}`}>{t('Acuerdo de tratamiento', 'Data processing agreement', 'Acordo de tratamento')}</Link>}
   <Link href={`/${locale}/legal/notice${countryQuery}`}>{t('Aviso legal','Legal notice','Aviso legal')}</Link>
   <Link href={`/${locale}/legal/cookies${countryQuery}`}>Cookies</Link>
  </nav>
 </main>;
}
