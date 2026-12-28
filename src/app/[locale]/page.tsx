import { notFound } from "next/navigation";
import { isLocale } from "@/content/public-site";
import { LandingPage } from "@/components/landing-page";
import type { Metadata } from "next";
import { publicMetadata } from "@/lib/public-search";
import { SearchData } from "@/components/search-data";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return publicMetadata(locale);
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <><SearchData locale={locale}/><LandingPage locale={locale}/></>;
}
