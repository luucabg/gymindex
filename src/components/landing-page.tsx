import Link from "next/link";
import { Check, CircleDollarSign, GraduationCap, Play, ScanFace, Shirt, Users } from "lucide-react";
import { copy, type Locale } from "@/content/public-site";
import { photoAttendance } from "@/content/photo-attendance";
import { SiteHeader } from "./site-header";
import { Brand } from "./brand";
import { ProductPreview } from "./product-preview";
import { PhotoDemo } from "./photo-demo";
import { AcademyTabs } from "./academy-tabs";
import { tr } from "@/content/private-app";
import { Pricing } from "./pricing";
import "@/styles/landing.css";

export function LandingPage({ locale }: { locale: Locale }) {
  const t = copy[locale];
  const photo = photoAttendance[locale];
  const featureIcons = [Users, GraduationCap, CircleDollarSign];
  return <>
    <a className="skip-link" href="#main">{t.skip}</a>
    <SiteHeader locale={locale} t={{nav:t.nav,signIn:t.signIn,menu:t.menu,closeMenu:t.closeMenu,language:t.language,navigation:t.labels.navigation,student:t.conversion.student}}/>
    <main id="main" className="landing-main">
      <section className="hero section-width" aria-labelledby="hero-title">
        <div className="hero-copy">
          <p className="hero-eyebrow"><ScanFace size={22} strokeWidth={1.8} aria-hidden="true"/>{t.eyebrow}</p>
          <div className="headline-wrap">
            <h1 id="hero-title"><span>{t.hero[0]}</span>{" "}<span className="accent-text">{t.hero[1]}</span></h1>
          </div>
          <p className="hero-description">{t.intro}</p>
          <div className="hero-actions">
            <Link prefetch={false} className="button button-blue" href={`/${locale}/register`}>{t.primary}</Link>
            <a href="#asistencia" className="button button-outline"><Play size={15} aria-hidden="true"/>{t.secondary}</a>
          </div>
          <p className="hero-price">{t.conversion.noCard} {t.conversion.price}</p>
        </div>
      </section>

      <section className="recognition-section" id="asistencia" aria-labelledby="recognition-title">
        <div className="section-width recognition-layout">
          <div className="recognition-copy">
            <span className="photo-pilot-status">{photo.status}</span>
            <h2 id="recognition-title">{photo.title}</h2>
            <p>{photo.description}</p>
            <p className="recognition-note">{photo.note}</p>
            <a className="recognition-contact" href={`mailto:soporte@gymindex.app?subject=${encodeURIComponent(photo.title)}`}>{photo.contact}</a>
          </div>
          <PhotoDemo locale={locale}/>
        </div>
      </section>

      <section className="product-showcase section-width" id="producto" data-ui="academy-demo" aria-labelledby="showcase-title">
        <div className="center-heading"><h2 id="showcase-title">{t.preview}</h2></div>
        <div className="product-showcase-frame"><ProductPreview locale={locale}/></div>
      </section>

      <section className="product-section section-width" aria-labelledby="product-title">
        <div className="split-heading"><h2 id="product-title">{t.productTitle[0]}<br/><span>{t.productTitle[1]}</span></h2></div>
        <div className="product-benefits">
          <div className="hero-photo">
            {/* Fixed, pre-sized assets avoid on-demand image transformations. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/tatami-progress-960-v1.webp" srcSet="/images/tatami-progress-480-v1.webp 480w, /images/tatami-progress-960-v1.webp 960w" sizes="(max-width: 800px) 100vw, 42vw" alt={t.photoAlt} width={960} height={1200} loading="lazy"/>
            <div className="hero-photo-copy"><span className="photo-line"/><strong>{t.photoCaption}<br/>{t.photoSub}</strong></div>
          </div>
          <div className="feature-explanations">{t.features.map((feature, index) => { const Icon = featureIcons[index]; return <article key={feature.title}><Icon size={23} strokeWidth={1.5} aria-hidden="true"/><div><h3>{feature.title}</h3><p>{feature.text}</p></div></article>; })}</div>
        </div>
      </section>

      <div className="discipline-strip section-width">
        <ul role="list" aria-label={t.labels.disciplines}>{t.disciplines.map(discipline => <li key={discipline}>{discipline}</li>)}</ul>
      </div>

      <section className="academy-section section-width" id="academias" aria-labelledby="academy-title"><div className="split-heading"><h2 id="academy-title">{t.academy.title[0]}<br/><span>{t.academy.title[1]}</span></h2></div><AcademyTabs locale={locale}/></section>

      <section className="inventory-section section-width" aria-labelledby="inventory-title"><div className="inventory-art" aria-label={t.labels.inventory}><div className="inventory-product"><div className="gi-icon"><Shirt size={60} strokeWidth={1}/></div><div><h3>{t.inventory.product}</h3><p>{t.inventory.variant}</p><div className="size-options" aria-hidden="true"><span>A1</span><span className="size-selected">A2</span><span>A3</span><span>A4</span></div><span className="stock-count"><span className="status-dot"/>{t.inventory.stock}<strong>8</strong></span><small>{t.inventory.unit}</small></div></div><div className="sale-receipt"><div><CircleDollarSign size={20}/><strong>{t.inventory.sale}</strong></div><span className="status-label status-good"><Check size={12}/>{t.inventory.paid}</span><p>{t.inventory.delivery}</p></div></div><div className="inventory-copy"><h2 id="inventory-title">{t.inventory.title}</h2><p>{t.inventory.body}</p><span className="inventory-rule"/></div></section>

      <section className="pricing-section" id="planes" aria-labelledby="pricing-title"><div className="section-width"><div className="center-heading"><h2 id="pricing-title">{t.pricing.title[0]}<br/><span>{t.pricing.title[1]}</span></h2><p>{t.pricing.body}</p></div><Pricing locale={locale}/></div></section>

      <section className="faq-section section-width" id="preguntas" aria-labelledby="faq-title"><h2 id="faq-title">{t.faqTitle}</h2><div className="faq-list">{[...t.conversion.faqs,...t.faqs].map((faq, index) => <details key={faq.q} name="faq" open={index === 0}><summary>{faq.q}<span><PlusMark/></span></summary><p>{faq.a}</p></details>)}</div></section>

      <section className="final-section section-width" aria-labelledby="final-title"><div className="final-copy"><h2 id="final-title">{t.final[0]}<br/><span>{t.final[1]}</span></h2><p>{t.finalBody} {t.conversion.noCard}</p><Link prefetch={false} className="button button-light" href={`/${locale}/register`}>{t.finalCta}</Link></div><div className="final-mats" aria-hidden="true"><span/><span/><span/><span/></div></section>
    </main>
    <footer className="site-footer section-width"><div className="footer-top"><Link href={`/${locale}`} aria-label="gymindex"><Brand/></Link><nav aria-label={t.labels.footer}>{t.nav.map((label, index) => <a key={label} href={`#${["producto", "academias", "planes", "preguntas"][index]}`}>{label}</a>)}</nav></div><div className="footer-bottom"><span>© 2026 {t.copyright}</span><Link href={`/${locale}/legal/terms`}>{tr(locale,"Condiciones","Terms","Condições")}</Link><Link href={`/${locale}/legal/privacy`}>{tr(locale,"Privacidad","Privacy","Privacidade")}</Link><Link prefetch={false} href={`/${locale}/legal/notice`}>{tr(locale,'Aviso legal','Legal notice','Aviso legal')}</Link><Link href={`/${locale}/legal/cookies`}>Cookies</Link><a href="mailto:soporte@gymindex.app">{tr(locale,"Contacto","Contact","Contacto")}</a></div></footer>
  </>;
}

function PlusMark() {
  return <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M7 2v10M2 7h10"/></svg>;
}
