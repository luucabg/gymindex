'use client';
import {usePathname,useRouter,useSearchParams} from 'next/navigation';
import {useTransition} from 'react';
import type {Locale} from '@/content/public-site';
import {tr} from '@/content/private-app';

export function StudentSort({locale,sort,direction}:{locale:Locale;sort:string;direction:string}){
 const router=useRouter(),pathname=usePathname(),params=useSearchParams(),[pending,startTransition]=useTransition();
 return <label className="student-mobile-sort" aria-busy={pending}>{tr(locale,'Ordenar por','Sort by','Ordenar por')}<select disabled={pending} value={sort+':'+direction} onChange={e=>{const [key,order]=e.target.value.split(':'),next=new URLSearchParams(params);next.set('sort',key);next.set('direction',order);next.delete('page');next.delete('deleted');startTransition(()=>router.push(pathname+'?'+next,{scroll:false}));}}>
  <option value="name:asc">{tr(locale,'Nombre: A a Z','Name: A to Z','Nome: A a Z')}</option><option value="name:desc">{tr(locale,'Nombre: Z a A','Name: Z to A','Nome: Z a A')}</option>
  <option value="sports:asc">{tr(locale,'Deporte y nivel: de menor a mayor','Discipline and rank: low to high','Modalidade e nível: do menor ao maior')}</option><option value="sports:desc">{tr(locale,'Deporte y nivel: de mayor a menor','Discipline and rank: high to low','Modalidade e nível: do maior ao menor')}</option>
  <option value="location:asc">{tr(locale,'Sede: A a Z','Location: A to Z','Local: A a Z')}</option><option value="location:desc">{tr(locale,'Sede: Z a A','Location: Z to A','Local: Z a A')}</option>
  <option value="status:asc">{tr(locale,'Activos primero','Active first','Ativos primeiro')}</option><option value="status:desc">{tr(locale,'Inactivos primero','Inactive first','Inativos primeiro')}</option>
 </select>{pending&&<span role="status">{tr(locale,'Ordenando…','Sorting…','A ordenar…')}</span>}</label>;
}
