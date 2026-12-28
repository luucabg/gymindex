"use client";
import {containDialogFocus} from './dialog-focus';
import {useEffect,useRef,useState} from "react";
import {Camera,X} from "lucide-react";
import {tr} from "@/content/private-app";
import type {Locale} from "@/content/public-site";

/** Captures in memory. No download, gallery write, or upload occurs here. */
export function CameraCapture({locale,onCapture,onClose,onFallback,title}:{locale:Locale;title?:string;onCapture:(file:File)=>void;onClose:()=>void;onFallback?:()=>void}){
 const dialog=useRef<HTMLDialogElement>(null),video=useRef<HTMLVideoElement>(null),stream=useRef<MediaStream|null>(null),active=useRef(true);
 const [ready,setReady]=useState(false),[failed,setFailed]=useState(false),[taking,setTaking]=useState(false);
 const close=useRef(onClose);
 useEffect(()=>{close.current=onClose;},[onClose]);
 useEffect(()=>{
  let disposed=false;
  active.current=true;
  dialog.current?.showModal();
  const stop=()=>{stream.current?.getTracks().forEach(track=>track.stop());stream.current=null;};
  const hidden=()=>{if(document.hidden){stop();close.current();}};
  document.addEventListener("visibilitychange",hidden);
  void (async()=>{
   try{
    if(!navigator.mediaDevices?.getUserMedia)throw new Error("camera_unavailable");
    const media=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:"environment"},width:{ideal:1920},height:{ideal:1080}},audio:false});
    if(disposed){media.getTracks().forEach(track=>track.stop());return;}
    stream.current=media;
    if(video.current){video.current.srcObject=media;await video.current.play();}
   }catch{if(!disposed)setFailed(true);}
  })();
  return()=>{disposed=true;active.current=false;stop();document.removeEventListener("visibilitychange",hidden);};
 },[]);
 function capture(){
  const source=video.current;if(!source?.videoWidth||taking)return;
  setTaking(true);
  const canvas=document.createElement("canvas");canvas.width=source.videoWidth;canvas.height=source.videoHeight;
  const ctx=canvas.getContext("2d");if(!ctx){setFailed(true);setTaking(false);return;}ctx.drawImage(source,0,0);
  canvas.toBlob(blob=>{if(!active.current)return;if(blob){onCapture(new File([blob],"class-photo.jpg",{type:"image/jpeg"}));}else{setFailed(true);setTaking(false);}},"image/jpeg",.9);
 }
 return <dialog ref={dialog} onKeyDown={containDialogFocus} className="camera-dialog" aria-labelledby="camera-title" onCancel={onClose} onClick={event=>{if(event.target===event.currentTarget)onClose();}}>
  <div className="camera-header"><h2 id="camera-title">{title??tr(locale,"Foto de la clase","Class photo","Fotografia da aula")}</h2><button type="button" onClick={onClose} aria-label={tr(locale,"Cerrar cámara","Close camera","Fechar câmara")}><X/></button></div>
  <video ref={video} autoPlay muted playsInline onLoadedData={()=>setReady(true)} aria-label={tr(locale,"Vista de la cámara","Camera view","Vista da câmara")}/>
  {failed?<p role="alert">{!onFallback?tr(locale,"Revisa el permiso de cámara del navegador y vuelve a intentarlo.","Check the browser camera permission and try again.","Verifique a permissão da câmara no navegador e tente novamente."):tr(locale,"No hemos podido abrir la cámara. Revisa el permiso del navegador o utiliza la cámara del dispositivo.","Could not open the camera. Check browser permissions or use the device camera.","Não foi possível abrir a câmara. Verifique a permissão do navegador ou use a câmara do dispositivo.")}</p>:<p>{tr(locale,"Revisa quién aparece antes de confirmar. No incluyas a personas que no hayan autorizado esta foto.","Check who appears before confirming. Do not include people who have not authorised this photograph.","Verifique quem aparece antes de confirmar. Não inclua pessoas que não tenham autorizado esta fotografia.")}</p>}
  <div className="photo-picker-actions">
   {!failed&&<button type="button" className="button button-blue" disabled={!ready||taking} onClick={capture}><Camera size={19}/>{tr(locale,"Tomar foto","Take photo","Tirar fotografia")}</button>}
   {failed&&<button type="button" className="button button-outline" onClick={onFallback??onClose}>{onFallback?tr(locale,"Usar cámara del dispositivo","Use device camera","Usar câmara do dispositivo"):tr(locale,"Volver","Go back","Voltar")}</button>}
  </div>
  <small>{tr(locale,"La foto se prepara aquí, sin añadirla a tu galería. Solo se enviará cuando la confirmes.","The photo is prepared here without adding it to your gallery. It is only uploaded after confirmation.","A fotografia é preparada aqui, sem ser adicionada à galeria. Só é enviada após confirmação.")}</small>
 </dialog>;
}
