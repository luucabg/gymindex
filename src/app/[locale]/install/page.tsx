import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { isLocale } from "@/content/public-site";
import { tr } from "@/content/private-app";
import { Brand } from "@/components/brand";
import { AppLanguages } from "@/components/private/app-languages";
import { InstallGuide } from "@/components/pwa/install-guide";
import {safeReturnPath} from '@/lib/auth/redirect';

export default async function Page({ params,searchParams }: { params: Promise<{ locale: string }>;searchParams:Promise<{next?:string|string[]}> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const destination=safeReturnPath((await searchParams).next,locale);
  return <main className="install-page"><header><Link href={`/${locale}`} aria-label="gymindex"><Brand/></Link><Suspense><AppLanguages locale={locale}/></Suspense></header><h1>{tr(locale,"gymindex, en tu móvil","gymindex on your phone","gymindex no seu telemóvel")}</h1><InstallGuide locale={locale}/><Link className="button button-outline" prefetch={false} href={destination}>{tr(locale,"Volver a gymindex","Back to gymindex","Voltar ao gymindex")}</Link></main>;
}
