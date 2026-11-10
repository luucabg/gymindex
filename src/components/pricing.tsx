"use client";

import { useId, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, Minus, Plus, Users } from "lucide-react";
import { copy, type Locale } from "@/content/public-site";
import { estimatePlan, formatMoney, publicSaasOffer } from "@/lib/pricing";

// Each decimal place keeps its position while the digit strip rolls to its new value.
function RollingPrice({ cents, locale, reduced }: { cents: number; locale: Locale; reduced: boolean }) {
  const characters = [...formatMoney(cents, locale)];
  return <span className="rolling-price" aria-hidden="true"><AnimatePresence initial={false}>
    {characters.map((character, index) => /\d/.test(character) ? <motion.span key={`digit-${characters.length - index}`} className="price-digit" initial={{ width: 0, opacity: 0 }} animate={{ width: ".63em", opacity: 1 }} exit={{ width: 0, opacity: 0 }} transition={{ duration: reduced ? 0 : .18 }}><motion.span className="digit-reel" initial={false} animate={{ y: `${-Number(character) * 10}%` }} transition={{ duration: reduced ? 0 : .22, ease: [.22, 1, .36, 1] }}>{Array.from({ length: 10 }, (_, digit) => <span key={digit}>{digit}</span>)}</motion.span></motion.span> : <span className="price-symbol" key={`symbol-${characters.length - index}`}>{character}</span>)}
  </AnimatePresence></span>;
}

export function Pricing({ locale }: { locale: Locale }) {
  const t = copy[locale].pricing;
  const id = useId();
  const reduce = useReducedMotion();
  const [annual, setAnnual] = useState(false);
  const [locations, setLocations] = useState(1);
  const price = estimatePlan(locations, annual);
  const monthlyPrice = estimatePlan(locations, false);
  const annualPrice = estimatePlan(locations, true);
  const savings = monthlyPrice.total * 12 - annualPrice.total;
  const percentage = new Intl.NumberFormat({ es: "es-ES", en: "en-IE", pt: "pt-PT" }[locale], { style: "percent", maximumFractionDigits: 1 }).format(savings / (monthlyPrice.total * 12));

  return <div className={`pricing-card pricing-refined${annual ? " annual-plan" : ""}`}>
    <div className="pricing-main">
      <div className="pricing-plan-heading"><span>{t.plan}</span><span className="trial-badge">{copy[locale].trial}</span></div>
      <div className="billing-toggle" role="group" aria-label={copy[locale].labels.billing}>
        {[t.monthly, t.annual].map((label, index) => <button key={label} type="button" aria-label={label} aria-pressed={annual === Boolean(index)} onClick={() => setAnnual(Boolean(index))}>{annual === Boolean(index) && <motion.span className="billing-selection" layoutId={`${id}-billing`} transition={{ duration: reduce ? 0 : .18, ease: [.22, 1, .36, 1] }}/>}<span>{label}</span>{index === 1 && <span className="annual-discount">{percentage} {t.discount}</span>}</button>)}
      </div>
      <div className="price-amount" aria-live="polite" aria-atomic="true"><span className="sr-only">{formatMoney(price.total, locale)} {annual ? t.periodYear : t.periodMonth}</span><RollingPrice cents={price.total} locale={locale} reduced={Boolean(reduce)}/><span aria-hidden="true">{annual ? t.periodYear : t.periodMonth}</span></div>
      <div className="price-comparison"><AnimatePresence initial={false} mode="wait"><motion.span key={annual ? "annual" : "monthly"} initial={{ opacity: 0, y: reduce ? 0 : 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: reduce ? 0 : .08 }}>{annual ? <><s>{formatMoney(monthlyPrice.total * 12, locale)}</s><span>{t.compare}</span></> : <span>{t.afterTrial}</span>}</motion.span></AnimatePresence></div>
      <div className="annual-savings-card">
        <span>{annual ? t.save : t.savePotential} <strong>{formatMoney(savings, locale)}<small>{t.periodYear}</small></strong> {t.annualLabel.toLocaleLowerCase(locale)}</span>
      </div>
      <div className="location-counter"><span>{t.sites}</span><div><button type="button" disabled={locations === 1} aria-label={t.subtract} onClick={() => setLocations(value => value - 1)}><Minus size={16}/></button><output aria-label={t.sites}>{locations}</output><button type="button" disabled={locations === 10} aria-label={t.add} onClick={() => setLocations(value => value + 1)}><Plus size={16}/></button></div></div>
      <div className="price-breakdown"><span>{t.first}</span><span>{formatMoney(price.first, locale)}</span><span>{locations > 1 ? `${t.additional} (${locations - 1})` : t.noAdditional}</span><span>{formatMoney(price.additional, locale)}</span></div>
      <a className="button button-blue" href={`/${locale}/register`}>{t.cta}</a>
      <p className="pricing-trial-note">{copy[locale].conversion.trialNote}</p>
    </div>
    <div className="pricing-included"><h3>{t.included}</h3><p className="member-capacity"><Users size={21} aria-hidden="true"/><strong>{price.members.toLocaleString({ es: "es-ES", en: "en-IE", pt: "pt-PT" }[locale])}</strong><span>{t.members}</span></p><ul>{t.features.map(feature => <li key={feature}><Check size={16} aria-hidden="true"/>{feature}</li>)}</ul><p className="pricing-availability">{copy[locale].conversion.availability}</p><div className="extra-location"><span>{t.perSite}</span><strong>{formatMoney(publicSaasOffer[annual ? 'year' : 'month'].additional, locale)}<small>{annual ? t.periodYear : t.periodMonth}</small></strong></div><p>{t.note}</p></div>
  </div>;
}
