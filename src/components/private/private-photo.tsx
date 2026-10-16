"use client";
import Image from 'next/image';
import {useEffect,useState} from 'react';
import type {Locale} from '@/content/public-site';
import {tr} from '@/content/private-app';

export function PrivatePhoto({id,locale}:{id:string;locale:Locale}){
 const [failed,setFailed]=useState(false),[attempt,setAttempt]=useState(0);
 function retry(){setFailed(false);setAttempt(value=>value+1);}
 useEffect(()=>{
  if(!failed)return;
  const reconnect=()=>{setFailed(false);setAttempt(value=>value+1);};
  window.addEventListener('online',reconnect);
  return()=>window.removeEventListener('online',reconnect);
 },[failed]);
 return <>
  <Image key={attempt} src={`/api/files/${id}${attempt?`?retry=${attempt}`:''}`} alt={tr(locale,'Foto privada de la clase','Private class photo','Fotografia privada da aula')} width={600} height={340} unoptimized hidden={failed} onError={()=>setFailed(true)}/>
  {failed&&<div className="photo-load-error"><p role="status">{tr(locale,'No se ha podido cargar la foto.','The photo could not be loaded.','Não foi possível carregar a fotografia.')}</p><button type="button" className="button button-outline" onClick={retry}>{tr(locale,'Volver a cargar la foto','Reload photo','Voltar a carregar a fotografia')}</button></div>}
 </>;
}
