import type { Metadata, MetadataRoute } from "next";
import { copy, type Locale } from "../content/public-site.ts";
import { solutions, type Solution } from "../content/solutions.ts";

export const origin = "https://gymindex.app";
export const languages = ["es", "en", "pt"] as const;
const regions = { es: "es_ES", en: "en_IE", pt: "pt_PT" };

export function isPublicProduction(env: Record<string, string | undefined> = process.env) {
  return env.APP_ENV === "production" && env.APP_URL === origin
    && (!env.VERCEL || env.VERCEL_ENV === "production");
}

export function publicPath(locale: Locale, solution?: Solution) {
  return "/" + locale + (solution ? "/" + solution[locale].slug : "");
}

export function languageUrls(solution?: Solution) {
  const url = (locale: Locale) => origin + publicPath(locale, solution);
  return { es: url("es"), en: url("en"), pt: url("pt"), "x-default": url("es") };
}

export function publicSitemap(): MetadataRoute.Sitemap {
  return [undefined, ...solutions].flatMap(solution => {
    const urls = languageUrls(solution);
    return languages.map(locale => ({ url: urls[locale], alternates: { languages: urls } }));
  });
}

function pageDetails(locale: Locale, solution?: Solution) {
  const title = solution ? solution[locale].title + " | gymindex" : copy[locale].metaTitle;
  const description = solution ? [solution[locale].summary, solution[locale].invitation].join(" ") : copy[locale].metaDescription;
  const url = origin + publicPath(locale, solution);
  const image = origin + "/images/share/" + locale + "-" + (solution?.key ?? "home") + "-v1.jpg";
  return { title, description, url, image };
}

export function publicMetadata(locale: Locale, solution?: Solution): Metadata {
  const { title, description, url, image } = pageDetails(locale, solution);
  if (!isPublicProduction()) return { title, description, robots: { index: false, follow: false } };
  const images = [{ url: image, width: 1200, height: 630, alt: title }];
  return {
    title, description,
    // Public Google Search Console proof for the production homepage.
    verification: solution ? undefined : { google: "jczaPyVirN3Ny22FPpOmBZcUHZR9vNlsB9UjGobRqGU" },
    robots: { index: true, follow: true, "max-image-preview": "large" },
    alternates: { canonical: url, languages: languageUrls(solution) },
    openGraph: {
      type: "website", siteName: "gymindex", url, title, description, images,
      locale: regions[locale], alternateLocale: languages.filter(l => l !== locale).map(l => regions[l]),
    },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export function searchGraph(locale: Locale, solution?: Solution) {
  const { title, description, url, image } = pageDetails(locale, solution);
  const site = origin + "/#website";
  const publisher = origin + "/#organization";
  const breadcrumb = url + "#breadcrumb";
  return {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Organization", "@id": publisher, name: "gymindex", url: origin + "/", logo: origin + "/icons/icon-512.png" },
      { "@type": "WebSite", "@id": site, url: origin + "/", name: "gymindex", inLanguage: languages, publisher: { "@id": publisher } },
      { "@type": "WebPage", "@id": url + "#webpage", url, name: title, description, inLanguage: locale,
        image, isPartOf: { "@id": site }, ...(solution && { breadcrumb: { "@id": breadcrumb } }) },
      ...(solution ? [{
        "@type": "BreadcrumbList", "@id": breadcrumb, itemListElement: [
          { "@type": "ListItem", position: 1, name: "gymindex", item: origin + publicPath(locale) },
          { "@type": "ListItem", position: 2, name: solution[locale].label, item: url },
        ],
      }] : []),
    ],
  };
}
