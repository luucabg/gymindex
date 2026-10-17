"use client";
import { useEffect,useState } from "react";
import Link from "./academy-link";
import {useSearchParams} from "next/navigation";
import { Camera } from "lucide-react";
import {tr} from "@/content/private-app";
import type { Locale } from "@/content/public-site";
type Task={id:string;title:string;location_name:string;timezone:string;starts_at:string;remind_at:string;ends_at:string};
export function PhotoReminders({org,base,locale}:{org:string;base:string;locale:Locale}) {
 const location=useSearchParams().get("location")||"";
 const [result,setResult]=useState<{location:string;tasks:Task[]}>({location:"",tasks:[]}),[now,setNow]=useState(0);
 useEffect(()=>{
  const controller=new AbortController();
  const refresh=async()=>{
   if(document.visibilityState!=="visible")return;
   setNow(Date.now());
   try{const response=await fetch(`/api/schedule/tasks?org=${org}&location=${location}`,{cache:"no-store",signal:controller.signal});if(response.ok)setResult({location,tasks:await response.json()});else if(response.status===401||response.status===403)setResult({location,tasks:[]});}catch{/* A transient failure does not dismiss unresolved work. */}
  };
  void refresh();const timer=setInterval(refresh,60000);
  const clock=setInterval(()=>{if(document.visibilityState==="visible")setNow(Date.now());},15000);
  document.addEventListener("visibilitychange",refresh);
  window.addEventListener("gymindex:class-updated",refresh);
  return()=>{clearInterval(timer);clearInterval(clock);controller.abort();document.removeEventListener("visibilitychange",refresh);window.removeEventListener("gymindex:class-updated",refresh);};
 },[org,location]);
 const due=result.location===location?result.tasks.filter(t=>new Date(t.remind_at).getTime()<=now):[];
 if(!due.length)return null;
 return <aside className="photo-reminder" aria-label={tr(locale,"Fotos pendientes","Pending photos","Fotografias pendentes")}><Camera size={20}/><div><p role="status">{tr(locale,"Tienes clases pendientes de foto","You have classes awaiting a photo","Tem aulas com fotografia pendente")} ({due.length})</p><ul>{due.slice(0,3).map(t=><li key={t.id}><Link href={`${base}/classes/${t.id}`}>{t.title}</Link><span>{t.location_name} / {new Intl.DateTimeFormat(locale,{weekday:"short",hour:"2-digit",minute:"2-digit",timeZone:t.timezone}).format(new Date(t.starts_at))} / {new Date(t.ends_at).getTime()<now?tr(locale,"Clase terminada","Class ended","Aula terminada"):tr(locale,"Prepara la foto","Get ready for the photo","Prepare a fotografia")}</span></li>)}</ul>{due.length>3&&<Link href={`${base}/classes?view=pending`}>{tr(locale,"Ver pendientes","View pending","Ver pendentes")}</Link>}</div></aside>;
}
