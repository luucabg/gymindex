"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { copy, type Locale } from "@/content/public-site";

export function HeroHeadline({ locale }: { locale: Locale }) {
  const t = copy[locale];
  const reduce = useReducedMotion();
  const [word, setWord] = useState(0);

  useEffect(() => {
    if (reduce !== false) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) setWord(previous => (previous + 1) % t.heroWords.length);
    }, 3200);
    return () => window.clearInterval(timer);
  }, [reduce, t.heroWords.length]);

  return <div className="headline-wrap">
    <h1 id="hero-title" aria-label={t.heroAccessible}>
      <span aria-hidden="true">{t.hero[0]}</span>
      <span className="accent-text rotating-line" aria-hidden="true">{t.hero[1]}{" "}<span className="rotating-word">
        {t.heroWords.map(value => <span className="word-sizer" key={value}>{value}</span>)}
        <AnimatePresence initial={false}>
          <motion.span key={reduce ? 0 : word} className="word-current" initial={{ opacity: 0, y: reduce ? 0 : "40%" }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: reduce ? 0 : "-40%" }} transition={{ duration: reduce ? 0 : .38, ease: [.22, 1, .36, 1] }}>{t.heroWords[reduce ? 0 : word]}</motion.span>
        </AnimatePresence>
      </span></span>
    </h1>
  </div>;
}
