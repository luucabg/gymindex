'use client';
import {useEffect,useRef,useSyncExternalStore,type ReactNode} from 'react';
import {useSearchParams} from 'next/navigation';
const subscribe=()=>()=>{};

// Keep existing links to a setting useful even when its section is collapsed.
export function SettingsSections({children}:{children:ReactNode}){
 const root=useRef<HTMLDivElement>(null);
 const ready=useSyncExternalStore(subscribe,()=>true,()=>false);
 const returned=useSearchParams().get('checkout')==='returned';
 useEffect(()=>{
  if(!ready)return;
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
 },[returned,ready]);
 return <div ref={root} className="settings-list" inert={!ready} aria-busy={!ready}>{children}</div>;
}
