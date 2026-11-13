"use client";

import {useCallback,useEffect,useId,useImperativeHandle,useRef,useState,type CSSProperties,type Ref} from "react";
import {useReducedMotion} from "motion/react";
import {Check,RotateCcw,ScanFace} from "lucide-react";
import {photoAttendance} from "@/content/photo-attendance";
import type {Locale} from "@/content/public-site";

const roster=["Aina Lago","Marta Serra","Noor Costa","Leo Vidal"];
const initial=["Aina Lago","",""];
const faces=[{x:19.5,y:27.5},{x:49.4,y:21.3},{x:71.5,y:32}];
const ignored="ignore";
const timing={capture:960,scan:840};
type Stage="idle"|"loading"|"capture"|"scan"|"review"|"complete";
export type PhotoDemoHandle={start:()=>void};

export function PhotoDemo({locale,ref}:{locale:Locale;ref:Ref<PhotoDemoHandle>}){
  const t=photoAttendance[locale];
  const reduce=useReducedMotion();
  const [stage,setStage]=useState<Stage>("idle");
  const [assignments,setAssignments]=useState(initial);
  const [manual,setManual]=useState("");
  const [photoError,setPhotoError]=useState(false);
  const [photoAttempt,setPhotoAttempt]=useState(0);
  const photo=useRef<HTMLImageElement>(null);
  const scene=useRef<HTMLDivElement>(null);
  const focus=useRef<HTMLDivElement>(null);
  const startButton=useRef<HTMLButtonElement>(null);
  const moveFocus=useRef(false);
  const busy=stage==="loading"||stage==="capture"||stage==="scan";
  const progress=stage==="loading"?t.loading:stage==="capture"?t.capturing:stage==="scan"?t.scanning:"";
  const present=[...assignments,manual].filter(name=>name&&name!==ignored);
  const duplicate=new Set(present).size!==present.length;

  const start=useCallback(()=>{
    if(startButton.current){
      startButton.current.focus({preventScroll:true});
    }else{
      focus.current?.focus();
    }
    if(stage!=="idle")return;
    if(photoError){
      setPhotoError(false);
      setPhotoAttempt(attempt=>attempt+1);
    }
    setStage("loading");
  },[photoError,stage]);
  useImperativeHandle(ref,()=>({start}),[start]);

  useEffect(()=>{
    if(stage!=="loading")return;
    let current=true;
    photo.current?.decode().then(()=>{
      if(!current)return;
      const skipMotion=Boolean(reduce)||window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      moveFocus.current=skipMotion&&document.activeElement===startButton.current;
      setStage(skipMotion?"review":"capture");
    },()=>{
      if(!current)return;
      setPhotoError(true);
      setStage("idle");
    });
    return ()=>{current=false;};
  },[reduce,stage]);

  useEffect(()=>{
    if(stage!=="capture"&&stage!=="scan")return;
    const next=stage==="capture"&&!reduce?"scan":"review";
    const timer=window.setTimeout(()=>{
      if(next==="review")moveFocus.current=document.activeElement===startButton.current;
      setStage(next);
    },reduce?0:timing[stage]);
    return ()=>window.clearTimeout(timer);
  },[reduce,stage]);

  useEffect(()=>{
    if(!moveFocus.current)return;
    moveFocus.current=false;
    if(stage==="idle")startButton.current?.focus();
    else focus.current?.focus();
  },[stage]);

  function reset(){
    moveFocus.current=true;
    setAssignments(initial);
    setManual("");
    setStage("idle");
  }

  return <section className="photo-demo capture-demo" data-stage={stage} aria-label={t.demo}>
    <div className="capture-scene" ref={scene} style={{"--capture-duration":`${timing.capture}ms`,"--scan-duration":`${timing.scan}ms`} as CSSProperties}>
      {/* Use the existing pre-sized example to avoid on-demand image transformations. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img key={photoAttempt} ref={photo} src="/images/class-team.webp" alt={t.demoPhotoAlt} width={1672} height={941} loading={stage==="loading"?"eager":"lazy"} decoding="async"/>
      <span className="simulation-label">{t.demo}</span>
      {stage==="capture"&&<div className="capture-phone" aria-hidden="true"><PhoneSilhouette/></div>}
      {stage==="scan"&&<span className="capture-scan" aria-hidden="true"/>}
      {(stage==="scan"||stage==="review")&&faces.map(({x,y},index)=><span key={x} className="demo-face" style={{left:`${x}%`,top:`${y}%`,animationDelay:`${Math.round(timing.scan*x/100)}ms`}} aria-hidden="true"><span className="demo-face-index">{index+1}</span></span>)}
    </div>
    <div className="capture-result-area">
      <span className="sr-only" aria-live="polite" aria-atomic="true">{progress}</span>
      {stage==="idle"||busy?<div className="photo-demo-start">
        <p>{t.exampleClass}</p>
        <button ref={startButton} className="button button-blue" type="button" aria-disabled={busy||undefined} onClick={()=>{
          if(busy)return;
          scene.current?.scrollIntoView({block:"nearest",behavior:"instant"});
          start();
        }}>
          <ScanFace size={17} aria-hidden/>{progress||t.start}
        </button>
        {photoError&&<p className="photo-demo-error" role="alert">{t.photoError}</p>}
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
          <button className="button button-dark" type="button" disabled={duplicate||assignments.includes("")} onClick={()=>{moveFocus.current=true;setStage("complete");}}>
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

function PhoneSilhouette(){
  const mask=useId();
  return <svg viewBox="0 0 600 365" fill="none" aria-hidden="true">
    <defs><mask id={mask}><rect width="600" height="365" fill="white"/><rect x="117" y="56" width="347" height="182" rx="13" fill="black"/></mask></defs>
    <rect x="94" y="36" width="397" height="222" rx="26" fill="#17232b" stroke="#dce5e8" strokeWidth="2" mask={`url(#${mask})`}/>
    <path d="M434 365L421 311C411 291 402 274 396 252L382 223C377 210 383 198 394 198C402 198 406 205 411 214L423 233L424 152C424 141 430 133 439 135C448 136 449 144 449 153L449 191C452 181 460 178 467 182C473 185 474 194 474 200C478 189 487 189 493 194C498 198 499 208 500 217C505 210 515 214 520 220C529 235 529 260 526 281L521 309L545 365Z" fill="#34454f" stroke="#bac6cd" strokeWidth="2"/>
    <path d="M58 365L81 307C82 285 89 263 103 247L131 219C140 211 151 214 152 223C154 231 144 241 135 250L129 260L168 251C181 248 190 253 190 263C190 271 181 278 166 282L142 290C140 306 132 320 121 329L112 365Z" fill="#34454f" stroke="#bac6cd" strokeWidth="2"/>
    <rect x="117" y="56" width="347" height="182" rx="13" stroke="#ffffff" strokeOpacity=".55" strokeWidth="1.5"/>
    <circle className="capture-shutter" cx="477" cy="147" r="7" stroke="white" strokeWidth="2"/>
    <path d="M137 92V75H154M427 75H444V92M137 202V219H154M427 219H444V202" stroke="white" strokeWidth="2" strokeLinecap="round"/>
  </svg>;
}
