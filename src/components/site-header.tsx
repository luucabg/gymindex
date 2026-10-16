"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, Menu, X } from "lucide-react";
import { Brand } from "./brand";
import type { Locale, SiteCopy } from "@/content/public-site";

const anchors = ["producto", "academias", "planes", "preguntas"];
const languages = [{ code: "es", name: "Español" }, { code: "en", name: "English" }, { code: "pt", name: "Português" }];

export function SiteHeader({ locale, t }: { locale: Locale; t: SiteCopy }) {
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const languageMenu = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    function closeLanguageMenu(event: PointerEvent) {
      if (languageMenu.current && !languageMenu.current.contains(event.target as Node)) languageMenu.current.open = false;
    }
    document.addEventListener("pointerdown", closeLanguageMenu);
    return () => document.removeEventListener("pointerdown", closeLanguageMenu);
  }, []);
  return <header className="site-header" onKeyDown={event => {
    if (event.key !== "Escape") return;
    if (languageMenu.current?.open) { languageMenu.current.open = false; languageMenu.current.querySelector("summary")?.focus(); }
    else if (open) { setOpen(false); menuButton.current?.focus(); }
  }}>
    <div className="header-inner">
      <Link className="brand-link" href={`/${locale}`} aria-label="gymindex"><Brand /></Link>
      <nav className={`main-nav${open ? " is-open" : ""}`} id="main-nav" aria-label={t.labels.navigation}>
        {t.nav.map((label, index) => <a key={label} href={`#${anchors[index]}`} onClick={() => setOpen(false)}>{label}</a>)}
        <details className="language-menu" ref={languageMenu} onBlur={event => { if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget as Node)) event.currentTarget.open = false; }}>
          <summary className="language-link" aria-label={t.language}><span className="language-label">{t.language}</span>{locale.toUpperCase()}<ChevronDown size={13} aria-hidden="true"/></summary>
          <nav aria-label={t.language}>{languages.map(language => <Link key={language.code} href={`/${language.code}`} scroll={false} hrefLang={language.code} lang={language.code} aria-current={locale === language.code ? "page" : undefined} onClick={() => { if (languageMenu.current) languageMenu.current.open = false; setOpen(false); }}>{language.name}</Link>)}</nav>
        </details>
      </nav>
      <div className="header-actions">
        <Link href={`/${locale}/login`} className="button button-blue header-login">{t.signIn}</Link>
        <button ref={menuButton} type="button" className="menu-toggle" aria-expanded={open} aria-controls="main-nav" aria-label={open ? t.closeMenu : t.menu} onClick={() => setOpen(!open)}>{open ? <X size={22}/> : <Menu size={22}/>}</button>
      </div>
    </div>
  </header>;
}
