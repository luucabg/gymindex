'use client';
import {useEffect,useRef,useState} from 'react';
import type {PDFDocumentLoadingTask} from 'pdfjs-dist';
import {documentText as tr,type DocumentLanguage} from '@/modules/recognition/consent-jurisdiction';

// Load only when the document is opened. Render the exact downloadable PDF locally.
export function ConsentPdfReader({url,locale,onReady}:{url:string;locale:DocumentLanguage;onReady:()=>void}){
 const pages=useRef<HTMLDivElement>(null),ready=useRef(onReady);useEffect(()=>{ready.current=onReady;},[onReady]);
 const [error,setError]=useState(false),[loaded,setLoaded]=useState(false),[retry,setRetry]=useState(0),[text,setText]=useState<string[]>([]),[textMode,setTextMode]=useState(false);
 useEffect(()=>{
  let cancelled=false,task:PDFDocumentLoadingTask|undefined;const abort=new AbortController(),root=pages.current!;
  root.replaceChildren();
  void(async()=>{try{
   const pdfjs=await import('pdfjs-dist');if(cancelled)return;
   pdfjs.GlobalWorkerOptions.workerSrc='/api/pdf-worker?v='+pdfjs.version;
   const response=await fetch(url,{cache:'no-store',signal:abort.signal});if(!response.ok)throw Error('pdf_unavailable');
   task=pdfjs.getDocument({data:new Uint8Array(await response.arrayBuffer())});
   const pdf=await task.promise;if(pdf.numPages>40)throw Error('document_too_long');
   const extracted:string[]=[];
   for(let number=1;number<=pdf.numPages;number++){
    if(cancelled)return;const page=await pdf.getPage(number),viewport=page.getViewport({scale:1.5}),canvas=document.createElement('canvas');
    canvas.width=Math.ceil(viewport.width);canvas.height=Math.ceil(viewport.height);canvas.setAttribute('aria-hidden','true');canvas.dataset.page=String(number);root.append(canvas);
    await page.render({canvas,viewport}).promise;
    const content=await page.getTextContent();extracted.push(content.items.map(item=>'str' in item?item.str+(item.hasEOL?'\n':' '):'').join(''));
    page.cleanup();
   }
   if(!cancelled){setText(extracted);setLoaded(true);ready.current();}
  }catch{if(!cancelled)setError(true);}})();
  return()=>{cancelled=true;abort.abort();void task?.destroy();root.replaceChildren();};
 },[url,retry]);
 return <div className="consent-pdf-view">
  {!loaded&&!error&&<p role="status">{tr(locale,'Cargando documento completo…','Loading the complete document…','A carregar o documento completo…','Vollständiges Dokument wird geladen…','სრული დოკუმენტი იტვირთება…')}</p>}
  {error&&<div role="alert"><p>{tr(locale,'No se ha podido abrir el PDF. Vuelve a intentarlo.','Could not open the PDF. Try again.','Não foi possível abrir o PDF. Tente novamente.','Das PDF konnte nicht geöffnet werden. Versuchen Sie es erneut.','PDF ვერ გაიხსნა. სცადეთ ხელახლა.')}</p><button type="button" className="button button-outline" onClick={()=>{setError(false);setLoaded(false);setRetry(n=>n+1);}}>{tr(locale,'Reintentar','Try again','Tentar novamente','Erneut versuchen','ხელახლა ცდა')}</button></div>}
  {loaded&&<button type="button" className="button button-outline pdf-reading-mode" aria-pressed={textMode} onClick={()=>setTextMode(!textMode)}>{textMode?tr(locale,'Ver PDF','View PDF','Ver PDF','PDF anzeigen','PDF-ის ნახვა'):tr(locale,'Leer con texto ampliado','Read larger text','Ler com texto ampliado','Größeren Text lesen','დიდი ტექსტით წაკითხვა')}</button>}
  <div ref={pages} className="consent-pdf-pages" hidden={textMode} role="img" aria-label={tr(locale,'PDF completo. Usa texto ampliado para una lectura accesible.','Complete PDF. Use larger text for accessible reading.','PDF completo. Use texto ampliado para uma leitura acessível.','Vollständiges PDF. Nutzen Sie größeren Text für barrierefreies Lesen.','სრული PDF. ხელმისაწვდომი წაკითხვისთვის გამოიყენეთ დიდი ტექსტი.')}/>
  {loaded&&<div className={textMode?'consent-pdf-text':'sr-only'}>{text.map((page,i)=><section key={i}><h3>{i+1} / {text.length}</h3><p>{page}</p></section>)}</div>}
 </div>;
}
