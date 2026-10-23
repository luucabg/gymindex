'use client';
import {useEffect,useRef,type ReactNode} from 'react';
import {useSearchParams} from 'next/navigation';

// Keep existing links to a setting useful even when its section is collapsed.
export function SettingsSections({children}:{children:ReactNode}){
 const root=useRef<HTMLDivElement>(null);
 const returned=useSearchParams().get('checkout')==='returned';
 useEffect(()=>{
  const reveal=(hash=window.location.hash)=>{
   let id;try{id=decodeURIComponent(hash.slice(1))||(returned?'subscription':'');}catch{return;}
   if(!id)return;
   const target=document.getElementById(id);
   if(!target||!root.current?.contains(target))return;
   let parent=target.parentElement;
   while(parent&&parent!==root.current){if(parent instanceof HTMLDetailsElement)parent.open=true;parent=parent.parentElement;}
   target.scrollIntoView({block:'start'});
  };
  const fromLocation=()=>reveal();
  reveal();window.addEventListener('hashchange',fromLocation);
  return()=>window.removeEventListener('hashchange',fromLocation);
 },[returned]);
 return <div ref={root} className="settings-list">{children}</div>;
}
