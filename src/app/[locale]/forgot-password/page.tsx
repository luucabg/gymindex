import { notFound } from "next/navigation";
import { isLocale } from "@/content/public-site";
import { AuthPage } from "@/components/private/auth-page";
export const dynamic="force-dynamic";
export default async function Page({params}:{params:Promise<{locale:string}>}) {
  const {locale}=await params; if(!isLocale(locale)) notFound();
  return <AuthPage locale={locale} mode="recover"/>;
}
