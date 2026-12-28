"use client";

import {useEffect,useMemo,useRef,useState,useSyncExternalStore,type ReactNode} from "react";
import {Check,Search} from "lucide-react";
import type {Locale} from "@/content/public-site";
import {privateCopy,tr} from "@/content/private-app";
import {coreAction} from "@/modules/core/actions";
import {ActionForm,type FormState} from "./action-form";
import {attendanceChanges,attendanceDraftKey,parseAttendanceDraft,readAttendanceDraft,subscribeToAttendanceDraft,writeAttendanceDraft,type AttendanceDraft} from "./attendance-draft";
import {useUnsavedChanges} from "./use-unsaved-changes";
import "@/styles/attendance-register.css";

type StudentRow={
  id:string; name:string; active:boolean; grade:string|null;
  present:boolean|undefined; identity:ReactNode; access:ReactNode;
};

const searchKey=(value:string)=>value.normalize("NFD").replace(/\p{Diacritic}/gu,"").toLowerCase().trim();

const emptySnapshot=()=>null;

export function AttendanceRegister({locale,session,organization,user,revision,closed,confirmed,writable,students}:{
  locale:Locale;session:string;organization:string;user:string;revision:number;closed:boolean;confirmed:boolean;writable:boolean;students:StudentRow[];
}){
  const t=privateCopy[locale];
  const [query,setQuery]=useState("");
  const key=attendanceDraftKey(user,organization,session);
  const stored=useSyncExternalStore(subscribeToAttendanceDraft,()=>writable?readAttendanceDraft(key):null,emptySnapshot);
  const restored=useMemo(()=>parseAttendanceDraft(stored),[stored]);
  const [inMemory,setInMemory]=useState<AttendanceDraft|null>();
  const draft=writable?(inMemory===undefined?restored:inMemory):null;
  const startedAt=useRef<number|null>(null);
  const saved=useMemo(()=>new Map(students.map(student=>[student.id,student.present])),[students]);
  // A lost response may already have saved these marks. Compare with the current register.
  const {changes,submittable,missing}=attendanceChanges(draft,saved);
  const changed=missing>0||submittable.length>0;
  const reviewMissing=tr(locale,
    "Hay marcas de alumnos que no aparecen en la lista. Muestra también los alumnos de baja para revisarlas o descarta las marcas ocultas.",
    "Some marks are for students outside this register. Show inactive students to review them or discard the hidden marks.",
    "Há marcações de alunos que não aparecem na lista. Mostre também os alunos inativos para as rever ou descarte as marcações ocultas.");
  const updated=changed&&draft?.revision!==revision;
  const current=(student:StudentRow)=>changes[student.id]??student.present;
  const visible=students.filter(student=>searchKey(student.name).includes(searchKey(query)));
  useUnsavedChanges(changed&&inMemory!==undefined,tr(locale,"Los cambios de la lista se perderán al salir. ¿Salir?","Unsaved attendance changes will be lost. Leave?","As alterações da lista perdem-se ao sair. Sair?"));

  useEffect(()=>{
    if(writable&&restored&&!changed&&stored===readAttendanceDraft(key))writeAttendanceDraft(key,null);
  },[changed,key,restored,stored,writable]);

  function remember(next:AttendanceDraft|null){
    setInMemory(writeAttendanceDraft(key,next)?undefined:next);
  }

  function start(){
    startedAt.current??=performance.now();
  }

  function toggle(student:StudentRow){
    start();
    const next={...changes};
    const present=!current(student);
    if(present===student.present||(!present&&student.present===undefined))delete next[student.id];
    else next[student.id]=present;
    remember(Object.keys(next).length?{revision:draft?.revision??revision,changes:next}:null);
  }

  async function save(previous:FormState,form:FormData){
    if(missing)return {error:reviewMissing};
    const submittedDraft=readAttendanceDraft(key);
    if(startedAt.current!==null)form.set("elapsed_seconds",String(Math.round((performance.now()-startedAt.current)/1000)));
    const result=await coreAction(previous,form);
    if(result.success){
      // The coach may have left and started a newer draft while waiting for this response.
      if(readAttendanceDraft(key)===submittedDraft)writeAttendanceDraft(key,null);
      setInMemory(undefined);
      startedAt.current=null;
    }
    return result;
  }

  return <section id="attendance" className="attendance-register" aria-labelledby="attendance-title">
    <div className="section-toolbar">
      <h2 id="attendance-title">{t.attendance}</h2>
      <span className="status-pill good" role="status">{students.filter(student=>current(student)===true).length} / {students.length}</span>
    </div>
    {confirmed&&!changed&&<p className="field-hint">{tr(locale,"Lista guardada","Register saved","Lista guardada")}</p>}
    {students.length>0&&<label className="attendance-search">
      <span>{tr(locale,"Buscar en la lista","Search the register","Pesquisar na lista")}</span>
      <span><Search size={18} aria-hidden/><input type="search" maxLength={80} value={query} onChange={event=>{start();setQuery(event.target.value);}}/></span>
    </label>}
    <ActionForm action={save} locale={locale} label={updated?tr(locale,"Guardar mis marcas","Save my marks","Guardar as minhas marcações"):closed?tr(locale,"Guardar cambios","Save changes","Guardar alterações"):tr(locale,"Terminar lista","Finish register","Concluir lista")}
      disabled={!writable} submitDisabled={missing>0||(closed&&!changed)} dirty={changed} className="attendance-form">
      <input type="hidden" name="operation" value="attendance-register"/>
      <input type="hidden" name="locale" value={locale}/>
      <input type="hidden" name="organization_id" value={organization}/>
      <input type="hidden" name="session_id" value={session}/>
      <input type="hidden" name="revision" value={revision}/>
      <input type="hidden" name="changes" value={JSON.stringify(submittable)}/>
      {missing>0&&<div className="attendance-draft">
        <p role="alert">{reviewMissing}</p>
        <button type="button" className="button button-outline" onClick={()=>remember(submittable.length?{
          revision:draft?.revision??revision,changes:Object.fromEntries(submittable.map(mark=>[mark.student_id,mark.present]))
        }:null)}>{tr(locale,"Descartar marcas ocultas","Discard hidden marks","Descartar marcações ocultas")}</button>
      </div>}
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
      {writable&&(!closed||changed)&&<p className="field-hint">{tr(locale,
        "Quien quede sin marcar seguirá sin registro.",
        "Unmarked students will remain unrecorded.",
        "Os alunos por marcar continuarão sem registo.")}</p>}
      {changed&&<div className="attendance-draft">
        <p aria-live="polite">{updated?tr(locale,"La lista cambió. Revisa tus marcas antes de guardar.","The register changed. Review your marks before saving.","A lista mudou. Reveja as suas marcações antes de guardar."):tr(locale,"Cambios sin guardar","Unsaved changes","Alterações por guardar")}</p>
        <button className="button button-text" type="button" onClick={()=>remember(null)}>{tr(locale,"Descartar borrador","Discard draft","Descartar rascunho")}</button>
      </div>}
    </ActionForm>
  </section>;
}
