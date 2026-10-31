'use client';
import Link from 'next/link';
import {PendingHint} from './academy-link';
import {usePathname} from 'next/navigation';
import {BookOpen,CalendarCheck,Share2,UserRound} from 'lucide-react';
import {tr} from '@/content/private-app';
import type {Locale} from '@/content/public-site';
export function TrainingNavigation({locale}:{locale:Locale}){
 const path=usePathname(),base=`/${locale}/training`;
 const items=[{path:base,label:tr(locale,'Mi progreso','My progress','O meu progresso'),icon:BookOpen},{path:base+'/attendance',label:tr(locale,'Mis asistencias','My attendance','As minhas presenças'),icon:CalendarCheck},{path:base+'/sharing',label:tr(locale,'Compartir','Sharing','Partilhar'),icon:Share2},{path:base+'/account',label:tr(locale,'Mi cuenta','My account','A minha conta'),icon:UserRound}];
 return <nav className="training-nav" aria-label={tr(locale,'Área de alumno','Student area','Área de aluno')}>{items.map(item=><Link prefetch={false} href={item.path} key={item.path} aria-current={path===item.path?'page':undefined}><item.icon size={20} aria-hidden/><span>{item.label}</span><PendingHint/></Link>)}</nav>;
}
