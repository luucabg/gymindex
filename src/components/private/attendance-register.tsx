"use client";

import {useRef,useState,type ReactNode} from "react";
import {Check,Search} from "lucide-react";
import type {Locale} from "@/content/public-site";
import {privateCopy,tr} from "@/content/private-app";
import {coreAction} from "@/modules/core/actions";
import {ActionForm,type FormState} from "./action-form";
import "@/styles/attendance-register.css";

type StudentRow={
  id:string; name:string; active:boolean; grade:string|null;
  present:boolean|undefined; identity:ReactNode; access:ReactNode;
};

const searchKey=(value:string)=>value.normalize("NFD").replace(/\p{Diacritic}/gu,"").toLowerCase().trim();

export function AttendanceRegister({locale,session,organization,revision,closed,writable,students}:{
  locale:Locale;session:string;organization:string;revision:number;closed:boolean;writable:boolean;students:StudentRow[];
}){
  const t=privateCopy[locale];
  const [query,setQuery]=useState("");
  const [draft,setDraft]=useState<{revision:number;changes:Record<string,boolean>}|null>(null);
  const startedAt=useRef<number|null>(null);
  const changes=draft?.changes??{};
  const changed=Object.keys(changes).length>0;
  const current=(student:StudentRow)=>changes[student.id]??student.present;
  const visible=students.filter(student=>searchKey(student.name).includes(searchKey(query)));

  function start(){
    startedAt.current??=performance.now();
  }

  function toggle(student:StudentRow){
    start();
    setDraft(previous=>{
      const next={...previous?.changes};
      const present=!(next[student.id]??student.present);
      if(present===student.present||(!present&&student.present===undefined))delete next[student.id];
      else next[student.id]=present;
      return Object.keys(next).length?{revision:previous?.revision??revision,changes:next}:null;
    });
  }

  async function save(previous:FormState,form:FormData){
    if(startedAt.current!==null)form.set("elapsed_seconds",String(Math.round((performance.now()-startedAt.current)/1000)));
    const result=await coreAction(previous,form);
    if(result.success){setDraft(null);startedAt.current=null;}
    return result;
  }

  return <section id="attendance" className="attendance-register" aria-labelledby="attendance-title">
    <div className="section-toolbar">
      <h2 id="attendance-title">{t.attendance}</h2>
      <span className="status-pill good" role="status">{students.filter(student=>current(student)===true).length} / {students.length}</span>
    </div>
    {students.length>0&&<label className="attendance-search">
      <span>{tr(locale,"Buscar en la lista","Search the register","Pesquisar na lista")}</span>
      <span><Search size={18} aria-hidden/><input type="search" maxLength={80} value={query} onChange={event=>{start();setQuery(event.target.value);}}/></span>
    </label>}
    <ActionForm action={save} locale={locale} label={closed?tr(locale,"Guardar cambios","Save changes","Guardar alterações"):tr(locale,"Terminar lista","Finish register","Concluir lista")}
      disabled={!writable} submitDisabled={closed&&!changed} dirty={changed} className="attendance-form">
      <input type="hidden" name="operation" value="attendance-register"/>
      <input type="hidden" name="locale" value={locale}/>
      <input type="hidden" name="organization_id" value={organization}/>
      <input type="hidden" name="session_id" value={session}/>
      <input type="hidden" name="revision" value={draft?.revision??revision}/>
      <input type="hidden" name="changes" value={JSON.stringify(Object.entries(changes).map(([student_id,present])=>({student_id,present})))}/>
      {visible.length>0&&<ul className="attendance-rows">{visible.map(student=>{
        const present=current(student);
        return <li key={student.id}>
          <div className="attendance-identity">{student.identity}
            {(student.grade||!student.active)&&<small>{[student.grade,!student.active?t.inactive:null].filter(Boolean).join(" / ")}</small>}
          </div>
          <div className="attendance-state">
            <span className={`status-pill ${present?"good":""}`}>{present===true?t.present:present===false?t.absent:tr(locale,"Sin marcar","Not marked","Por registar")}</span>
            {student.access}
          </div>
          {writable&&<button className={`button button-outline attendance-toggle${present?" is-present":""}`} type="button" onClick={()=>toggle(student)}>
            {present?<Check size={16} aria-hidden/>:null}
            {present?tr(locale,"Quitar presencia","Clear presence","Retirar presença"):tr(locale,"Marcar presente","Mark present","Marcar presente")}
          </button>}
        </li>;
      })}</ul>}
      {students.length>0&&!visible.length&&<p className="app-notice">{tr(locale,"No hay alumnos con ese nombre.","No students match that name.","Nenhum aluno tem esse nome.")}</p>}
      {writable&&<p className="field-hint">{tr(locale,
        "Quien quede sin marcar seguirá sin registro.",
        "Unmarked students will remain unrecorded.",
        "Os alunos por marcar continuarão sem registo.")}</p>}
    </ActionForm>
  </section>;
}
