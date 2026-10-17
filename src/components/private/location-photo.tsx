"use client";
import {useState} from "react";
import Image from "next/image";
import {Building2,Shield} from "lucide-react";
import {useRouter} from "next/navigation";
import {tr} from "@/content/private-app";
import type {Locale} from "@/content/public-site";
import {FileUpload} from "./file-upload";

export function LocationPhoto({id,name,team=false,decorative=false}:{id?:string|null;name:string;team?:boolean;decorative?:boolean}) {
 const [failed,setFailed]=useState<string|null>(null);
 return <span className="location-photo" aria-hidden={decorative||undefined}>{id&&failed!==id?<Image src={`/api/files/${id}`} alt={decorative?"":name} width={64} height={64} unoptimized onError={()=>setFailed(id)}/>:team?<span className="team-logo-fallback"><Shield size={38} aria-hidden="true"/><b>{name.split(/\s+/).map(word=>word[0]).slice(0,2).join('').toUpperCase()}</b></span>:<Building2 size={24} aria-hidden="true"/>}</span>;
}

export function LocationPhotoEditor({locale,organizationId,locationId,photoId,name,team=false}:{locale:Locale;organizationId:string;locationId?:string;team?:boolean;photoId?:string|null;name:string}) {
 const [busy,setBusy]=useState(false),[error,setError]=useState(false);
 const router=useRouter();
 async function remove(){
  if(busy||!photoId)return;
  setBusy(true);setError(false);
  const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),15000);
  try{const response=await fetch(`/api/files/${photoId}`,{method:"DELETE",signal:controller.signal});if(!response.ok)throw new Error("remove");router.refresh();}
  catch{setError(true);}finally{clearTimeout(timeout);setBusy(false);}
 }
 return <section className="location-photo-editor" id={team?"team-logo":undefined} aria-label={team?tr(locale,"Logo del equipo","Team logo","Logótipo da equipa"):tr(locale,"Foto de perfil de la sede","Location profile photo","Fotografia de perfil do local")}>
  <h3>{team?tr(locale,"Logo del equipo","Team logo","Logótipo da equipa"):tr(locale,"Foto de perfil","Profile photo","Fotografia de perfil")}</h3>
  <p>{team?tr(locale,"Identifica a tu equipo en todas sus sedes. Cada sede puede mantener su propia imagen.","Identify your team across its locations. Each location can keep its own image.","Identifique a sua equipa em todos os locais. Cada local pode manter a sua imagem."):tr(locale,"Usa el logo o una foto de esta sede. Se ajusta automáticamente para cargar rápido.","Use this location’s logo or photo. It is resized automatically to load quickly.","Use o logótipo ou uma fotografia deste local. O tamanho é ajustado para carregar rapidamente.")}</p>
  <div className="location-photo-current"><LocationPhoto id={photoId} name={name} team={team}/>{photoId&&<button type="button" className="button button-outline" onClick={()=>void remove()} disabled={busy}>{busy?tr(locale,"Quitando…","Removing…","A remover…"):tr(locale,"Quitar foto actual","Remove current photo","Remover fotografia atual")}</button>}</div>
  {error&&<p role="alert" className="form-message error">{tr(locale,"No se ha podido quitar. Actualiza la página y vuelve a intentarlo.","Could not remove the photo. Refresh the page and try again.","Não foi possível remover. Atualize a página e tente novamente.")}</p>}
  <FileUpload locale={locale} organizationId={organizationId} locationId={locationId} purpose={team?"team_logo":"logo"}/>
 </section>;
}
