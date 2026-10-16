"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { AlertCircle, Camera, Check, RotateCcw, ScanFace } from "lucide-react";
import { copy, type Locale } from "@/content/public-site";
import { formatMoney } from "@/lib/pricing";

// Illustrative names and payment states, unrelated to the people in the supplied image.
const candidates = [
  { name: "Lucas", x: 19.5, y: 27.5, paid: true },
  { name: "Bruno", x: 31.2, y: 27.8, paid: true },
  { name: "Álex", x: 39.4, y: 34.8, paid: false },
  { name: "Diego", x: 49.4, y: 21.3, paid: true },
  { name: "Hugo", x: 61.6, y: 27.6, paid: true },
  { name: "Leo", x: 71.5, y: 32, paid: true },
];
const timing = { capture: 1800, scan: 1900 };
type Stage = "idle" | "capture" | "scan" | "review" | "complete";

export function PhotoDemo({ locale }: { locale: Locale }) {
  const t = copy[locale].recognition;
  const reduce = useReducedMotion();
  const [stage, setStage] = useState<Stage>("idle");
  const [selected, setSelected] = useState(candidates.map(person => person.name));
  const control = useRef<HTMLDivElement>(null);
  const busy = stage === "capture" || stage === "scan";
  const results = stage === "review" || stage === "complete";

  useEffect(() => {
    if (stage !== "capture" && stage !== "scan") return;
    const timer = window.setTimeout(() => setStage(stage === "capture" && !reduce ? "scan" : "review"), reduce ? 0 : timing[stage]);
    return () => window.clearTimeout(timer);
  }, [stage, reduce]);

  useEffect(() => {
    if (stage === "review" || stage === "complete") control.current?.querySelector<HTMLInputElement | HTMLButtonElement>("input:not(:disabled), button:not(:disabled)")?.focus({ preventScroll: true });
  }, [stage]);

  function reset() { setStage("idle"); setSelected(candidates.map(person => person.name)); }

  return <div className="photo-demo capture-demo" data-stage={stage}>
    <div className="capture-scene">
      <Image src="/images/class-team.webp" alt={t.photoAlt} fill sizes="(max-width: 800px) 100vw, 56vw"/>
      <div className="photo-demo-top"><span><Camera size={15}/> BJJ Fundamentals</span><span>17:30</span></div>
      {stage === "capture" && !reduce && <>
        <motion.div className="capture-phone" aria-hidden="true" initial={{ y: 90, opacity: 0, rotate: -5, scale: .9 }} animate={{ y: [90, 0, 0, 90], opacity: [0, 1, 1, 0], rotate: [-5, 0, 0, 4], scale: [.9, 1, 1, .94] }} transition={{ duration: timing.capture / 1000, times: [0, .34, .74, 1], ease: [.22, 1, .36, 1] }}><PhoneSilhouette/></motion.div>
        <motion.div className="capture-flash" aria-hidden="true" initial={{ opacity: 0 }} animate={{ opacity: [0, 0, .7, 0, 0] }} transition={{ duration: timing.capture / 1000, times: [0, .59, .62, .72, 1] }}/>
      </>}
      {stage === "scan" && !reduce && <motion.div className="capture-scan" aria-hidden="true" initial={{ left: "0%", opacity: 0 }} animate={{ left: "100%", opacity: [0, 1, 1, 0] }} transition={{ duration: timing.scan / 1000, ease: "linear" }}/>}
      {(stage === "scan" || results) && candidates.map(person => <motion.div key={person.name} className={`identified-face${person.paid ? "" : " unpaid-face"}${selected.includes(person.name) ? "" : " unselected-face"}`} style={{ left: `${person.x}%`, top: `${person.y}%` }} initial={{ opacity: 0, scale: reduce ? 1 : 1.12 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: reduce ? 0 : .25, delay: stage === "scan" && !reduce ? person.x / 100 * (timing.scan / 1000) : 0 }} aria-hidden="true"><span>{person.name}{!person.paid && <AlertCircle size={11}/>}</span></motion.div>)}
      <span className="simulation-label">{t.example}</span>
    </div>
    <div className="photo-class-context"><span>{t.dateLabel}</span><time dateTime="2026-10-16T17:30">{t.classDate}, 17:30</time></div>
    <div className="capture-result-area" ref={control}>
      {results ? <>
        <div className="capture-result-heading" role="status"><span>{stage === "complete" ? <Check size={17}/> : <ScanFace size={17}/>}<strong>{stage === "complete" ? t.confirmed : `${candidates.length} ${t.identified}`}</strong></span><span>{selected.length} {t.people}</span></div>
        <div className="capture-students" role="group" aria-label={t.review}>
          {candidates.map((person, index) => <motion.label key={person.name} className={`capture-student${person.paid ? "" : " payment-due"}${selected.includes(person.name) ? "" : " student-unselected"}`} initial={{ opacity: 0, y: reduce ? 0 : 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduce ? 0 : .25, delay: reduce ? 0 : index * .045 }}><span className="capture-student-name"><input type="checkbox" aria-label={person.name} checked={selected.includes(person.name)} disabled={stage === "complete"} onChange={() => setSelected(previous => previous.includes(person.name) ? previous.filter(value => value !== person.name) : [...previous, person.name])}/><strong>{person.name}</strong></span><span className="capture-payment">{person.paid ? <Check size={12}/> : <AlertCircle size={12}/>} {person.paid ? t.paid : t.unpaid}</span>{!person.paid && <span className="capture-debt" aria-label={`${t.paymentAmount}: ${formatMoney(6500, locale)}`}>{formatMoney(6500, locale)}</span>}</motion.label>)}
        </div>
      </> : <div className="capture-placeholder"><span className={busy ? "capture-progress-icon" : ""}>{stage === "scan" ? <ScanFace size={26}/> : <Camera size={26}/>}</span><strong role="status">{stage === "capture" ? t.framing : stage === "scan" ? t.scanning : t.captureHint}</strong><div className="capture-progress" aria-hidden="true"><span className={stage !== "idle" ? "is-done" : ""}/><span className={stage === "scan" ? "is-done" : ""}/><span/></div></div>}
      <div className="capture-actions">
        {stage === "idle" ? <button className="button button-dark" type="button" onClick={() => setStage(reduce ? "review" : "capture")}><Camera size={17}/>{t.action}</button> : busy ? <button className="button button-outline" type="button" onClick={reset}><RotateCcw size={15}/>{t.reset}</button> : stage === "review" ? <button className="button button-dark" type="button" disabled={selected.length === 0} onClick={() => setStage("complete")}><Check size={16}/>{t.confirm}</button> : <button className="button button-outline" type="button" onClick={reset}><RotateCcw size={15}/>{t.reset}</button>}
      </div>
    </div>
  </div>;
}

function PhoneSilhouette() {
  return <svg viewBox="0 0 600 365" fill="none" aria-hidden="true">
    <defs><mask id="phone-window"><rect width="600" height="365" fill="white"/><rect x="117" y="56" width="347" height="182" rx="13" fill="black"/></mask></defs>
    <g mask="url(#phone-window)"><rect x="94" y="36" width="397" height="222" rx="26" fill="#17232b" fillOpacity=".88" stroke="#dce5e8" strokeWidth="2"/></g>
      <path d="M434 365L421 311C411 291 402 274 396 252L382 223C377 210 383 198 394 198C402 198 406 205 411 214L423 233L424 152C424 141 430 133 439 135C448 136 449 144 449 153L449 191C452 181 460 178 467 182C473 185 474 194 474 200C478 189 487 189 493 194C498 198 499 208 500 217C505 210 515 214 520 220C529 235 529 260 526 281L521 309L545 365Z" fill="#34454f" fillOpacity=".8" stroke="#dce5e8" strokeOpacity=".45" strokeWidth="2"/>
      <path d="M58 365L81 307C82 285 89 263 103 247L131 219C140 211 151 214 152 223C154 231 144 241 135 250L129 260L168 251C181 248 190 253 190 263C190 271 181 278 166 282L142 290C140 306 132 320 121 329L112 365Z" fill="#34454f" fillOpacity=".8" stroke="#dce5e8" strokeOpacity=".45" strokeWidth="2"/>
    <rect x="117" y="56" width="347" height="182" rx="13" stroke="#ffffff" strokeOpacity=".4" strokeWidth="1.5"/>
    <circle cx="477" cy="147" r="7" stroke="white" strokeOpacity=".65" strokeWidth="2"/>
    <path d="M137 92V75H154M427 75H444V92M137 202V219H154M427 219H444V202" stroke="white" strokeWidth="2" strokeLinecap="round"/>
  </svg>;
}
