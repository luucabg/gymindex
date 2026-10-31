import Link from 'next/link';
import {notFound} from 'next/navigation';
import {Brand} from '@/components/brand';
import {PrintConsent} from '@/components/private/print-consent';
import {isLocale} from '@/content/public-site';
import {tr} from '@/content/private-app';
import {academyCountries, isAcademyCountry} from '@/lib/geography';
import {countryLegalNotes} from '@/content/legal/countries';
import {estimatePlan, formatMoney} from '@/lib/pricing';
import '@/styles/legal.css';

export default async function CountryLegalPage({params, searchParams}: {
 params: Promise<{locale: string}>;
 searchParams: Promise<{country?: string}>;
}) {
 const {locale} = await params;
 const {country = 'ES'} = await searchParams;
 if (!isLocale(locale) || !isAcademyCountry(country)) notFound();
 const note = countryLegalNotes[country];
 const names = new Intl.DisplayNames([locale], {type: 'region'});
 const t = (es: string, en: string, pt: string) => tr(locale, es, en, pt);
 const monthly = estimatePlan(1, false), yearly = estimatePlan(1, true);
 return <main className="legal-page">
  <header><Link href={`/${locale}`} aria-label="gymindex"><Brand/></Link><nav aria-label={t('Idioma', 'Language', 'Idioma')}>
   {(['es', 'en', 'pt'] as const).map(language => <Link key={language} href={`/${language}/legal/countries?country=${country}`} lang={language} aria-current={language === locale ? 'page' : undefined}>{language.toUpperCase()}</Link>)}
  </nav></header>
  <h1>{t('Contratación por país', 'Subscriptions by country', 'Contratação por país')}</h1>
  <p>{t('Elige el país de la academia que contrata gymindex.', 'Choose the country of the academy subscribing to gymindex.', 'Escolha o país da academia que contrata o gymindex.')}</p>
  <form className="legal-country-picker" method="get">
   <label htmlFor="legal-country">{t('País', 'Country', 'País')}</label>
   <select id="legal-country" name="country" defaultValue={country}>{academyCountries.map(code => <option value={code} key={code}>{names.of(code)}</option>)}</select>
   <button type="submit" className="button button-blue">{t('Consultar', 'View', 'Consultar')}</button>
  </form>
  <section><h2>{t('Precio y renovación', 'Price and renewal', 'Preço e renovação')}</h2>
   <p>{t(`La primera sede cuesta ${formatMoney(monthly.total, locale)} al mes o ${formatMoney(yearly.total, locale)} al año. Cada sede adicional cuesta ${formatMoney(estimatePlan(2, false).additional, locale)} al mes o ${formatMoney(estimatePlan(2, true).additional, locale)} al año.`, `The first location costs ${formatMoney(monthly.total, locale)} per month or ${formatMoney(yearly.total, locale)} per year. Each additional location costs ${formatMoney(estimatePlan(2, false).additional, locale)} per month or ${formatMoney(estimatePlan(2, true).additional, locale)} per year.`, `O primeiro local custa ${formatMoney(monthly.total, locale)} por mês ou ${formatMoney(yearly.total, locale)} por ano. Cada local adicional custa ${formatMoney(estimatePlan(2, false).additional, locale)} por mês ou ${formatMoney(estimatePlan(2, true).additional, locale)} por ano.`)}</p>
   <p>{t('Los cargos se realizan en euros (EUR). Tu banco puede aplicar conversión de moneda o comisiones. Stripe muestra el importe y la frecuencia antes de confirmar. La renovación es automática hasta que la canceles desde Configuración, en Suscripción a gymindex.', 'Charges are in euros (EUR). Your bank may apply currency conversion or fees. Stripe shows the amount and frequency before confirmation. Renewal is automatic until you cancel from Settings, under your gymindex subscription.', 'As cobranças são em euros (EUR). O seu banco pode aplicar conversão cambial ou comissões. O Stripe mostra o valor e a frequência antes da confirmação. A renovação é automática até a cancelar em Configuração, na subscrição do gymindex.')}</p>
   <p>{t('Puedes probar siete días sin tarjeta. Al contratar, conservas los días gratuitos restantes. Si necesitas ayuda para cancelar o ejercer tus derechos, escribe a soporte@gymindex.app.', 'You can try seven days without a card. Subscribing preserves your remaining free days. For help cancelling or exercising your rights, contact soporte@gymindex.app.', 'Pode experimentar sete dias sem cartão. Ao subscrever, mantém os dias gratuitos restantes. Para ajuda com o cancelamento ou o exercício de direitos, escreva para soporte@gymindex.app.')}</p>
  </section>
  <section lang={note.language}><h2>{note.title}</h2>{note.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
   <ul className="legal-provider-links">{note.sources.map(source => <li key={source.url}><a href={source.url} rel="noreferrer">{source.label}</a></li>)}</ul>
  </section>
  <section><h2>{t('Funciones de tu academia', 'Your academy’s features', 'Funções da sua academia')}</h2>
   <p>{t('La suscripción da acceso a la gestión de la academia. La conexión para cobrar a alumnos depende del país y del vendedor admitidos por Square. El reconocimiento facial requiere una revisión independiente de la sede, los permisos de las personas y las garantías aplicables.', 'The subscription provides academy management. Collecting student payments depends on the country and seller supported by Square. Facial recognition requires a separate review of the location, individual permissions and applicable safeguards.', 'A subscrição dá acesso à gestão da academia. A cobrança a alunos depende do país e do vendedor admitidos pelo Square. O reconhecimento facial exige uma análise independente do local, das autorizações individuais e das garantias aplicáveis.')}</p>
   <p>{t('La aplicación y el contrato completo están disponibles en español, inglés y portugués. Las notas de esta página añaden información en el idioma del país. La legislación aplicable depende de los hechos y conserva los derechos obligatorios de cada parte.', 'The application and full contract are available in Spanish, English and Portuguese. This page adds notes in the country’s language. Applicable law depends on the circumstances and preserves each party’s mandatory rights.', 'A aplicação e o contrato completo estão disponíveis em espanhol, inglês e português. Esta página acrescenta notas no idioma do país. A legislação aplicável depende das circunstâncias e preserva os direitos imperativos de cada parte.')}</p>
  </section>
  <div className="legal-tools"><PrintConsent locale={locale}/></div>
  <nav className="legal-related" aria-label={t('Documentos legales', 'Legal documents', 'Documentos legais')}>
   <Link href={`/${locale}/legal/terms`}>{t('Condiciones de contratación', 'Subscription terms', 'Condições de subscrição')}</Link>
   <Link href={`/${locale}/legal/privacy`}>{t('Privacidad', 'Privacy', 'Privacidade')}</Link>
   <Link href={`/${locale}/legal/processing`}>{t('Acuerdo de tratamiento', 'Data processing agreement', 'Acordo de tratamento')}</Link>
   <a href="mailto:soporte@gymindex.app">soporte@gymindex.app</a>
  </nav>
 </main>;
}
