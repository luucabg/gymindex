"use client";
import {Children,useEffect,useRef,useId,type ReactNode} from "react";
import {usePathname} from "next/navigation";
import Link from "next/link";
import {Menu, X, Smartphone} from "lucide-react";
import {tr} from "@/content/private-app";
import type {Locale} from "@/content/public-site";

export function AppNavigation({label,children,locale}:{label:string;children:ReactNode;locale:Locale}) {
 const dialog=useRef<HTMLDialogElement>(null),path=usePathname(),id=useId();
 const items=Children.toArray(children);
 useEffect(()=>{dialog.current?.close();document.body.style.overflow="";},[path]);
 useEffect(()=>()=>{document.body.style.overflow="";},[]);
 const close=()=>{dialog.current?.close();document.body.style.overflow="";};
 return <>
  <nav className="desktop-app-nav" aria-label={label}>{children}</nav>
  <nav className="mobile-app-nav" aria-label={label}>{items.slice(0,3)}<button type="button" aria-haspopup="dialog" aria-controls={id} onClick={()=>{dialog.current?.showModal();document.body.style.overflow="hidden";}}><Menu size={21}/><span>{tr(locale,"Más","More","Mais")}</span></button></nav>
  <dialog ref={dialog} id={id} className="app-menu" aria-labelledby={`${id}-title`} onClose={()=>{document.body.style.overflow="";}} onClick={event=>{if(event.target===event.currentTarget)close();}}>
   <div className="app-menu-body"><header><h2 id={`${id}-title`}>{tr(locale,"Tu academia","Your academy","A sua academia")}</h2><button type="button" autoFocus onClick={close} aria-label={tr(locale,"Cerrar menú","Close menu","Fechar menu")}><X size={22}/></button></header><nav aria-label={tr(locale,"Más opciones","More options","Mais opções")} onClick={event=>{if((event.target as HTMLElement).closest("a"))close();}}>{items.slice(3)}<Link href={`/${locale}/install`}><Smartphone size={19}/><span>{tr(locale,"Instalar gymindex","Install gymindex","Instalar gymindex")}</span></Link></nav></div>
  </dialog>
 </>;
}
