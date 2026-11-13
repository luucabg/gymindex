"use client";

import {useEffect,useRef,useState} from "react";
import {Check,RotateCcw,ScanFace} from "lucide-react";
import {photoAttendance} from "@/content/photo-attendance";
import type {Locale} from "@/content/public-site";

const roster=["Aina Lago","Marta Serra","Noor Costa","Leo Vidal"];
const initial=["Aina Lago","",""];
const faces=[{x:19.5,y:27.5},{x:49.4,y:21.3},{x:71.5,y:32}];
const ignored="ignore";

export function PhotoDemo({locale}:{locale:Locale}){
  const t=photoAttendance[locale];
  const [stage,setStage]=useState<"idle"|"review"|"complete">("idle");
  const [assignments,setAssignments]=useState(initial);
  const [manual,setManual]=useState("");
  const focus=useRef<HTMLDivElement>(null);
  const startButton=useRef<HTMLButtonElement>(null);
  const moved=useRef(false);
  const present=[...assignments,manual].filter(name=>name&&name!==ignored);
  const duplicate=new Set(present).size!==present.length;

  useEffect(()=>{
    if(!moved.current)return;
    if(stage==="idle")startButton.current?.focus();
    else focus.current?.focus();
  },[stage]);

  function reset(){
    setAssignments(initial);
    setManual("");
    setStage("idle");
  }

  return <section className="photo-demo capture-demo" data-stage={stage} aria-label={t.demo}>
    <div className="capture-scene">
      {/* Use the existing pre-sized example to avoid on-demand image transformations. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/images/class-team.webp" alt={t.demoPhotoAlt} width={1672} height={941} loading="lazy" decoding="async"/>
      <span className="simulation-label">{t.demo}</span>
      {stage==="review"&&faces.map(({x,y},index)=><span key={x} className="demo-face" style={{left:`${x}%`,top:`${y}%`}} aria-hidden="true"><span className="demo-face-index">{index+1}</span></span>)}
    </div>
    <div className="capture-result-area">
      {stage==="idle"?<div className="photo-demo-start">
        <p>{t.exampleClass}</p>
        <button ref={startButton} className="button button-blue" type="button" onClick={()=>{moved.current=true;setStage("review");}}>
          <ScanFace size={17} aria-hidden/>{t.start}
        </button>
      </div>:stage==="review"?<>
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
        <div className="capture-result-heading photo-demo-success" tabIndex={-1} ref={focus} role="status"><Check size={17} aria-hidden/><strong>{t.complete}</strong></div>
        {present.length>0?<>
          <ul className="photo-demo-present">{present.map(name=><li key={name}>{name}</li>)}</ul>
          <p className="photo-demo-caption">{t.unmarked}</p>
        </>:<p className="photo-demo-caption">{t.noPresent}</p>}
        <button className="button button-outline" type="button" onClick={reset}><RotateCcw size={15} aria-hidden/>{t.retry}</button>
      </>}
    </div>
  </section>;
}
