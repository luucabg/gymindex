import Link from 'next/link';
import {notFound} from 'next/navigation';
import {isLocale} from '@/content/public-site';
import {tr} from '@/content/private-app';
import {Brand} from '@/components/brand';
import {PrintConsent} from '@/components/private/print-consent';
import {businessContact,businessDetails} from '@/lib/business.mjs';
import {isLegalDocument,legalTitles,legalSections} from '@/content/legal/documents';
import {legacyLegalSections} from '@/content/legal/2026-10-18';
import {legalSections20261019} from '@/content/legal/2026-10-19';
import {LEGAL_VERSION} from '@/content/legal/version';
import '@/styles/legal.css';

export const dynamic='force-dynamic';
export default async function LegalPage({params,searchParams}:{params:Promise<{locale:string;document:string}>;searchParams:Promise<{version?:string}>}){
 const {locale,document}=await params,business=businessContact(),{version}=await searchParams;
 if(!isLocale(locale)||!isLegalDocument(document)||!business)notFound();
 const archived=version==='2026-10-19'||version==='2026-10-18'&&(document==='terms'||document==='privacy');
 if(version&&version!==LEGAL_VERSION&&!archived)notFound();
 const index=locale==='es'?0:locale==='en'?1:2;
 const t=(es:string,en:string,pt:string)=>tr(locale,es,en,pt);
 const disclosure=document==='notice'&&!archived?businessDetails():null;
 const sections=version==='2026-10-19'?legalSections20261019(locale,document):version==='2026-10-18'?legacyLegalSections(locale,document as 'terms'|'privacy').map(([title,text])=>({title,paragraphs:[text]})):legalSections(locale,document);
 return <main className="legal-page">
  <header><Link href={`/${locale}`} aria-label="gymindex"><Brand/></Link><nav aria-label={t('Idioma','Language','Idioma')}>{(['es','en','pt'] as const).map(language=><Link key={language} href={`/${language}/legal/${document}${version?`?version=${version}`:''}`} lang={language} aria-current={language===locale?'page':undefined}>{language.toUpperCase()}</Link>)}</nav></header>
  <h1>{legalTitles[document][index]}</h1><p>{t('Versión','Version','Versão')} {(version||LEGAL_VERSION).split('-').reverse().join('/')}</p>
  {!archived&&<p><Link href={`/${locale}/legal/countries`}>{t('Contratación por país','Subscriptions by country','Contratação por país')}</Link></p>}
  <div className="legal-tools"><PrintConsent locale={locale}/></div>
  <section><h2>{document==='notice'?t('Identificación del prestador','Service provider details','Identificação do prestador'):t('Responsable y contacto','Controller and contact','Responsável e contacto')}</h2><p>{business.name}<br/>{disclosure&&<>{t('NIF','Tax ID','NIF')}: {disclosure.taxId}<br/>{disclosure.address}<br/></>}<a href={`mailto:${business.email}`}>{business.email}</a></p>{document!=='notice'&&<p><Link prefetch={false} href={`/${locale}/legal/notice`}>{t('Aviso legal','Legal notice','Aviso legal')}</Link></p>}</section>
  <nav className="legal-index" aria-label={t('Contenido del documento','Document contents','Conteúdo do documento')}>{sections.map((section,i)=><a key={section.title} href={`#section-${i}`}>{section.title}</a>)}</nav>
  {sections.map((section,i)=><section id={`section-${i}`} key={section.title}><h2>{section.title}</h2>{section.paragraphs.map((text,j)=><p key={j}>{text}</p>)}</section>)}
  {document==='processing'&&<section><h2>{t('Información de proveedores','Provider information','Informação dos prestadores')}</h2><ul className="legal-provider-links"><li><a href="https://vercel.com/legal/dpa">Vercel</a></li><li><a href="https://supabase.com/legal/customer-resources/data-processing-addendum">Supabase</a></li><li><a href="https://www.cloudflare.com/cloudflarecustomer-dpa/">Cloudflare</a></li><li><a href="https://resend.com/legal/dpa">Resend</a></li></ul></section>}
  <nav className="legal-related" aria-label={t('Documentos legales','Legal documents','Documentos legais')}>{Object.entries(legalTitles).map(([key,titles])=><Link key={key} href={`/${locale}/legal/${key}`} aria-current={key===document?'page':undefined}>{titles[index]}</Link>)}{archived&&<Link href={`/${locale}/legal/${document}`}>{t('Consultar documento vigente','Read current document','Consultar documento atual')}</Link>}</nav>
 </main>;
}
