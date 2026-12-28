"use client";

import Link from "next/link";
import { CalendarDays } from "lucide-react";
import { useRef, useState, type MouseEvent, type ReactNode } from "react";
import { copy, type Locale } from "@/content/public-site";
import { photoAttendance } from "@/content/photo-attendance";
import { PhotoDemo, type PhotoDemoHandle } from "./photo-demo";
import { PhotoContact } from "./photo-contact";
import { SportMotion } from "./sport-motion";
import { IntroVideo } from "./intro-video";

export function LandingOpening({ locale, children }: { locale: Locale; children: ReactNode }) {
  const t = copy[locale];
  const photo = photoAttendance[locale];
  const demo = useRef<PhotoDemoHandle>(null);
  const [videoOpen, setVideoOpen] = useState(false);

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
      <SportMotion locale={locale} suspended={videoOpen}>
        <div className="hero-copy">
          <p className="hero-eyebrow"><CalendarDays size={22} strokeWidth={1.8} aria-hidden="true"/>{t.eyebrow}</p>
          <div className="headline-wrap">
            <h1 id="hero-title"><span>{t.hero[0]}</span>{" "}<span className="accent-text">{t.hero[1]}</span></h1>
          </div>
          <p className="hero-description">{t.intro}</p>
          <div className="hero-actions">
            <Link prefetch={false} className="button button-blue" href={`/${locale}/register`}>{t.primary}</Link>
            <a className="button button-outline" href="#producto">{t.explore}</a>
          </div>
          <p className="hero-price">{t.conversion.noCard} {t.conversion.price}</p>
          <IntroVideo locale={locale} onInteractive={startDemo} onOpenChange={setVideoOpen}/>
        </div>
      </SportMotion>
    </section>

    {children}

    <section className="recognition-section" id="asistencia" aria-labelledby="recognition-title">
      <div className="section-width recognition-layout">
        <div className="recognition-copy">
          <h2 id="recognition-title">{photo.title}</h2>
          <p>{photo.description}</p>
          <PhotoContact locale={locale}/>
        </div>
        <PhotoDemo locale={locale} ref={demo}/>
      </div>
    </section>
  </>;
}
