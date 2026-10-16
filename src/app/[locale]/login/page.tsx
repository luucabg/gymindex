import { notFound } from "next/navigation";
import { isLocale } from "@/content/public-site";
import { AuthPage } from "@/components/private/auth-page";
export default async function Page({params,searchParams}:{params:Promise<{locale:string}>;searchParams:Promise<{next?:string|string[];link?:string;status?:string}>}) {
  const {locale}=await params; if(!isLocale(locale)) notFound();
  const query=await searchParams;
  return <AuthPage locale={locale} mode="login" next={query.next} expired={query.link==="expired"} passwordUpdated={query.status==="password-updated"}/>;
}
