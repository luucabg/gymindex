import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { isLocale, copy } from "@/content/public-site";
import { findSolution, solutions } from "@/content/solutions";
import { tr } from "@/content/private-app";
import { publicMetadata, publicPath } from "@/lib/public-search";
import { PublicFooter, PublicHeader, SolutionLinks } from "@/components/public-navigation";
import { ProductPreview } from "@/components/product-preview";
import { SearchData } from "@/components/search-data";
import "@/styles/landing.css";

export const dynamicParams = false;

type Props = { params: Promise<{ locale: string; solution: string }> };

export function generateStaticParams({ params }: { params: { locale: string } }) {
  const locale = params.locale;
  if (!isLocale(locale)) return [];
  return solutions.map(item => ({ solution: item[locale].slug }));
}

function guide({ locale, solution: slug }: Awaited<Props["params"]>) {
  if (!isLocale(locale)) notFound();
  const solution = findSolution(locale, slug);
  if (!solution) notFound();
  return { locale, solution };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, solution } = guide(await params);
  return publicMetadata(locale, solution);
}

export default async function Page({ params }: Props) {
  const { locale, solution } = guide(await params);
  const article = solution[locale];
  const t = copy[locale];
  const pricing = publicPath(locale) + "#planes";
  const registration = publicPath(locale) + "/register";
  return <>
    <SearchData locale={locale} solution={solution}/>
    <PublicHeader locale={locale} solution={solution}/>
    <main id="main" className="landing-main solution-main section-width">
      <nav className="solution-path" aria-label={tr(locale, "Ruta de navegación", "Breadcrumb", "Caminho de navegação")}>
        <Link href={publicPath(locale)}>gymindex</Link>
        <ChevronRight size={15} aria-hidden="true"/>
        <span aria-current="page">{article.label}</span>
      </nav>
      <header className="solution-intro">
        <h1>{article.heading}</h1>
        <p>{article.summary}</p>
        <div className="solution-actions">
          <a className="button button-blue" href={registration}>{t.primary}</a>
          <a className="button button-outline" href="#producto">{tr(locale, "Ver demo", "Try demo", "Ver demo")}</a>
        </div>
        <p className="solution-price">{t.conversion.noCard} {t.conversion.price} <a href={pricing}>{t.nav[2]}</a></p>
      </header>
      <section id="producto" className="solution-demo" tabIndex={-1} aria-labelledby="demo-heading" data-ui="academy-demo">
        <h2 id="demo-heading">{tr(locale, "Pruébalo sin registrarte", "Try it without signing up", "Experimente sem criar conta")}</h2>
        <p>{article.exercise}</p>
        <div className="product-showcase-frame"><ProductPreview key={solution.key} locale={locale} initialTab={solution.key}/></div>
      </section>
      <section className="solution-walkthrough" aria-labelledby="how-to">
        <h2 id="how-to">{article.howTo}</h2>
        <div>
          <ol>{article.steps.map(([title, body]) => <li key={title}><h3>{title}</h3><p>{body}</p></li>)}</ol>
          <a className="button button-blue" href={registration}>{t.primary}</a>
        </div>
      </section>
      <SolutionLinks locale={locale} solution={solution}/>
    </main>
    <PublicFooter locale={locale} solution={solution}/>
  </>;
}
