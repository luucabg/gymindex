"use client";
import { useEffect,useState } from "react";
import Link from "./academy-link";
import {usePathname,useSearchParams} from "next/navigation";
import { Camera } from "lucide-react";
import {tr} from "@/content/private-app";
import type { Locale } from "@/content/public-site";
type Task={id:string;title:string;location_name:string;timezone:string;starts_at:string;remind_at:string;ends_at:string};
export function PhotoReminders({org,base,locale}:{org:string;base:string;locale:Locale}) {
 const location=useSearchParams().get("location")||"";
 const showingPhotos=usePathname().split('/')[5]==='photos';
 const [result,setResult]=useState<{location:string;tasks:Task[]}>({location:"",tasks:[]}),[now,setNow]=useState(0);
 useEffect(()=>{
  if(showingPhotos)return;
  let controller:AbortController|undefined,disposed=false,hidden=false,refreshAgain=false;
  const cancel=()=>controller?.abort();
  const refresh=async()=>{
   if(disposed||hidden||document.visibilityState!=="visible"||!navigator.onLine||(controller&&!controller.signal.aborted))return;
   setNow(Date.now());
   const current=new AbortController();controller=current;
   try{
    const response=await fetch(`/api/schedule/tasks?org=${org}&location=${location}`,{cache:"no-store",signal:current.signal});
    if(response.ok){const tasks=await response.json();if(!disposed&&!current.signal.aborted)setResult({location,tasks});}
    else if(!disposed&&!current.signal.aborted&&(response.status===401||response.status===403))setResult({location,tasks:[]});
   }catch{/* A transient failure does not dismiss unresolved work. */}
   finally{if(controller===current){controller=undefined;if(refreshAgain){refreshAgain=false;void refresh();}}}
  };
  const updated=()=>{if(controller&&!controller.signal.aborted)refreshAgain=true;else void refresh();};
  const visibility=()=>{if(document.visibilityState==="visible")void refresh();else cancel();};
  const hide=()=>{hidden=true;cancel();};
  const show=()=>{hidden=false;void refresh();};
  void refresh();const timer=setInterval(refresh,60000);
  const clock=setInterval(()=>{if(document.visibilityState==="visible")setNow(Date.now());},15000);
  document.addEventListener("visibilitychange",visibility);
  window.addEventListener("offline",cancel);
  window.addEventListener("online",refresh);
  window.addEventListener("pagehide",hide);
  window.addEventListener("pageshow",show);
  window.addEventListener("gymindex:class-updated",updated);
  return()=>{disposed=true;clearInterval(timer);clearInterval(clock);cancel();document.removeEventListener("visibilitychange",visibility);window.removeEventListener("offline",cancel);window.removeEventListener("online",refresh);window.removeEventListener("pagehide",hide);window.removeEventListener("pageshow",show);window.removeEventListener("gymindex:class-updated",updated);};
 },[org,location,showingPhotos]);
 const due=result.location===location?result.tasks.filter(t=>new Date(t.remind_at).getTime()<=now):[];
 if(showingPhotos||!due.length)return null;
 return <aside className="photo-reminder" aria-label={tr(locale,"Fotos pendientes","Pending photos","Fotografias pendentes")}><Camera size={20}/><div><p role="status">{tr(locale,"Tienes clases pendientes de foto","You have classes awaiting a photo","Tem aulas com fotografia pendente")} ({due.length})</p><ul>{due.slice(0,3).map(t=><li key={t.id}><Link href={`${base}/photos?session=${t.id}`}>{t.title}</Link><span>{t.location_name} / {new Intl.DateTimeFormat(locale,{weekday:"short",hour:"2-digit",minute:"2-digit",timeZone:t.timezone}).format(new Date(t.starts_at))} / {new Date(t.ends_at).getTime()<now?tr(locale,"Clase terminada","Class ended","Aula terminada"):tr(locale,"Prepara la foto","Get ready for the photo","Prepare a fotografia")}</span></li>)}</ul>{due.length>3&&<Link href={`${base}/photos`}>{tr(locale,"Ver pendientes","View pending","Ver pendentes")}</Link>}</div></aside>;
}
