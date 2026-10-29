"use client";
import {useState,useRef,useEffect,useId,useSyncExternalStore,type ReactNode} from "react";
import Image from "next/image";
import {Camera,ImagePlus,X,Check} from "lucide-react";
import {useRouter} from "next/navigation";
import {tr} from "@/content/private-app";
import type {Locale} from "@/content/public-site";
import {preparePhoto} from "@/lib/storage/prepare-photo";
import {useUnsavedChanges} from './use-unsaved-changes';
import {CameraCapture} from "./camera-capture";
const subscribe=()=>()=>{};
export function FileUpload({locale,organizationId,locationId,sessionId,studentId,purpose,picker}:{locale:Locale;organizationId:string;locationId?:string;sessionId?:string;studentId?:string;purpose:"logo"|"team_logo"|"product"|"class_photo"|"student_photo";picker?:{content:ReactNode;label:string;description?:string}}){
 const ready=useSyncExternalStore(subscribe,()=>true,()=>false);
 const profile=["logo","team_logo","student_photo"].includes(purpose);
 const [phase,setPhase]=useState<"idle"|"preparing"|"uploading"|"finalizing">("idle"),[message,setMessage]=useState(""),[failed,setFailed]=useState(false);
 const [file,setFile]=useState<File|null>(null),[preview,setPreview]=useState("");
 const [cameraOpen,setCameraOpen]=useState(false);
 const router=useRouter(),id=useId(),busy=phase!=="idle";
 const gallery=useRef<HTMLInputElement>(null),camera=useRef<HTMLInputElement>(null),finalizeId=useRef<string|null>(null),sending=useRef(false);
 const controller=useRef<AbortController|null>(null),selection=useRef(0);
 useEffect(()=>()=>{if(preview)URL.revokeObjectURL(preview);},[preview]);
 useEffect(()=>()=>{selection.current++;controller.current?.abort();},[]);
 useUnsavedChanges(Boolean(file)||busy,tr(locale,"La foto aún no se ha guardado. ¿Salir de esta página?","The photo has not been saved yet. Leave this page?","A fotografia ainda não foi guardada. Sair desta página?"));
 function clear(){setFile(null);setPreview("");finalizeId.current=null;if(gallery.current)gallery.current.value="";if(camera.current)camera.current.value="";}
 async function choose(input:HTMLInputElement){
  const selected=input.files?.[0];input.value="";if(!selected)return;
  await selectPhoto(selected);
 }
 async function selectPhoto(selected:File){
  const version=++selection.current;setPhase("preparing");setMessage("");setFailed(false);clear();
  try{const prepared=await preparePhoto(selected,profile,purpose==='student_photo'?'cover':'contain');if(version===selection.current){setFile(prepared);setPreview(URL.createObjectURL(prepared));}}
  catch(error){if(version===selection.current){setFailed(true);setMessage(error instanceof Error&&error.message==="photo_heic"?tr(locale,"Este navegador no puede abrir esta foto HEIC. Haz una foto con la cámara o selecciona una copia JPEG.","This browser cannot open this HEIC photo. Take a camera photo or select a JPEG copy.","Este navegador não consegue abrir esta fotografia HEIC. Tire uma fotografia com a câmara ou selecione uma cópia JPEG."):tr(locale,"No se ha podido guardar. Selecciona una foto JPEG, PNG o WebP válida de hasta 30 MB.","Could not save the file. Select a valid JPEG, PNG or WebP photo up to 30 MB.","Não foi possível guardar. Selecione uma fotografia JPEG, PNG ou WebP válida até 30 MB."));}}
  finally{if(version===selection.current)setPhase("idle");}
 }
 async function upload(){
  if(!file||sending.current)return;
  if(!navigator.onLine){setFailed(true);setMessage(tr(locale,"Sin conexión. La foto sigue seleccionada. Vuelve a intentarlo cuando tengas conexión.","Offline. Your photo is still selected. Try again when connected.","Sem ligação. A fotografia continua selecionada. Tente novamente quando tiver ligação."));return;}
  sending.current=true;setFailed(false);setMessage("");setPhase(finalizeId.current?"finalizing":"uploading");
  controller.current=new AbortController();const signal=controller.current.signal;
  const timeout=window.setTimeout(()=>controller.current?.abort(),90000);
  try{
   if(!finalizeId.current){
    const reservation=await fetch("/api/files/reserve",{method:"POST",signal,headers:{"Content-Type":"application/json"},body:JSON.stringify({organization_id:organizationId,location_id:locationId,session_id:sessionId,student_id:studentId,purpose,size:file.size})});
    if(!reservation.ok)throw new Error("reserve");const {id:objectId,uploadUrl}=await reservation.json();
    const response=await fetch(uploadUrl,{method:"PUT",signal,headers:{"Content-Type":"application/octet-stream"},body:file});if(!response.ok)throw new Error("upload");
    // A lost finalization response must retry the same object, never duplicate it.
    finalizeId.current=objectId;
   }
   setPhase("finalizing");
   const finalized=await fetch(`/api/files/${finalizeId.current}/finalize`,{method:"POST",signal});
   if(!finalized.ok){
    if(finalized.status===410||finalized.status===422)finalizeId.current=null;
    throw new Error(finalized.status===409?"file_busy":finalized.status===422?"invalid_image":"finalize");
   }
   clear();setMessage(purpose==="team_logo"?tr(locale,"Logo guardado","Logo saved","Logótipo guardado"):tr(locale,"Foto guardada","Photo saved","Fotografia guardada"));router.refresh();window.dispatchEvent(new Event("gymindex:class-updated"));
  }catch(error){setFailed(true);setMessage(error instanceof Error&&error.message==="file_busy"?tr(locale,"La foto aún se está guardando. Espera un momento y vuelve a intentarlo.","Your photo is still being saved. Wait a moment and try again.","A fotografia ainda está a ser guardada. Aguarde um momento e tente novamente."):error instanceof Error&&error.message==="invalid_image"?tr(locale,"No se ha podido validar esta foto. Selecciona otra imagen e inténtalo de nuevo.","This photo could not be validated. Select another image and try again.","Não foi possível validar esta fotografia. Selecione outra imagem e tente novamente."):tr(locale,"No se ha podido confirmar el guardado. La foto sigue seleccionada. Comprueba tu conexión y vuelve a intentarlo.","Could not confirm the save. Your photo is still selected. Check your connection and try again.","Não foi possível confirmar que foi guardada. A fotografia continua selecionada. Verifique a ligação e tente novamente."));}
  finally{window.clearTimeout(timeout);sending.current=false;setPhase("idle");controller.current=null;}
 }
 const progress=phase==="preparing"?tr(locale,"Preparando foto…","Preparing photo…","A preparar fotografia…"):phase==="finalizing"?tr(locale,"Guardando foto…","Saving photo…","A guardar fotografia…"):tr(locale,"Enviando foto…","Uploading photo…","A enviar fotografia…");
 return <form className={`app-form photo-upload ${profile?"profile-upload":""}`} aria-busy={busy} onSubmit={event=>{event.preventDefault();void upload();}}>
  <fieldset disabled={!ready||busy}><div className="photo-picker-actions">
   {picker&&<button type="button" className="student-photo-trigger" aria-label={picker.label} title={picker.label} onClick={()=>gallery.current?.click()}>{picker.content}</button>}
   {["class_photo","student_photo"].includes(purpose)&&<button type="button" className={`button ${picker?'button-outline':'button-blue'}`} onClick={()=>setCameraOpen(true)}><Camera size={19}/>{tr(locale,"Usar cámara","Use camera","Usar câmara")}</button>}
   {!picker&&<button type="button" className="button button-outline" onClick={()=>gallery.current?.click()}><ImagePlus size={19}/>{tr(locale,"Elegir de la galería","Choose from gallery","Escolher da galeria")}</button>}
  </div>
  <input ref={gallery} type="file" name="file" hidden aria-label={tr(locale,"Imagen privada","Private image","Imagem privada")} accept="image/jpeg,image/png,image/webp,image/heic,image/heif" onChange={event=>void choose(event.currentTarget)}/>
  <input ref={camera} type="file" hidden aria-label={tr(locale,"Foto desde la cámara","Photo from camera","Fotografia da câmara")} accept="image/*" capture="environment" onChange={event=>void choose(event.currentTarget)}/>
  {(!picker||picker.description)&&<small>{picker?.description||tr(locale,"Solo se enviará la foto que elijas y confirmes. Las fotos grandes se ajustan antes de subirlas.","Only the photo you select and confirm will be sent. Large photos are resized before uploading.","Só será enviada a fotografia que escolher e confirmar. As fotografias grandes são ajustadas antes do envio.")}</small>}
  {file&&preview&&<figure className="photo-selection"><Image src={preview} alt={tr(locale,"Foto seleccionada, aún sin guardar","Selected photo, not saved yet","Fotografia selecionada, ainda não guardada")} width={640} height={400} unoptimized/><figcaption><span>{tr(locale,"Lista para enviar","Ready to upload","Pronta para enviar")} ({new Intl.NumberFormat(locale,{maximumFractionDigits:1}).format(file.size/(profile?1024:1024*1024))} {profile?"KB":"MB"})</span><button type="button" onClick={clear} aria-label={tr(locale,"Quitar foto","Remove photo","Remover fotografia")}><X size={20}/></button></figcaption></figure>}
  {file&&<button type="submit" className="button button-blue" aria-describedby={message?`${id}-message`:undefined}>{busy?progress:purpose==="team_logo"?tr(locale,"Guardar logo","Save logo","Guardar logótipo"):profile?tr(locale,"Guardar foto de perfil","Save profile photo","Guardar fotografia de perfil"):tr(locale,"Subir imagen","Upload image","Carregar imagem")}</button>}
  </fieldset>
  {busy&&<p role="status" className="photo-progress">{progress}</p>}
  {!busy&&message&&<p id={`${id}-message`} role="status" className={`form-message ${failed?"error":"success"}`}>{!failed&&<Check size={16}/>} {message}</p>}
  {cameraOpen&&<CameraCapture locale={locale} onClose={()=>setCameraOpen(false)} onCapture={photo=>{setCameraOpen(false);void selectPhoto(photo);}} onFallback={()=>{setCameraOpen(false);camera.current?.click();}}/>}
 </form>;
}
