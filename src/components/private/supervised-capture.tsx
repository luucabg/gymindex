'use client';
import Image from 'next/image';
import {useRouter} from 'next/navigation';
import {useEffect,useRef,useState} from 'react';
import {Camera} from 'lucide-react';
import {tr} from '@/content/private-app';
import type {Locale} from '@/content/public-site';
import {CameraCapture} from './camera-capture';

type Permit={permit_id:string;participants:string[]};
type Props={permit:Permit;locale:Locale;kind:'class'|'reference'};

export function SupervisedCapture({permit,locale,kind}:Props){
 const [open,setOpen]=useState(false);
 const [photo,setPhoto]=useState<{url:string;file:File}|null>(null);
 const [confirmed,setConfirmed]=useState(false);
 const [state,setState]=useState<'ready'|'upload'|'saved'|'error'|'size'>('ready');
 const sending=useRef(false),router=useRouter();
 const t=(es:string,en:string,pt:string)=>tr(locale,es,en,pt);
 const title=kind==='reference'?t('Foto de referencia','Reference photo','Foto de referência'):t('Foto para pasar lista','Attendance photo','Foto para a chamada');
 const busy=state==='upload';

 useEffect(()=>()=>{
  if(photo)URL.revokeObjectURL(photo.url);
 },[photo]);
 useEffect(()=>{
  function hide(){if(document.hidden){setPhoto(null);setConfirmed(false);setOpen(false);}}
  document.addEventListener('visibilitychange',hide);
  return()=>document.removeEventListener('visibilitychange',hide);
 },[]);
 function reset(){setPhoto(null);setConfirmed(false);setOpen(false);}
 function take(file:File){
  reset();
  if(!file.size||file.size>4000000){setState('size');return;}
  setPhoto({url:URL.createObjectURL(file),file});setState('ready');
 }
 async function save(){
  if(!confirmed||!photo||sending.current)return;
  sending.current=true;setState('upload');
  try{
   const response=await fetch('/api/recognition/capture',{
    method:'POST',cache:'no-store',signal:AbortSignal.timeout(35000),body:photo.file,
    headers:{'Content-Type':'image/jpeg','X-Capture-Permit':permit.permit_id,'X-Capture-Confirmed':'true','X-Capture-Size':String(photo.file.size)}
   });
   if(response.status!==204)throw Error('capture_unavailable');
   setState('saved');
  }catch{setState('error');}
  finally{reset();sending.current=false;router.refresh();}
 }
 return <div className="supervised-capture">
  <h3>{title}</h3>
  {state==='saved'?<p role="status">{t('Foto guardada. Aún no se ha analizado.','Photo saved. It has not been analysed yet.','Foto guardada. A análise ainda não começou.')}</p>:<>
   <p>{kind==='reference'?t('Comprueba su identidad y encuadra solo a esta persona.','Check their identity and keep only this person in the frame.','Confirme a identidade e enquadre apenas esta pessoa.'):t('Comprueba la identidad de cada participante. Solo deben salir las personas de esta lista.','Check each participant’s identity. Only the people on this list should be in the frame.','Confirme a identidade de cada participante. Só devem aparecer as pessoas desta lista.')}</p>
   <ul>{permit.participants.map((name,i)=><li key={i}>{name}</li>)}</ul>
   {open&&<CameraCapture locale={locale} title={title} onCapture={take} onClose={()=>setOpen(false)}/>}
   {photo&&<>
    <Image unoptimized src={photo.url} width={640} height={360} alt={t('Comprueba el encuadre antes de guardar','Check the frame before saving','Verifique o enquadramento antes de guardar')}/>
    <label className="consent-check"><input type="checkbox" checked={confirmed} disabled={busy} onChange={event=>setConfirmed(event.target.checked)}/>
    {kind==='reference'?t('Confirmo que solo aparece la persona indicada.','I confirm only the person named above is in the photo.','Confirmo que só aparece a pessoa indicada.'):t('He verificado que aparecen todas las personas autorizadas de la lista y nadie más.','I verified that everyone on this approved list appears and nobody else is in the photo.','Confirmei que aparecem todas as pessoas autorizadas da lista e mais ninguém.')}</label>
   </>}
   {state==='error'&&<p role="alert">{t('No se pudo confirmar la subida. Revisa los permisos y las fotos guardadas antes de repetirla.','Upload unconfirmed. Check permissions and saved photos before trying again.','Não foi possível confirmar o envio. Verifique as permissões e as fotos guardadas antes de repetir.')}</p>}
   {state==='size'&&<p role="alert">{t('La foto supera los 4 MB. Repite la captura a menor resolución.','Retake the photo with a file size under 4 MB.','Tire outra foto com menos de 4 MB.')}</p>}
   {busy?<p role="status">{t('Guardando la captura privada…','Saving private photo…','A guardar a foto privada…')}</p>:
    <div className="photo-picker-actions">{photo?<>
     <button type="button" className="button button-blue" disabled={!confirmed} onClick={()=>void save()}>{t('Guardar captura','Save capture','Guardar captura')}</button>
     <button type="button" className="button button-outline" onClick={reset}>{t('Descartar','Discard','Descartar')}</button>
    </>:<button type="button" className="button button-outline" onClick={()=>{setState('ready');setOpen(true);}}><Camera size={18}/>{t('Abrir cámara supervisada','Open supervised camera','Abrir câmara supervisionada')}</button>}</div>}
   <p className="field-hint">{t('La captura privada caduca en un máximo de 24 horas. El análisis se solicita por separado.','The private photo expires within 24 hours. Analysis is requested separately.','A foto privada expira no máximo em 24 horas. A análise é pedida em separado.')}</p>
  </>}
 </div>;
}
