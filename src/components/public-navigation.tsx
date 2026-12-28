import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { tr } from "@/content/private-app";
import { copy, type Locale } from "@/content/public-site";
import { solutions, type Solution } from "@/content/solutions";
import { publicPath } from "@/lib/public-search";
import { SiteHeader } from "./site-header";
import { Brand } from "./brand";

type Props = { locale: Locale; solution?: Solution };

export function PublicHeader({ locale, solution }: Props) {
  const t = copy[locale];
  const translations = solution && {
    es: publicPath("es", solution), en: publicPath("en", solution), pt: publicPath("pt", solution),
  };
  return <>
    <a className="skip-link" href="#main">{t.skip}</a>
    <SiteHeader locale={locale} translations={translations} t={{ nav: t.nav, signIn: t.signIn, menu: t.menu, closeMenu: t.closeMenu, language: t.language, navigation: t.labels.navigation, student: t.conversion.student }}/>
  </>;
}

export function SolutionLinks({ locale, solution }: Props) {
  return <nav className="solution-links" aria-labelledby="solution-links-title">
    <h2 id="solution-links-title">{solution
      ? tr(locale, "Más funciones para tu academia", "More tools for your academy", "Mais recursos para a academia")
      : tr(locale, "¿Qué quieres probar?", "What would you like to try?", "O que quer experimentar?")}</h2>
    <ul>{solutions.filter(item => item !== solution).map(item =>
      <li key={item.key}><Link href={publicPath(locale, item)} prefetch={false}>
        {item[locale].label}<ArrowUpRight size={17} aria-hidden="true"/>
      </Link></li>
    )}</ul>
  </nav>;
}

export function PublicFooter({ locale, solution }: Props) {
  const t = copy[locale];
  return <footer className="site-footer section-width"><div className="footer-top"><Link href={`/${locale}`} aria-label="gymindex"><Brand/></Link><nav aria-label={t.labels.footer}>{t.nav.map((label, index) => <a key={label} href={`${solution ? publicPath(locale) : ""}#${["producto", "academias", "planes", "preguntas"][index]}`}>{label}</a>)}</nav></div><div className="footer-bottom"><span>© 2026 {t.copyright}</span><Link href={`/${locale}/legal/terms`}>{tr(locale,"Condiciones","Terms","Condições")}</Link><Link href={`/${locale}/legal/privacy`}>{tr(locale,"Privacidad","Privacy","Privacidade")}</Link><Link prefetch={false} href={`/${locale}/legal/notice`}>{tr(locale,'Aviso legal','Legal notice','Aviso legal')}</Link><Link href={`/${locale}/legal/countries`}>{tr(locale,'Derechos por país','Rights by country','Direitos por país')}</Link><Link href={`/${locale}/legal/cookies`}>Cookies</Link><a href="mailto:soporte@gymindex.app">{tr(locale,"Contacto","Contact","Contacto")}</a><a href="/sport-credits.txt">{tr(locale,"Créditos de vídeo","Video credits","Créditos dos vídeos")}</a></div></footer>;
}
