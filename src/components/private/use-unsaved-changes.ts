'use client';
import {useEffect} from 'react';

export function useUnsavedChanges(active:boolean,message:string){
 useEffect(()=>{
  if(!active)return;
  const before=(event:BeforeUnloadEvent)=>event.preventDefault();
  const update=(event:Event)=>event.preventDefault();
  const leave=(event:MouseEvent)=>{
   const link=(event.target as Element).closest?.('a[href]');
   if(!link||event.ctrlKey||event.metaKey||link.getAttribute('target')==='_blank'||link.hasAttribute('download'))return;
   const target=new URL(link.getAttribute('href')!,location.href);
   if(target.pathname===location.pathname&&target.search===location.search)return;
   if(!window.confirm(message)){event.preventDefault();event.stopPropagation();}
  };
  window.addEventListener('beforeunload',before);window.addEventListener('gymindex:before-update',update);document.addEventListener('click',leave,true);
  return()=>{window.removeEventListener('beforeunload',before);window.removeEventListener('gymindex:before-update',update);document.removeEventListener('click',leave,true);};
 },[active,message]);
}
