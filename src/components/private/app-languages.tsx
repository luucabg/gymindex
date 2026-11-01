"use client";
import Link from 'next/link';
import {useEffect,useRef} from 'react';
import {ChevronDown,Languages} from 'lucide-react';
import {usePathname,useSearchParams} from 'next/navigation';
import type {Locale} from '@/content/public-site';
import {tr} from '@/content/private-app';
import {safeReturnPath} from '@/lib/auth/redirect';
const languages={es:'Español',en:'English',pt:'Português'};
export function AppLanguages({locale,compact=false}:{locale:Locale;compact?:boolean}){
 const path=usePathname(),query=useSearchParams().toString();
 const menu=useRef<HTMLDetailsElement>(null);
 useEffect(()=>{
  if(!compact)return;
  const close=(event:PointerEvent)=>{if(menu.current&&!menu.current.contains(event.target as Node))menu.current.open=false;};
  const blur=()=>{if(menu.current)menu.current.open=false;};
  document.addEventListener('pointerdown',close);
  window.addEventListener('blur',blur);
  return()=>{document.removeEventListener('pointerdown',close);window.removeEventListener('blur',blur);};
 },[compact]);
 const label=tr(locale,'Idioma','Language','Idioma');
 const links=(fullNames:boolean)=>(['es','en','pt'] as const).map(l=>{
  const translated=new URLSearchParams(query);
  if(translated.has('next'))translated.set('next',safeReturnPath(translated.getAll('next').length===1?translated.get('next'):null,locale).replace(/^\/(es|en|pt)(?=\/)/,`/${l}`));
  return <Link prefetch={false} key={l} href={`${path.replace(/^\/(es|en|pt)(?=\/)/,`/${l}`)}${translated.size?`?${translated}`:''}`} scroll={false} hrefLang={l} lang={l} aria-current={l===locale?'page':undefined} onClick={()=>{if(menu.current)menu.current.open=false;}}>{fullNames?languages[l]:l.toUpperCase()}</Link>;
 });
 if(!compact)return <nav className="app-languages" aria-label={label}>{links(false)}</nav>;
 return <details className="app-language-menu" ref={menu} onBlur={event=>{if(event.relatedTarget&&!event.currentTarget.contains(event.relatedTarget as Node))event.currentTarget.open=false;}} onKeyDown={event=>{if(event.key==='Escape'&&menu.current?.open){event.stopPropagation();menu.current.open=false;menu.current.querySelector('summary')?.focus();}}}>
  <summary aria-label={`${label}: ${languages[locale]}`}><Languages size={17} aria-hidden/><span>{locale.toUpperCase()}</span><ChevronDown size={13} aria-hidden/></summary>
  <nav className="app-languages" aria-label={label}>{links(true)}</nav>
 </details>;
}
