"use client";
import Link from "next/link";
import {useParams} from "next/navigation";
import {Brand} from "@/components/brand";
import {isLocale} from "@/content/public-site";
import {tr} from "@/content/private-app";
import "@/styles/private.css";

export default function NotFound() {
 const params=useParams<{locale:string}>(),locale=isLocale(params.locale)?params.locale:"es";
 return <main className="organization-picker"><Brand/><h1>404</h1>
  <p>{tr(locale,"Esta página no está disponible o no tienes acceso.","This page is unavailable or you do not have access.","Esta página não está disponível ou não tem acesso.")}</p>
  <Link className="back-link" href={`/${locale}/app`}>{tr(locale,"Volver a mis academias","Back to my academies","Voltar às minhas academias")}</Link>
 </main>;
}
