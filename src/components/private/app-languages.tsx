"use client";
import Link from 'next/link';
import {usePathname,useSearchParams} from 'next/navigation';
import type {Locale} from '@/content/public-site';
export function AppLanguages({locale}:{locale:Locale}){
 const path=usePathname(),query=useSearchParams().toString();
 return <nav className="app-languages" aria-label="Language">{(['es','en','pt'] as const).map(l=><Link key={l} href={`${path.replace(/^\/(es|en|pt)(?=\/)/,`/${l}`)}${query?`?${query}`:''}`} scroll={false} aria-current={l===locale?'page':undefined}>{l.toUpperCase()}</Link>)}</nav>;
}
