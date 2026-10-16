import type { Metadata } from "next";
import { Manrope } from "next/font/google";
import { notFound } from "next/navigation";
import { copy, isLocale } from "@/content/public-site";
import "../globals.css";

const manrope = Manrope({ subsets: ["latin"], display: "swap", variable: "--font-manrope" });

export function generateStaticParams() { return [{ locale: "es" }, { locale: "en" }, { locale: "pt" }]; }

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return {
    title: copy[locale].metaTitle,
    description: copy[locale].metaDescription,
    robots: { index: false, follow: false },
    icons: { icon: "/icon.svg" },
    openGraph: { title: copy[locale].metaTitle, description: copy[locale].metaDescription, type: "website", locale: { es: "es_ES", en: "en_IE", pt: "pt_PT" }[locale], siteName: "gymindex" },
  };
}

export default async function LocaleLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <html lang={locale} className={manrope.variable} data-scroll-behavior="smooth"><body>{children}</body></html>;
}
