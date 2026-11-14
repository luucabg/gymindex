"use client";

import {useCallback,useEffect,useId,useImperativeHandle,useRef,useState,type CSSProperties,type Ref} from "react";
import {Camera,Check,RotateCcw,ScanFace} from "lucide-react";
import {photoAttendance} from "@/content/photo-attendance";
import type {Locale} from "@/content/public-site";
import {usePrefersReducedMotion} from "./use-prefers-reduced-motion";

const roster=["Aina Lago","Marta Serra","Noor Costa","Leo Vidal"];
const initial=["Aina Lago","",""];
const faces=[
  {x:19.5,y:27.5,status:"proposed"},
  {x:49.4,y:21.3,status:"ambiguous"},
  {x:71.5,y:32,status:"unknown"},
];
const ignored="ignore";
const timing={capture:1180,scan:1020};
type Stage="idle"|"loading"|"capture"|"scan"|"review"|"complete";
export type PhotoDemoHandle={start:()=>void};

export function PhotoDemo({locale,ref}:{locale:Locale;ref:Ref<PhotoDemoHandle>}){
  const t=photoAttendance[locale];
  const reduce=usePrefersReducedMotion();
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
      moveFocus.current=reduce&&document.activeElement===startButton.current;
      setStage(reduce?"review":"capture");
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
      {stage==="capture"&&<div className="capture-phone" aria-hidden="true"><CameraViewfinder/></div>}
      {stage==="scan"&&<span className="capture-scan" aria-hidden="true"/>}
      {(stage==="scan"||stage==="review")&&faces.map(({x,y,status},index)=><span key={status} className="demo-face" data-match={status} style={{left:`${x}%`,top:`${y}%`,animationDelay:`${Math.round(timing.scan*x/100)}ms`}} aria-hidden="true">
        <svg viewBox="0 0 42 48" fill="none" preserveAspectRatio="none"><path d="M1 12V1H12M30 1H41V12M41 36V47H30M12 47H1V36" vectorEffect="non-scaling-stroke"/></svg>
        <span className="demo-face-index">{index+1}</span>
      </span>)}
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
          {stage==="scan"?<ScanFace size={17} aria-hidden/>:<Camera size={17} aria-hidden/>}{progress||t.start}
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

function CameraViewfinder(){
  const mask=useId();
  return <svg viewBox="0 0 600 338" fill="none" aria-hidden="true">
    <defs>
      <mask id={mask}>
        <rect width="600" height="338" fill="white"/>
        <rect x="97" y="61" width="406" height="198" rx="12" fill="black"/>
      </mask>
    </defs>
    <g className="capture-viewfinder">
      <rect x="62" y="48" width="480" height="233" rx="28" fill="#10171e" opacity=".45" mask={`url(#${mask})`}/>
      <rect x="64" y="42" width="479" height="236" rx="26" fill="#1b2632" stroke="#7b8b9e" strokeWidth="2" mask={`url(#${mask})`}/>
      <rect x="69" y="47" width="469" height="226" rx="22" stroke="#4e5d6c"/>
      <path d="M155 42h44m15 0h30" stroke="#95a2b0" strokeWidth="3" strokeLinecap="round"/>
      <rect x="97" y="61" width="406" height="198" rx="12" stroke="#d6dfeb" strokeOpacity=".55"/>
      <path d="M110 95V76h20m340 0h20v19M110 225v19h20m340 0h20v-19" stroke="#f8fafc" strokeWidth="2" strokeLinecap="round"/>
      <path d="M232 76v168m136-168v168M110 127h380m-380 66h380" stroke="#f8fafc" strokeOpacity=".24"/>
      <circle cx="82" cy="160" r="4" fill="#0e1924" stroke="#576b83"/>
      <circle cx="522" cy="160" r="13" stroke="#f4f7fa" strokeWidth="1.8"/>
      <circle className="capture-shutter" cx="522" cy="160" r="8.5" fill="#e4edfa"/>
      <rect className="capture-exposure" x="98" y="62" width="404" height="196" rx="11" fill="#fff8e8"/>
      <path d="M42 338l24-59c1-18 8-36 21-50l30-29c8-7 20-6 21 4 1 7-6 16-14 25l-16 19 32-10c11-3 22 1 23 10 1 9-7 14-16 17l-29 9c-4 13-13 29-26 38l-7 26Z" fill="#c59579" stroke="#8b6053" strokeWidth="1.5"/>
      <path d="M84 284c9-4 16-11 19-22m4-14 20-5m-18-33 8 7" stroke="#a57260" strokeWidth="1.4" strokeLinecap="round"/>
      <path d="M38 338l12-36 52 18-7 18Z" fill="#243857" stroke="#172737" strokeWidth="1.5"/>
      <g className="capture-finger">
        <path d="M485 338l9-47c-10-16-18-32-23-47l-11-21c-5-8-2-17 6-20 7-2 14 3 19 10l13 17 4-68c1-10 6-16 14-16 8 1 11 6 11 15l-1 41c5-9 14-10 20-4l3 12c5-6 13-5 17 1l2 11c8-1 14 3 17 12 6 19 1 47-11 68l-1 36Z" fill="#c59579" stroke="#8b6053" strokeWidth="1.5"/>
        <path d="M511 154c4-3 9-2 11 3l-1 9c-4 3-8 2-11-1Zm14 47-2 21m25-12-2 18m20-8-1 14m-69 1c10 6 16 14 19 24" stroke="#a57260" strokeWidth="1.4" strokeLinecap="round"/>
        <path d="M485 338l5-23 86 1 2 22Z" fill="#243857" stroke="#172737" strokeWidth="1.5"/>
      </g>
    </g>
  </svg>;
}
