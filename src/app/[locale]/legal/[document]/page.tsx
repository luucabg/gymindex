import Link from 'next/link';
import {notFound} from 'next/navigation';
import {isLocale} from '@/content/public-site';
import {tr} from '@/content/private-app';
import {Brand} from '@/components/brand';
import {PrintConsent} from '@/components/private/print-consent';
import {businessContact,businessDetails} from '@/lib/business.mjs';
import {isLegalDocument,legalTitles,legalSections,legalSections20261228,legalSections20261031} from '@/content/legal/documents';
import {isLegalCountry} from '@/content/legal/countries';
import {legacyLegalSections} from '@/content/legal/2026-10-18';
import {legalSections20261019} from '@/content/legal/2026-10-19';
import {markets} from '@/content/legal/markets';
import {LEGAL_VERSION,legalVersionLabel} from '@/content/legal/version';
import '@/styles/legal.css';

export const dynamic='force-dynamic';
export const metadata={robots:{index:false,follow:true,nosnippet:true}};
export default async function LegalPage({params,searchParams}:{params:Promise<{locale:string;document:string}>;searchParams:Promise<{version?:string|string[];country?:string|string[]}>}){
 const {locale,document}=await params,business=businessContact(),{version,country}=await searchParams;
 if(!isLocale(locale)||!isLegalDocument(document)||(!business&&process.env.NODE_ENV!=='development'))notFound();
 const archived=version==='2026-12-28'||version==='2026-10-31'||version==='2026-10-19'||version==='2026-10-18'&&(document==='terms'||document==='privacy');
 if(version!==undefined&&version!==LEGAL_VERSION&&!archived)notFound();
 const selected=!archived&&isLegalCountry(country)?country:null;
 const countryQuery=isLegalCountry(country)?'?country='+country:'';
 const currentQuery=version?'?version='+version+(countryQuery?'&'+countryQuery.slice(1):''):countryQuery;
 const relatedQuery=(key:string)=>archived&&!(version==='2026-10-18'&&!['terms','privacy'].includes(key))?currentQuery:countryQuery;
 const index=locale==='es'?0:locale==='en'?1:2;
 const t=(es:string,en:string,pt:string)=>tr(locale,es,en,pt);
 const disclosure=document==='notice'&&!archived?businessDetails():null;
 const sections:ReturnType<typeof legalSections>=version==='2026-12-28'?legalSections20261228(locale,document):version==='2026-10-31'?legalSections20261031(locale,document):version==='2026-10-19'?legalSections20261019(locale,document):version==='2026-10-18'?legacyLegalSections(locale,document as 'terms'|'privacy').map(([title,text])=>({title,paragraphs:[text]})):legalSections(locale,document);
 const selectedIndex=selected?sections.findIndex(section=>section.region===markets[selected].region):-1;
 return <main className="legal-page">
  <header><Link href={`/${locale}`} aria-label="gymindex"><Brand/></Link><nav aria-label={t('Idioma','Language','Idioma')}>{(['es','en','pt'] as const).map(language=><Link key={language} href={`/${language}/legal/${document}${currentQuery}`} lang={language} aria-current={language===locale?'page':undefined}>{language.toUpperCase()}</Link>)}</nav></header>
  <h1>{legalTitles[document][index]}</h1><p>{t('Versión','Version','Versão')} {legalVersionLabel(version||LEGAL_VERSION)}</p>
  {archived?<p className="legal-status">{t('Versión anterior.','Previous version.','Versão anterior.')} <Link href={`/${locale}/legal/${document}${countryQuery}`}>{t('Ir a la versión vigente','View current version','Ver versão atual')}</Link></p>:
   <p className={selected?'legal-status':undefined}>{selected&&<><strong>{new Intl.DisplayNames([locale],{type:'region'}).of(selected)}</strong>{selectedIndex>=0&&<> / <a href={`#section-${selectedIndex}`}>{t('Ir al apartado aplicable','Jump to local provisions','Ver a secção aplicável')}</a></>}<br/></>}<Link href={`/${locale}/legal/countries${countryQuery}`}>{t('Contratación por país','Subscriptions by country','Contratação por país')}</Link></p>}
  {!business&&<p className="legal-status">{t('Vista previa local. Faltan los datos confirmados del titular. Este borrador no es válido para contratar.','Local preview. Provider details are unconfirmed. This draft cannot be used to subscribe.','Prévia local. Os dados do prestador não estão confirmados. Este rascunho não é válido para contratar.')}</p>}
  <div className="legal-tools"><PrintConsent locale={locale}/></div>
  {business&&<section data-nosnippet="">
   <h2>{document==='notice'?t('Identificación del prestador','Service provider details','Identificação do prestador'):document==='privacy'?t('Responsable y contacto','Controller and contact','Responsável e contacto'):t('Contacto','Contact','Contacto')}</h2>
   <p>{(archived||document==='privacy'||document==='notice')&&<>{business.name}<br/></>}<a href={`mailto:${business.email}`}>{business.email}</a></p>
   {document==='terms'&&!archived&&<details className="legal-identity"><summary>{t('Titular de gymindex','Gymindex provider','Titular do gymindex')}</summary><p>{business.name}</p></details>}
   {disclosure&&<details className="legal-identity">
    <summary>{t('Domicilio y NIF del prestador','Provider address and tax ID','Morada e NIF do prestador')}</summary>
    <p>{disclosure.address}<br/>{t('NIF','Tax ID','NIF')} {disclosure.taxId}</p>
   </details>}
   {document!=='notice'&&<p><Link prefetch={false} href={`/${locale}/legal/notice${countryQuery}`}>{t('Aviso legal e identificación del prestador','Legal notice and provider details','Aviso legal e identificação do prestador')}</Link></p>}
  </section>}
  <nav className="legal-index" aria-label={t('Contenido del documento','Document contents','Conteúdo do documento')}>{sections.map((section,i)=><a key={section.title} href={`#section-${i}`}>{section.title}</a>)}</nav>
  {sections.map((section,i)=><section id={`section-${i}`} data-selected-region={selectedIndex===i||undefined} key={section.title}><h2>{section.title}</h2>{section.paragraphs.map((text,j)=><p key={j}>{text}</p>)}</section>)}
  {document==='processing'&&<section><h2>{t('Información de proveedores','Provider information','Informação dos prestadores')}</h2><ul className="legal-provider-links"><li><a href="https://vercel.com/legal/dpa">Vercel</a></li><li><a href="https://supabase.com/legal/customer-resources/data-processing-addendum">Supabase</a></li><li><a href="https://www.cloudflare.com/cloudflarecustomer-dpa/">Cloudflare</a></li><li><a href="https://resend.com/legal/dpa">Resend</a></li></ul></section>}
  {!archived&&<details className="legal-archive"><summary>{t('Versiones anteriores','Previous versions','Versões anteriores')}</summary>
   <ul>{['2026-12-28','2026-10-31','2026-10-19',...(['privacy','terms'].includes(document)?['2026-10-18']:[])].map(date=><li key={date}><Link href={`/${locale}/legal/${document}?version=${date}${countryQuery?'&'+countryQuery.slice(1):''}`}>{date.split('-').reverse().join('/')}</Link></li>)}</ul>
  </details>}
  <nav className="legal-related" aria-label={t('Documentos legales','Legal documents','Documentos legais')}>{Object.entries(legalTitles).map(([key,titles])=><Link key={key} href={`/${locale}/legal/${key}${relatedQuery(key)}`} aria-current={key===document?'page':undefined}>{titles[index]}</Link>)}</nav>
 </main>;
}
