import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { isLocale } from "@/content/public-site";
import { tr } from "@/content/private-app";
import { Brand } from "@/components/brand";
import { AppLanguages } from "@/components/private/app-languages";
import { InstallGuide } from "@/components/pwa/install-guide";

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <main className="install-page"><header><Link href={`/${locale}`} aria-label="gymindex"><Brand/></Link><Suspense><AppLanguages locale={locale}/></Suspense></header><h1>{tr(locale,"gymindex, en tu móvil","gymindex on your phone","gymindex no seu telemóvel")}</h1><InstallGuide locale={locale}/><Link className="button button-outline" href={`/${locale}/app`}>{tr(locale,"Ir a mi academia","Go to my academy","Ir para a minha academia")}</Link></main>;
}
