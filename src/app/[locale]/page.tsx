import { notFound } from "next/navigation";
import { isLocale } from "@/content/public-site";
import { LandingPage } from "@/components/landing-page";
import type { Metadata } from "next";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const published = process.env.APP_ENV === "production" && process.env.APP_URL === "https://gymindex.app"
    && (!process.env.VERCEL || process.env.VERCEL_ENV === "production");
  return {
    robots: { index: published, follow: published },
    alternates: published ? { canonical: `https://gymindex.app/${locale}`, languages: { es: "https://gymindex.app/es", en: "https://gymindex.app/en", pt: "https://gymindex.app/pt", "x-default": "https://gymindex.app/es" } } : undefined,
  };
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <LandingPage locale={locale}/>;
}
