"use client";

import {useEffect,useRef,useState} from "react";
import {Camera,Check,RotateCcw} from "lucide-react";
import {photoAttendance} from "@/content/photo-attendance";
import type {Locale} from "@/content/public-site";

const roster=["Aina Lago","Marta Serra","Noor Costa","Leo Vidal"];
const initial=["Aina Lago","",""];
const faces=[{x:20,y:43},{x:50,y:34},{x:80,y:43}];
const ignored="ignore";

export function PhotoDemo({locale}:{locale:Locale}){
  const t=photoAttendance[locale];
  const [stage,setStage]=useState<"idle"|"review"|"complete">("idle");
  const [classSelected,setClassSelected]=useState(false);
  const [assignments,setAssignments]=useState(initial);
  const [manual,setManual]=useState("");
  const focus=useRef<HTMLDivElement>(null);
  const selectClass=useRef<HTMLSelectElement>(null);
  const moved=useRef(false);
  const present=[...assignments,manual].filter(name=>name&&name!==ignored);
  const duplicate=new Set(present).size!==present.length;

  useEffect(()=>{
    if(!moved.current)return;
    if(stage==="idle")selectClass.current?.focus({preventScroll:true});
    else focus.current?.focus({preventScroll:true});
  },[stage]);

  function reset(){
    setClassSelected(false);
    setAssignments(initial);
    setManual("");
    setStage("idle");
  }

  return <section className="photo-demo capture-demo photo-demo-v2" data-stage={stage} aria-label={t.demo}>
    <div className="capture-scene">
      <IllustratedClass/>
      <span className="simulation-label">{t.demo}</span>
      {stage!=="idle"&&faces.map(({x,y},index)=><span key={x} className="demo-face-index" style={{left:`${x}%`,top:`${y}%`}} aria-hidden>{index+1}</span>)}
    </div>
    <div className="capture-result-area">
      {stage==="idle"?<>
        <p className="photo-demo-caption">{t.demoNote}</p>
        <label className="photo-demo-select">
          <span>{t.classLabel}</span>
          <select ref={selectClass} value={classSelected?"bjj":""} onChange={event=>setClassSelected(event.target.value==="bjj")}>
            <option value="">{t.choose}</option><option value="bjj">{t.exampleClass}</option>
          </select>
        </label>
        <button className="button button-dark" type="button" disabled={!classSelected} onClick={()=>{moved.current=true;setStage("review");}}>
          <Camera size={17} aria-hidden/>{t.start}
        </button>
      </>:stage==="review"?<>
        <div className="capture-result-heading" tabIndex={-1} ref={focus}><strong>{t.review}</strong><span>{t.exampleClass}</span></div>
        <div className="photo-demo-decisions">
          {assignments.map((value,index)=><label className="photo-demo-select" key={index}>
            <span><b>{index+1}</b> {index===0?t.proposed:index===1?`${t.ambiguous}. Noor Costa`:t.unknown}</span>
            <select value={value} onChange={event=>setAssignments(previous=>previous.map((item,position)=>position===index?event.target.value:item))}>
              <option value="">{t.choose}</option>
              {roster.map(name=><option key={name}>{name}</option>)}
              <option value={ignored}>{t.skip}</option>
            </select>
          </label>)}
          <label className="photo-demo-select">
            <span>{t.manual}</span>
            <select value={manual} onChange={event=>setManual(event.target.value)}>
              <option value="">{t.choose}</option>
              {roster.filter(name=>!assignments.includes(name)||name===manual).map(name=><option key={name}>{name}</option>)}
            </select>
          </label>
        </div>
        {duplicate&&<p className="photo-demo-caption" role="alert">{t.duplicate}</p>}
        <div className="capture-actions">
          <button className="button button-dark" type="button" disabled={duplicate||assignments.includes("")} onClick={()=>setStage("complete")}>
            <Check size={16} aria-hidden/>{t.confirm}
          </button>
          <button className="button button-outline" type="button" onClick={reset}>{t.retry}</button>
        </div>
      </>:<>
        <div className="capture-result-heading" tabIndex={-1} ref={focus} role="status"><span><Check size={17} aria-hidden/>{t.complete}</span></div>
        <ul className="photo-demo-present">{present.map(name=><li key={name}>{name}</li>)}</ul>
        <p className="photo-demo-caption">{t.unmarked}</p>
        <button className="button button-outline" type="button" onClick={reset}><RotateCcw size={15} aria-hidden/>{t.retry}</button>
      </>}
    </div>
  </section>;
}

function IllustratedClass(){
  return <svg className="photo-demo-illustration" viewBox="0 0 480 240" preserveAspectRatio="xMidYMid slice" aria-hidden>
    <rect width="480" height="240" fill="#e6ebfb"/>
    <path d="M0 179h480v61H0z" fill="#c5d1f4"/>
    <path d="M0 179h480M0 210h480M115 240l53-61m198 61-53-61" fill="none" stroke="#f6f8ff" strokeWidth="2"/>
    <path d="M0 67h480M0 68l53 111m374 0 53-111" fill="none" stroke="#d1daf4" strokeWidth="2"/>
    {[{x:96,y:103,color:"#2946cf",head:"#e9b58c"},{x:240,y:82,color:"#303d5c",head:"#a36c4c"},{x:384,y:103,color:"#eef2ff",head:"#d49973"}].map(({x,y,color,head})=><g key={x} transform={`translate(${x},${y})`}>
      <ellipse cx="0" cy="94" rx="49" ry="11" fill="#aebee8"/>
      <path d="M-49 90l10-42 19-13h40l19 13 10 42z" fill={color} stroke="#4e5e91" strokeWidth="2"/>
      <path d="M-21 34 3 62 21 34M3 62l-2 27" fill="none" stroke="#8797c4" strokeWidth="3"/>
      <path d="M-44 78h88" stroke="#e9b668" strokeWidth="7"/>
      <rect x="-18" y="-23" width="36" height="49" rx="16" fill={head}/>
      <path d="M-18-6v-7a18 18 0 0 1 36 0v7c-13 0-19-4-23-8-2 5-6 8-13 8z" fill="#283657"/>
    </g>)}
  </svg>;
}
