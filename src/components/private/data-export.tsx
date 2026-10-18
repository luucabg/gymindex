'use client';
import {useState} from 'react';
import {tr} from '@/content/private-app';
import type {Locale} from '@/content/public-site';
import {csvCell} from '@/lib/payments/money';

export function DataExport({org,locale}:{org:string;locale:Locale}){
 const [busy,setBusy]=useState(false),[message,setMessage]=useState(''),[failed,setFailed]=useState(false);
 async function download(studentsOnly:boolean){
  setBusy(true);setFailed(false);setMessage(tr(locale,'Preparando tu copia…','Preparing your copy…','A preparar a sua cópia…'));
  try{
   const get=async(table?:string,offset=0)=>{const params=new URLSearchParams({org,offset:String(offset)});if(table)params.set('table',table);const r=await fetch('/api/organization-export?'+params,{cache:'no-store'});if(!r.ok)throw new Error();return r.json();};
   const manifest=await get() as {tables:string[]},data:Record<string,Record<string,unknown>[]>={};
   const tables=studentsOnly?['students']:manifest.tables;
   for(const [index,table] of tables.entries()){
    data[table]=[];let offset=0;
    while(true){const page=await get(table,offset) as Record<string,unknown>[];data[table].push(...page);offset+=page.length;if(page.length<500)break;}
    setMessage(tr(locale,`Preparando tu copia: ${index+1} de ${tables.length}.`,`Preparing your copy: ${index+1} of ${tables.length}.`,`A preparar a sua cópia: ${index+1} de ${tables.length}.`));
   }
   // A failed page never produces a partial download.
   const columns=['id','location_id','name','discipline','grade','active'];
   const content=studentsOnly?'\ufeff'+[columns,...data.students.map(row=>columns.map(key=>String(row[key]??'')))].map(row=>row.map(csvCell).join(',')).join('\r\n'):JSON.stringify({...manifest,data,complete:true},null,2);
   const url=URL.createObjectURL(new Blob([content],{type:studentsOnly?'text/csv;charset=utf-8':'application/json'})),link=document.createElement('a');
   link.href=url;link.download=studentsOnly?'gymindex-alumnos.csv':'gymindex-datos.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),60000);
   setMessage(tr(locale,'Copia descargada. Guárdala en un lugar privado.','Copy downloaded. Keep it in a private place.','Cópia descarregada. Guarde-a num local privado.'));
  }catch{setFailed(true);setMessage(tr(locale,'No se ha completado la exportación. Vuelve a intentarlo; tus datos siguen guardados.','Export could not finish. Try again; your data is still saved.','Não foi possível concluir a exportação. Tente novamente; os seus dados continuam guardados.'));}
  finally{setBusy(false);}
 }
 return <section id="data-export"><h2>{tr(locale,'Descargar tus datos','Download your data','Descarregar os seus dados')}</h2><p>{tr(locale,'Disponible también cuando termina la prueba. La copia completa incluye los registros de todas las sedes, en formato JSON. Las fotos y los adjuntos no se incluyen.','Available after the trial too. The full copy includes records from all locations in JSON format. Photos and attachments are not included.','Disponível também após o teste. A cópia completa inclui os registos de todos os locais em formato JSON. As fotografias e os anexos não estão incluídos.')}</p><div className="app-tab-links"><button className="button button-outline" disabled={busy} onClick={()=>void download(true)}>{tr(locale,'Alumnos en CSV','Students as CSV','Alunos em CSV')}</button><button className="button button-outline" disabled={busy} onClick={()=>void download(false)}>{tr(locale,'Todos los registros','All records','Todos os registos')}</button></div>{message&&<p role={failed?'alert':'status'} className="field-hint">{message}</p>}</section>;
}
