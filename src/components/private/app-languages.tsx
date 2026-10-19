"use client";
import Link from 'next/link';
import {usePathname,useSearchParams} from 'next/navigation';
import type {Locale} from '@/content/public-site';
import {tr} from '@/content/private-app';
import {safeReturnPath} from '@/lib/auth/redirect';
export function AppLanguages({locale}:{locale:Locale}){
 const path=usePathname(),query=useSearchParams().toString();
 return <nav className="app-languages" aria-label={tr(locale,'Idioma','Language','Idioma')}>{(['es','en','pt'] as const).map(l=>{
  const translated=new URLSearchParams(query);
  if(translated.has('next'))translated.set('next',safeReturnPath(translated.getAll('next').length===1?translated.get('next'):null,locale).replace(/^\/(es|en|pt)(?=\/)/,`/${l}`));
  return <Link prefetch={false} key={l} href={`${path.replace(/^\/(es|en|pt)(?=\/)/,`/${l}`)}${translated.size?`?${translated}`:''}`} scroll={false} aria-current={l===locale?'page':undefined}>{l.toUpperCase()}</Link>;
 })}</nav>;
}
