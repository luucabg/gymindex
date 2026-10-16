import { notFound } from "next/navigation";
import { isLocale } from "@/content/public-site";
import { AuthPage } from "@/components/private/auth-page";
export default async function Page({params,searchParams}:{params:Promise<{locale:string}>;searchParams:Promise<{next?:string}>}) {
  const {locale}=await params; if(!isLocale(locale)) notFound();
  return <AuthPage locale={locale} mode="register" next={(await searchParams).next}/>;
}
