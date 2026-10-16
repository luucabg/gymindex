"use client";
import {useState} from "react";
import Image from "next/image";
import {Building2} from "lucide-react";
import {useRouter} from "next/navigation";
import {tr} from "@/content/private-app";
import type {Locale} from "@/content/public-site";
import {FileUpload} from "./file-upload";

export function LocationPhoto({id,name}:{id?:string|null;name:string}) {
 const [failed,setFailed]=useState<string|null>(null);
 return <span className="location-photo">{id&&failed!==id?<Image src={`/api/files/${id}`} alt={name} width={64} height={64} unoptimized onError={()=>setFailed(id)}/>:<Building2 size={24} aria-hidden="true"/>}</span>;
}

export function LocationPhotoEditor({locale,organizationId,locationId,photoId,name}:{locale:Locale;organizationId:string;locationId:string;photoId?:string|null;name:string}) {
 const [busy,setBusy]=useState(false),[error,setError]=useState(false);
 const router=useRouter();
 async function remove(){
  if(busy||!photoId)return;
  setBusy(true);setError(false);
  const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),15000);
  try{const response=await fetch(`/api/files/${photoId}`,{method:"DELETE",signal:controller.signal});if(!response.ok)throw new Error("remove");router.refresh();}
  catch{setError(true);}finally{clearTimeout(timeout);setBusy(false);}
 }
 return <section className="location-photo-editor" aria-label={tr(locale,"Foto de perfil de la sede","Location profile photo","Fotografia de perfil do local")}>
  <h3>{tr(locale,"Foto de perfil","Profile photo","Fotografia de perfil")}</h3>
  <p>{tr(locale,"Usa el logo o una foto de esta sede. Se ajusta automáticamente para cargar rápido.","Use this location’s logo or photo. It is resized automatically to load quickly.","Use o logótipo ou uma fotografia deste local. O tamanho é ajustado para carregar rapidamente.")}</p>
  <div className="location-photo-current"><LocationPhoto id={photoId} name={name}/>{photoId&&<button type="button" className="button button-outline" onClick={()=>void remove()} disabled={busy}>{busy?tr(locale,"Quitando…","Removing…","A remover…"):tr(locale,"Quitar foto actual","Remove current photo","Remover fotografia atual")}</button>}</div>
  {error&&<p role="alert" className="form-message error">{tr(locale,"No se ha podido quitar. Actualiza la página y vuelve a intentarlo.","Could not remove the photo. Refresh the page and try again.","Não foi possível remover. Atualize a página e tente novamente.")}</p>}
  <FileUpload locale={locale} organizationId={organizationId} locationId={locationId} purpose="logo"/>
 </section>;
}
