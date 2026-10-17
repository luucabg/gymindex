'use client';
import {useEffect,useRef} from 'react';
import {usePathname,useSearchParams} from 'next/navigation';
import {ChevronDown,Check,Layers} from 'lucide-react';
import Link from './academy-link';
import {LocationPhoto} from './location-photo';
import {tr} from '@/content/private-app';
import type {Locale} from '@/content/public-site';
type Choice={id:string;name:string;profile_photo_id?:string|null};
export function AcademySwitcher({locale,base,locations,teams,teamId}:{locale:Locale;base:string;locations:Choice[];teams:{id:string;name:string;slug:string;logo_id?:string|null}[];teamId:string}){
 const ref=useRef<HTMLDetailsElement>(null),path=usePathname(),query=useSearchParams();
 const selected=locations.find(l=>l.id===query.get('location'));
 const close=()=>{if(ref.current)ref.current.open=false;};
 useEffect(()=>{close();},[path,query]);
 useEffect(()=>{
  const outside=(e:PointerEvent)=>{if(!ref.current?.contains(e.target as Node))close();};
  const escape=(e:KeyboardEvent)=>{if(e.key==='Escape'&&ref.current?.open){close();ref.current.querySelector('summary')?.focus();}};
  const blur=()=>close();
  document.addEventListener('pointerdown',outside);document.addEventListener('keydown',escape);window.addEventListener('blur',blur);
  return()=>{document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',escape);window.removeEventListener('blur',blur);};
 },[]);
 const general=tr(locale,'Vista general','All locations','Vista geral');
 // Switching views leaves detail/filter state behind instead of showing a pupil from another location.
 const section=path.slice(base.length).split('/')[1];
 const destination=base+(['students','classes','payments','inventory','reports'].includes(section)?'/'+section:'');
 const option=(location?:Choice)=><Link key={location?.id||'all'} href={destination+(location?'?location='+location.id:'?location=')} preserveLocation={false} onClick={close} aria-current={selected?.id===location?.id?'true':undefined}>
  {location?<LocationPhoto decorative id={location.profile_photo_id} name={location.name}/>:<span className="view-all-icon"><Layers size={20} aria-hidden/></span>}<span>{location?.name||general}{!location&&<small>{tr(locale,'Todas tus sedes','Every location','Todos os seus locais')}</small>}</span>{selected?.id===location?.id&&<Check size={16} aria-hidden/>}
 </Link>;
 return <details className="org-switch academy-switcher" ref={ref} onBlur={e=>{if(e.relatedTarget&&!e.currentTarget.contains(e.relatedTarget as Node))close();}}>
  <summary aria-description={selected?.name||general} aria-label={tr(locale,'Cambiar de sede','Switch location','Mudar de local')}>{selected?<LocationPhoto decorative id={selected.profile_photo_id} name={selected.name}/>:<span className="view-all-icon"><Layers size={21} aria-hidden/></span>}<span>{selected?.name||general}<small>{selected?tr(locale,'Sede seleccionada','Selected location','Local selecionado'):tr(locale,'Todas tus sedes','Every location','Todos os seus locais')}</small></span><ChevronDown size={16} aria-hidden/></summary>
  <div className="academy-switcher-panel"><nav aria-label={tr(locale,'Elegir sede','Choose location','Escolher local')}>{option()}{locations.map(l=>option(l))}</nav>
   {teams.length>1&&<div className="switcher-teams"><p>{tr(locale,'Otros equipos','Other teams','Outras equipas')}</p>{teams.filter(t=>t.id!==teamId).map(team=><Link preserveLocation={false} key={team.id} href={`/${locale}/app/o/${team.slug}`} onClick={close}><LocationPhoto decorative id={team.logo_id} name={team.name} team/><span>{team.name}</span></Link>)}</div>}
  </div>
 </details>;
}
