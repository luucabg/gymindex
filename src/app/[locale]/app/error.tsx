"use client";
import { useParams } from "next/navigation";
import { privateCopy,tr } from "@/content/private-app";
import { isLocale } from "@/content/public-site";
export default function ErrorPage({reset}:{reset:()=>void}) {
 const params=useParams();const locale=isLocale(String(params.locale))?String(params.locale) as "es"|"en"|"pt":"es";
 return <main className="organization-picker"><h1>{tr(locale,"No hemos podido cargar tu academia","We could not load your academy","Não foi possível carregar a sua academia")}</h1><p>{privateCopy[locale].error}</p><button className="button button-blue" onClick={reset}>{tr(locale,"Volver a intentar","Try again","Tentar novamente")}</button></main>;
}
