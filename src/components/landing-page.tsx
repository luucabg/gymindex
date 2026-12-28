import Link from "next/link";
import { Check, CircleDollarSign, GraduationCap, Shirt, Users } from "lucide-react";
import { copy, type Locale } from "@/content/public-site";
import { PublicFooter, PublicHeader, SolutionLinks } from "./public-navigation";
import { ProductPreview } from "./product-preview";
import { LandingOpening } from "./landing-opening";
import { AcademyTabs } from "./academy-tabs";
import { tr } from "@/content/private-app";
import { Pricing } from "./pricing";
import "@/styles/landing.css";

export function LandingPage({ locale }: { locale: Locale }) {
  const t = copy[locale];
  const featureIcons = [Users, GraduationCap, CircleDollarSign];
  return <>
    <PublicHeader locale={locale}/>
    <main id="main" className="landing-main">
      <LandingOpening locale={locale}>
        <section className="product-showcase section-width" id="producto" tabIndex={-1} data-ui="academy-demo" aria-labelledby="showcase-title">
          <div className="center-heading"><h2 id="showcase-title">{t.preview}</h2><p>{tr(locale, "Prueba el panel sin registrarte. Los datos son ficticios.", "Try the dashboard without signing up. All data is fictional.", "Experimente o painel sem criar conta. Os dados são fictícios.")}</p></div>
          <div className="product-showcase-frame"><ProductPreview locale={locale}/></div>
          <SolutionLinks locale={locale}/>
        </section>
      </LandingOpening>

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

      <section className="academy-section section-width" id="academias" aria-labelledby="academy-title"><div className="split-heading"><h2 id="academy-title">{t.academy.title[0]}<br/><span>{t.academy.title[1]}</span></h2></div><AcademyTabs locale={locale}/></section>

      <section className="inventory-section section-width" aria-labelledby="inventory-title"><div className="inventory-art" aria-label={t.labels.inventory}><div className="inventory-product"><div className="gi-icon"><Shirt size={60} strokeWidth={1}/></div><div><h3>{t.inventory.product}</h3><p>{t.inventory.variant}</p><div className="size-options" aria-hidden="true"><span>A1</span><span className="size-selected">A2</span><span>A3</span><span>A4</span></div><span className="stock-count"><span className="status-dot"/>{t.inventory.stock}</span><small><strong>8</strong> {t.inventory.unit}</small></div></div><div className="sale-receipt"><div><CircleDollarSign size={20}/><strong>{t.inventory.sale}</strong></div><span className="status-label status-good"><Check size={12}/>{t.inventory.paid}</span><p>{t.inventory.delivery}</p></div></div><div className="inventory-copy"><h2 id="inventory-title">{t.inventory.title}</h2><p>{t.inventory.body}</p><span className="inventory-rule"/></div></section>

      <section className="pricing-section" id="planes" aria-labelledby="pricing-title"><div className="section-width"><div className="center-heading"><h2 id="pricing-title">{t.pricing.title[0]}<br/><span>{t.pricing.title[1]}</span></h2><p>{t.pricing.body}</p></div><Pricing locale={locale}/></div></section>

      <section className="faq-section section-width" id="preguntas" aria-labelledby="faq-title"><h2 id="faq-title">{t.faqTitle}</h2><div className="faq-list">{[...t.conversion.faqs,...t.faqs].map((faq, index) => <details key={faq.q} name="faq" open={index === 0}><summary>{faq.q}<span><PlusMark/></span></summary><p>{faq.a}</p></details>)}</div></section>

      <section className="final-section section-width" aria-labelledby="final-title"><div className="final-copy"><h2 id="final-title">{t.final[0]}<br/><span>{t.final[1]}</span></h2><p>{t.finalBody} {t.conversion.noCard}</p><Link prefetch={false} className="button button-light" href={`/${locale}/register`}>{t.finalCta}</Link></div><div className="final-mats" aria-hidden="true"><span/><span/><span/><span/></div></section>
    </main>
    <PublicFooter locale={locale}/>
  </>;
}

function PlusMark() {
  return <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M7 2v10M2 7h10"/></svg>;
}
