"use client";

import Link from "next/link";
import { ChevronDown, Play, ScanFace } from "lucide-react";
import { useRef, type MouseEvent } from "react";
import { copy, type Locale } from "@/content/public-site";
import { photoAttendance } from "@/content/photo-attendance";
import { PhotoDemo, type PhotoDemoHandle } from "./photo-demo";

export function LandingOpening({ locale }: { locale: Locale }) {
  const t = copy[locale];
  const photo = photoAttendance[locale];
  const demo = useRef<PhotoDemoHandle>(null);

  function startDemo(event: MouseEvent<HTMLAnchorElement>) {
    if (!demo.current || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const target = event.currentTarget.hash;
    if (window.location.hash !== target) window.history.pushState(null, "", target);
    document.getElementById(target.slice(1))?.scrollIntoView({ behavior: "instant" });
    demo.current.start();
  }

  return <>
    <section className="hero section-width" aria-labelledby="hero-title">
      <div className="hero-copy">
        <p className="hero-eyebrow"><ScanFace size={22} strokeWidth={1.8} aria-hidden="true"/>{t.eyebrow}</p>
        <div className="headline-wrap">
          <h1 id="hero-title"><span>{t.hero[0]}</span>{" "}<span className="accent-text">{t.hero[1]}</span></h1>
        </div>
        <p className="hero-description">{t.intro}</p>
        <div className="hero-actions">
          <Link prefetch={false} className="button button-blue" href={`/${locale}/register`}>{t.primary}</Link>
          <a href="#asistencia" className="button button-outline" onClick={startDemo}><Play size={15} aria-hidden="true"/>{t.secondary}</a>
        </div>
        <p className="hero-price">{t.conversion.noCard} {t.conversion.price}</p>
      </div>
      <a className="hero-scroll" href="#disciplinas" aria-label={t.labels.disciplines}><ChevronDown size={22} aria-hidden="true"/></a>
    </section>

    <div id="disciplinas" className="discipline-strip section-width">
      <ul role="list" aria-label={t.labels.disciplines}>{t.disciplines.map(discipline => <li key={discipline}>{discipline}</li>)}</ul>
    </div>

    <section className="recognition-section" id="asistencia" aria-labelledby="recognition-title">
      <div className="section-width recognition-layout">
        <div className="recognition-copy">
          <h2 id="recognition-title">{photo.title}</h2>
          <p>{photo.description}</p>
          <a className="recognition-contact" href={`mailto:soporte@gymindex.app?subject=${encodeURIComponent(photo.title)}`}>{photo.contact}</a>
        </div>
        <PhotoDemo locale={locale} ref={demo}/>
      </div>
    </section>
  </>;
}
