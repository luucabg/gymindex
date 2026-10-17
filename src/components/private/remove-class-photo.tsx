"use client";
import {useState} from "react";
import {useRouter} from "next/navigation";
import {tr} from "@/content/private-app";
import type {Locale} from "@/content/public-site";
export function RemoveClassPhoto({id,locale}:{id:string;locale:Locale}){
 const [pending,setPending]=useState(false),[error,setError]=useState(false),router=useRouter();
 async function remove(){
  if(!confirm(tr(locale,"¿Eliminar esta foto? Las asistencias registradas se conservarán.","Delete this photo? Recorded attendance will be kept.","Eliminar esta fotografia? As presenças registadas serão mantidas.")))return;
  setPending(true);setError(false);
  try{const result=await fetch(`/api/files/${id}`,{method:"DELETE"});if(!result.ok)throw new Error();router.refresh();}
  catch{setError(true);}finally{setPending(false);}
 }
 return <><button type="button" className="button button-outline" disabled={pending} onClick={()=>void remove()}>{tr(locale,"Eliminar foto","Delete photo","Eliminar fotografia")}</button>{error&&<p role="alert">{tr(locale,"No se ha podido eliminar. Inténtalo de nuevo.","Could not delete. Try again.","Não foi possível eliminar. Tente novamente.")}</p>}</>;
}
