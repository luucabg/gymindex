"use client";
import {useId,useRef,useState} from "react";
import type {PointerEvent} from "react";
import {documentText as tr,type DocumentLanguage} from '@/modules/recognition/consent-jurisdiction';
export function SignaturePad({locale}:{locale:DocumentLanguage}){
 const canvas=useRef<HTMLCanvasElement>(null),last=useRef<{x:number;y:number}|null>(null),distance=useRef(0);
 const [signature,setSignature]=useState(""),id=useId();
 function point(event:PointerEvent<HTMLCanvasElement>){const box=event.currentTarget.getBoundingClientRect();return{x:(event.clientX-box.left)*600/box.width,y:(event.clientY-box.top)*260/box.height};}
 function begin(event:PointerEvent<HTMLCanvasElement>){if(event.button!==0)return;event.currentTarget.setPointerCapture(event.pointerId);last.current=point(event);}
 function draw(event:PointerEvent<HTMLCanvasElement>){
  if(!last.current)return;const next=point(event),ctx=event.currentTarget.getContext("2d");if(!ctx)return;
  ctx.strokeStyle="#202a33";ctx.lineWidth=2.5;ctx.lineCap="round";ctx.lineJoin="round";
  ctx.beginPath();ctx.moveTo(last.current.x,last.current.y);ctx.lineTo(next.x,next.y);ctx.stroke();
  distance.current+=Math.hypot(next.x-last.current.x,next.y-last.current.y);last.current=next;
 }
 function end(){last.current=null;if(distance.current>=25)setSignature(canvas.current?.toDataURL("image/png")||"");}
 return <div className="signature-field"><span id={id}>{tr(locale,"Firma de quien autoriza","Authorising person's signature","Assinatura de quem autoriza","Unterschrift der einwilligenden Person","თანხმობის გამცემი პირის ხელმოწერა")}</span>
  <p id={`${id}-hint`} className="field-hint">{tr(locale,"Firma con el dedo o el ratón. Si no puedes firmar aquí, puedes seguir usando la asistencia manual.","Sign using a finger or mouse. If you cannot sign here, you can still use manual attendance.","Assine com o dedo ou o rato. Se não conseguir assinar aqui, pode continuar a usar o registo manual.","Unterschreiben Sie mit dem Finger oder der Maus. Wenn Sie hier nicht unterschreiben können, steht die manuelle Anwesenheitserfassung weiterhin zur Verfügung.","მოაწერეთ თითით ან მაუსით. თუ აქ ხელმოწერას ვერ ახერხებთ, შეგიძლიათ ხელით დასწრების აღრიცხვა გამოიყენოთ.","Assine com o dedo ou o mouse. Se não conseguir assinar aqui, você pode continuar usando o registro manual.")}</p>
  <canvas ref={canvas} width={600} height={260} aria-labelledby={id} aria-describedby={`${id}-hint`} onPointerDown={begin} onPointerMove={draw} onPointerUp={end} onPointerCancel={end} onLostPointerCapture={end}/>
  <input type="hidden" name="signature" value={signature}/>
  <button type="button" className="button button-outline" onClick={()=>{canvas.current?.getContext("2d")?.clearRect(0,0,600,260);setSignature("");distance.current=0;last.current=null;}}>{tr(locale,"Borrar firma","Clear signature","Limpar assinatura","Unterschrift löschen","ხელმოწერის გასუფთავება")}</button>
 </div>;
}
