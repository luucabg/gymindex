"use client";
import Link from "next/link";
import {useParams,usePathname} from "next/navigation";
import {Brand} from "@/components/brand";
import {isLocale} from "@/content/public-site";
import {tr} from "@/content/private-app";
import "@/styles/private.css";

export default function ErrorPage({retry}:{retry:()=>void}) {
 const personal=/^\/(es|en|pt)\/(training|student-invite)(\/|$)/.test(usePathname());
 const params=useParams();const locale=isLocale(String(params.locale))?params.locale as "es"|"en"|"pt":"es";
 return <main className="organization-picker"><Link href={`/${locale}`} aria-label="gymindex"><Brand/></Link>
  <h1>{tr(locale,"No se ha podido cargar esta página","This page could not be loaded","Não foi possível carregar esta página")}</h1>
  <p>{tr(locale,"Vuelve a intentarlo. Si estabas guardando un cambio, comprueba su estado antes de repetirlo.","Try again. If you were saving a change, check its status before repeating it.","Tente novamente. Se estava a guardar uma alteração, verifique o seu estado antes de a repetir.")}</p>
  <div className="app-tab-links"><button className="button button-blue" onClick={retry}>{tr(locale,"Volver a intentar","Try again","Tentar novamente")}</button><Link href={`/${locale}/${personal?'training':'app'}`}>{personal?tr(locale,'Mi progreso','My progress','O meu progresso'):tr(locale,"Mis academias","My academies","As minhas academias")}</Link></div>
 </main>;
}
