import { notFound } from "next/navigation";
import { isLocale } from "@/content/public-site";
import { AuthPage } from "@/components/private/auth-page";
export const dynamic="force-dynamic";
export default async function Page({params,searchParams}:{params:Promise<{locale:string}>;searchParams:Promise<{next?:string}>}) {
  const {locale}=await params; if(!isLocale(locale)) notFound();
  return <AuthPage locale={locale} mode="recover" next={(await searchParams).next}/>;
}
