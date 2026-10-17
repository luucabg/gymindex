"use client";
import {tr} from "@/content/private-app";
import type {Locale} from "@/content/public-site";
export function PrintConsent({locale}:{locale:Locale}){return <button type="button" className="button button-blue" onClick={()=>window.print()}>{tr(locale,"Imprimir o guardar PDF","Print or save PDF","Imprimir ou guardar PDF")}</button>;}
