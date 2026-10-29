"use client";
import {useId,useRef,useState} from "react";
import type {PointerEvent} from "react";
import {documentText as tr,type DocumentLanguage} from '@/modules/recognition/consent-jurisdiction';
export function SignaturePad({locale}:{locale:DocumentLanguage}){
 const canvas=useRef<HTMLCanvasElement>(null),last=useRef<{x:number;y:number}|null>(null),distance=useRef(0),pointer=useRef<number|null>(null);
 const [signature,setSignature]=useState(""),id=useId();
 function point(event:PointerEvent<HTMLCanvasElement>){const box=event.currentTarget.getBoundingClientRect();return{x:(event.clientX-box.left)*600/box.width,y:(event.clientY-box.top)*260/box.height};}
 function begin(event:PointerEvent<HTMLCanvasElement>){if(event.button!==0||pointer.current!==null)return;event.currentTarget.setPointerCapture(event.pointerId);pointer.current=event.pointerId;last.current=point(event);}
 function draw(event:PointerEvent<HTMLCanvasElement>){
  if(!last.current||pointer.current!==event.pointerId)return;const next=point(event),ctx=event.currentTarget.getContext("2d");if(!ctx)return;
  ctx.strokeStyle="#202a33";ctx.lineWidth=2.5;ctx.lineCap="round";ctx.lineJoin="round";
  ctx.beginPath();ctx.moveTo(last.current.x,last.current.y);ctx.lineTo(next.x,next.y);ctx.stroke();
  distance.current+=Math.hypot(next.x-last.current.x,next.y-last.current.y);last.current=next;
 }
 function end(event:PointerEvent<HTMLCanvasElement>){if(pointer.current!==event.pointerId)return;last.current=null;pointer.current=null;if(distance.current>=25){setSignature(canvas.current?.toDataURL("image/png")||"");const form=canvas.current?.closest('form');if(form)form.dataset.unsaved='true';}}
 return <div className="signature-field"><span id={id}>{tr(locale,"Firma de quien autoriza","Authorising person's signature","Assinatura de quem autoriza","Unterschrift der einwilligenden Person","თანხმობის გამცემი პირის ხელმოწერა")}</span>
  <p id={`${id}-hint`} className="field-hint">{tr(locale,"Firma dentro del recuadro con el dedo o el ratón.","Sign inside the box using a finger or mouse.","Assine dentro do quadro com o dedo ou o rato.","Unterschreiben Sie im Feld mit dem Finger oder der Maus.","მოაწერეთ ხელი ჩარჩოში თითით ან მაუსით.","Assine dentro do quadro com o dedo ou o mouse.")}</p>
  <canvas ref={canvas} width={600} height={260} aria-labelledby={id} aria-describedby={`${id}-hint`} onPointerDown={begin} onPointerMove={draw} onPointerUp={end} onPointerCancel={end} onLostPointerCapture={end}/>
  <input type="hidden" name="signature" value={signature}/>
  <span className="signature-status" role="status">{signature?tr(locale,'Firma preparada para guardar.','Signature ready to save.','Assinatura pronta para guardar.','Unterschrift bereit zum Speichern.','ხელმოწერა მზადაა შესანახად.','Assinatura pronta para salvar.'):''}</span>
  <button type="button" className="button button-outline" onClick={()=>{canvas.current?.getContext("2d")?.clearRect(0,0,600,260);setSignature("");distance.current=0;last.current=null;}}>{tr(locale,"Borrar firma","Clear signature","Limpar assinatura","Unterschrift löschen","ხელმოწერის გასუფთავება")}</button>
 </div>;
}
