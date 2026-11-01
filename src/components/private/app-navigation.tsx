"use client";
import {useEffect,useRef,useId,useState,type ReactNode} from "react";
import {usePathname,useSearchParams} from "next/navigation";
import Link from "next/link";
import {Menu, X, Smartphone} from "lucide-react";
import {tr} from "@/content/private-app";
import type {Locale} from "@/content/public-site";
import {containDialogFocus} from './dialog-focus';
import {usePwa} from '../pwa/pwa-provider';

export function AppNavigation({label,overview,shortcuts,children,account,locale}:{label:string;overview:ReactNode;shortcuts:ReactNode;children:ReactNode;account?:ReactNode;locale:Locale}) {
 const dialog=useRef<HTMLDialogElement>(null),path=usePathname(),query=useSearchParams().toString(),id=useId();
 const previousPath=useRef(path);
 const {installed}=usePwa();
 const moreActive=!["overview","students","classes","photos"].includes(path.split("/")[5]||"overview");
 const [open,setOpen]=useState(false);
 useEffect(()=>{
  // An early tap during hydration must not be undone by the initial effect.
  if(previousPath.current!==path){dialog.current?.close();previousPath.current=path;}
 },[path]);
 useEffect(()=>{
  const desktop=window.matchMedia("(min-width:721px)");
  const closeOnDesktop=()=>{if(desktop.matches)dialog.current?.close();};
  desktop.addEventListener("change",closeOnDesktop);
  return ()=>desktop.removeEventListener("change",closeOnDesktop);
 },[]);
 useEffect(()=>{
  if(!open)return;
  const previous=document.body.style.overflow;
  document.body.style.overflow="hidden";
  return ()=>{document.body.style.overflow=previous;};
 },[open]);
 const close=()=>dialog.current?.close();
 return <>
  <nav className="desktop-app-nav" aria-label={label}>{overview}{children}</nav>
  <nav className="mobile-app-nav" aria-label={label}>{shortcuts}<button type="button" aria-haspopup="dialog" aria-controls={id} aria-expanded={open} aria-current={moreActive?"true":undefined} onClick={event=>{event.currentTarget.focus({preventScroll:true});dialog.current?.showModal();setOpen(true);}}><Menu size={21} aria-hidden="true"/><span>{tr(locale,"Menú","Menu","Menu")}</span></button></nav>
  <dialog ref={dialog} id={id} className="app-menu" aria-labelledby={`${id}-title`} onKeyDown={containDialogFocus} onClose={()=>setOpen(false)} onClick={event=>{if(event.target===event.currentTarget)close();}}>
   <div className="app-menu-body">
    <header><h2 id={`${id}-title`}>{tr(locale,"Menú de la academia","Academy menu","Menu da academia")}</h2><button type="button" autoFocus onClick={close} aria-label={tr(locale,"Cerrar menú","Close menu","Fechar menu")}><X size={22} aria-hidden="true"/></button></header>
    <nav aria-label={label} onClick={event=>{if((event.target as HTMLElement).closest("a"))close();}}>{overview}{children}</nav>
    {!installed&&<Link className="app-menu-install" href={`/${locale}/install?next=${encodeURIComponent(path+(query?'?'+query:''))}`} onClick={close}><Smartphone size={19} aria-hidden="true"/><span>{tr(locale,"Instalar gymindex","Install gymindex","Instalar gymindex")}</span></Link>}
    {account&&<div className="app-menu-account" onClick={event=>{if((event.target as HTMLElement).closest('a'))close();}}>{account}</div>}
   </div>
  </dialog>
 </>;
}
