import { notFound } from "next/navigation";
import { isLocale } from "@/content/public-site";
import { AuthPage } from "@/components/private/auth-page";
import { requireUser } from "@/lib/auth/server";
export const dynamic="force-dynamic";
export default async function Page({params}:{params:Promise<{locale:string}>}) {
  const {locale}=await params; if(!isLocale(locale)) notFound(); await requireUser(locale);
  return <AuthPage locale={locale} mode="set-password"/>;
}
