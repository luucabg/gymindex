'use client';
import {useEffect,useId,useState} from 'react';
import {privateCopy,tr} from '@/content/private-app';
import type {Locale} from '@/content/public-site';
import type {Location} from '@/modules/core/data';
export function StockBuyerFields({locale,locations,value}:{locale:Locale;locations:Location[];value?:string}){
 const [location,setLocation]=useState(locations.some(l=>l.id===value)?value!:locations.length===1?locations[0].id:''),[mode,setMode]=useState(''),[q,setQ]=useState(''),[student,setStudent]=useState(''),[retry,setRetry]=useState(0);
 const [result,setResult]=useState<{items:{id:string;name:string}[];more:boolean}|null>(null),[error,setError]=useState(false),hint=useId();
 useEffect(()=>{
  if(!location||mode!=='student')return;
  const controller=new AbortController();
  const timer=setTimeout(async()=>{try{
   const response=await fetch('/api/stock-buyers?'+new URLSearchParams({location,q}),{signal:controller.signal,cache:'no-store'});
   if(!response.ok)throw Error('load_failed');setResult(await response.json());setError(false);
  }catch{if(!controller.signal.aborted)setError(true);}},250);
  return()=>{clearTimeout(timer);controller.abort();};
 },[location,q,mode,retry]);
 const reset=()=>{setStudent('');setResult(null);setError(false);};
 return <><label>{privateCopy[locale].location}<select name="location_id" value={location} required onChange={e=>{setLocation(e.target.value);reset();}}><option value="" disabled>{tr(locale,'Elige una sede','Choose a location','Escolha um local')}</option>{locations.map(l=><option key={l.id} value={l.id}>{l.name}</option>)}</select></label>
 <label>{tr(locale,'¿Para quién es la reserva?','Who is the reservation for?','Para quem é a reserva?')}<select name="buyer_mode" value={mode} required onChange={e=>{setMode(e.target.value);reset();}}><option value="" disabled>{tr(locale,'Elige el comprador','Choose the buyer','Escolha o comprador')}</option><option value="student">{tr(locale,'Un alumno de esta sede','A student at this location','Um aluno deste local')}</option><option value="walk_in">{tr(locale,'Venta sin ficha de alumno','Sale without a student record','Venda sem ficha de aluno')}</option></select></label>
 {mode==='student'&&<><label>{tr(locale,'Buscar comprador','Find buyer','Procurar comprador')}<input type="search" value={q} maxLength={80} disabled={!location} onChange={e=>{setQ(e.target.value);reset();}}/></label><label>{tr(locale,'Alumno comprador','Student buyer','Aluno comprador')}<select name="student_id" required value={student} onChange={e=>setStudent(e.target.value)} aria-describedby={hint}><option value="" disabled>{tr(locale,'Selecciona al alumno','Select the student','Selecione o aluno')}</option>{result?.items.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select></label><div id={hint} aria-live="polite">{!location?tr(locale,'Elige primero una sede.','Choose a location first.','Escolha primeiro um local.'):error?<><p>{tr(locale,'No se ha podido cargar la lista. La reserva no se ha guardado.','The list could not be loaded. The reservation has not been saved.','Não foi possível carregar a lista. A reserva não foi guardada.')}</p><button className="button button-outline" type="button" onClick={()=>{reset();setRetry(retry+1);}}>{tr(locale,'Reintentar','Retry','Tentar novamente')}</button></>:!result?tr(locale,'Buscando alumnos…','Finding students…','A procurar alunos…'):result.more?tr(locale,'Hay más resultados. Escribe el nombre para concretar.','More results are available. Enter the name to narrow your search.','Existem mais resultados. Escreva o nome para restringir a pesquisa.'):!result.items.length?tr(locale,'No hay alumnos que coincidan en esta sede.','No matching students at this location.','Não existem alunos correspondentes neste local.'):null}</div></>}
 </>;
}
