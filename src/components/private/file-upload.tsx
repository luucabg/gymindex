"use client";
import {useState,useRef} from "react";
import {useRouter} from "next/navigation";
import {privateCopy,tr} from "@/content/private-app";
import type {Locale} from "@/content/public-site";
export function FileUpload({locale,organizationId,locationId,sessionId,purpose}:{locale:Locale;organizationId:string;locationId:string;sessionId?:string;purpose:"logo"|"product"|"class_photo"}){
 const [busy,setBusy]=useState(false),[message,setMessage]=useState("");const router=useRouter();const t=privateCopy[locale];
 const fileInput=useRef<HTMLInputElement>(null);
 return <form className="app-form" onSubmit={async event=>{
  event.preventDefault();setBusy(true);setMessage("");const form=event.currentTarget;const file=new FormData(form).get("file");
  try{
   if(!(file instanceof File)||!file.size||file.size>5*1024*1024)throw new Error("size");
   const reservation=await fetch("/api/files/reserve",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({organization_id:organizationId,location_id:locationId,session_id:sessionId,purpose,size:file.size})});
   if(!reservation.ok)throw new Error("reserve");const {id,uploadUrl}=await reservation.json();
   const upload=await fetch(uploadUrl,{method:"PUT",headers:{"Content-Type":"application/octet-stream"},body:file});if(!upload.ok)throw new Error("upload");
   const finalized=await fetch(`/api/files/${id}/finalize`,{method:"POST"});if(!finalized.ok)throw new Error("finalize");
   setMessage(t.saved);form.reset();router.refresh();window.dispatchEvent(new Event("gymindex:class-updated"));
  }catch{setMessage(tr(locale,"No se ha podido guardar. Usa una imagen PNG, JPEG o WebP de menos de 5 MB y comprueba tu conexión antes de volver a intentarlo.","Could not save the file. Use a PNG, JPEG or WebP image under 5 MB and check your connection before trying again.","Não foi possível guardar. Utilize uma imagem PNG, JPEG ou WebP com menos de 5 MB e verifique a sua ligação antes de tentar novamente."));}
  finally{setBusy(false);}
 }}><fieldset disabled={busy}><label>{tr(locale,"Imagen privada","Private image","Imagem privada")}<input ref={fileInput} onChange={()=>fileInput.current?.removeAttribute("capture")} type="file" name="file" accept="image/png,image/jpeg,image/webp" required/></label>{purpose==="class_photo"&&<button type="button" className="button button-outline" onClick={()=>{fileInput.current?.setAttribute("capture","environment");fileInput.current?.click();}}>{tr(locale,"Usar cámara","Use camera","Usar câmara")}</button>}<small>{tr(locale,"PNG, JPEG o WebP. Máximo 5 MB.","PNG, JPEG or WebP. Maximum 5 MB.","PNG, JPEG ou WebP. Máximo 5 MB.")}</small><button className="button button-outline" disabled={busy}>{busy?t.saving:tr(locale,"Subir imagen","Upload image","Carregar imagem")}</button></fieldset>{message&&<p role="status" className="form-message">{message}</p>}</form>;
}
