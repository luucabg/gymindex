"use client";
import {useActionState,useEffect,useRef,useState,useSyncExternalStore} from 'react';
import Link from './academy-link';
import type {Locale} from '@/content/public-site';
import {privateCopy,tr} from '@/content/private-app';
import {importMessage} from '@/content/student-import';
import {importStudentsAction,type ImportState} from '@/modules/core/import-actions';
import {studentCsvTemplate,IMPORT_MAX_BYTES} from '@/lib/student-import';

type Props={locale:Locale;slug:string;locations:{id:string;name:string}[];disciplines:string[];location?:string};
const subscribe=()=>()=>{};
export function StudentImport(props:Props){
 const [selection,setSelection]=useState({attempt:0,source:'lista-inicial',location:props.location});
 return <ImportForm key={selection.attempt} {...props} source={selection.source} location={selection.location} restart={(source,location)=>setSelection(previous=>({attempt:previous.attempt+1,source,location}))}/>;
}
function ImportForm({locale,slug,locations,disciplines,location,source,restart}:Props&{source:string;restart:(source:string,location:string)=>void}){
 const ready=useSyncExternalStore(subscribe,()=>true,()=>false),feedback=useRef<HTMLHeadingElement>(null);
 const [page,setPage]=useState(0),[fileError,setFileError]=useState('');
 const [state,submit,pending]=useActionState(async(previous:ImportState,form:FormData)=>{
  if(!navigator.onLine)return {...previous,error:tr(locale,'Sin conexión. Vuelve a intentarlo cuando recuperes la red.','Offline. Try again when your connection returns.','Sem ligação. Tente novamente quando recuperar a rede.')};
  try{return await importStudentsAction(previous,form);}catch{return {...previous,error:tr(locale,'No hemos podido confirmar el resultado. Repite la operación; el mismo archivo no crea duplicados.','We could not confirm the result. Retry; the same file will not create duplicates.','Não foi possível confirmar o resultado. Repita a operação; o mesmo ficheiro não cria duplicados.')};}
 },{});
 useEffect(()=>{if(!pending&&(state.preview||state.error))feedback.current?.focus();},[state,pending]);
 const preview=state.preview,report=preview?.report,t=privateCopy[locale],base=`/${locale}/app/o/${slug}/students`;
 const currentPage=report?Math.min(page,Math.max(0,Math.ceil(report.items.length/25)-1)):0;
 function download(){const url=URL.createObjectURL(new Blob([studentCsvTemplate(locale,disciplines[0]||'BJJ')],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='gymindex-alumnos.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
 return <div className="student-import" aria-busy={pending}>
  {!preview&&<>
   <p className="schedule-intro">{tr(locale,'Trae tu lista de alumnos. Primero la revisamos; tú confirmas qué se guarda.','Bring your student list. We review it first; you confirm what gets saved.','Traga a sua lista de alunos. Primeiro revemos o ficheiro; depois confirma o que é guardado.')}</p>
   <button className="button button-outline" type="button" onClick={download}>{tr(locale,'Descargar plantilla CSV','Download CSV template','Descarregar modelo CSV')}</button>
   <p className="import-help">{tr(locale,'Sustituye la fila de ejemplo. Cada alumno necesita un ID propio, como 001, su nombre y una disciplina. Guarda como CSV UTF-8. Máximo 250 filas y 128 KB.','Replace the example row. Each student needs their own ID, such as 001, a name and a discipline. Save as CSV UTF-8. Maximum 250 rows and 128 KB.','Substitua a linha de exemplo. Cada aluno precisa de um ID próprio, como 001, nome e disciplina. Guarde como CSV UTF-8. Máximo de 250 linhas e 128 KB.')}</p>
   <p className="import-help">{tr(locale,'Disciplinas disponibles: ','Available disciplines: ','Disciplinas disponíveis: ')}{disciplines.join(', ')}</p>
   <form action={submit} onReset={e=>e.preventDefault()} className="app-form">
    <input type="hidden" name="locale" value={locale}/><input type="hidden" name="slug" value={slug}/>
    <fieldset disabled={!ready||pending}>
     <label>{t.location}<select required name="location_id" defaultValue={location||(locations.length===1?locations[0].id:'')}><option value="" disabled>{tr(locale,'Elige dónde entrenan','Choose where they train','Escolha onde treinam')}</option>{locations.map(l=><option key={l.id} value={l.id}>{l.name}</option>)}</select></label>
     <label>{tr(locale,'Nombre de esta lista','List name','Nome desta lista')}<input name="source" required minLength={2} maxLength={80} defaultValue={source} aria-describedby="import-source-help"/></label>
     <p id="import-source-help" className="import-help">{tr(locale,'Usa siempre el mismo nombre y los mismos ID al corregir o ampliar esta lista. Así evitamos duplicados.','Keep the same name and IDs when correcting or extending this list. This prevents duplicates.','Mantenha o mesmo nome e os mesmos ID ao corrigir ou ampliar esta lista. Assim evitamos duplicados.')}</p>
     <label>{tr(locale,'Archivo de alumnos','Student file','Ficheiro de alunos')}<input type="file" name="file" accept=".csv,text/csv" required onChange={e=>setFileError((e.target.files?.[0]?.size||0)>IMPORT_MAX_BYTES?importMessage(locale,'file_size'):'')}/></label>
     {fileError&&<p role="alert" className="form-message error">{fileError}</p>}
     <button type="submit" className="button button-blue" disabled={!!fileError}>{pending?tr(locale,'Revisando archivo…','Reviewing file…','A rever ficheiro…'):tr(locale,'Revisar antes de importar','Review before importing','Rever antes de importar')}</button>
    </fieldset>
   </form>
  </>}
  {(preview||state.error)&&<section>
   <h2 ref={feedback} tabIndex={-1}>{state.done?tr(locale,'Resultado de la importación','Import result','Resultado da importação'):tr(locale,'Revisa tu lista','Review your list','Reveja a sua lista')}</h2>
   {state.error&&<p role="alert" className="form-message error">{state.error}</p>}
   {preview&&report&&<>
    <p>{locations.find(l=>l.id===preview.location)?.name} / {preview.source}</p>
    {state.done?<p role="status" className="form-message success">{report.created} {tr(locale,report.created===1?'alumno añadido.':'alumnos añadidos.',report.created===1?'student added.':'students added.',report.created===1?'aluno adicionado.':'alunos adicionados.')} {report.existing} {tr(locale,'ya estaban importados.','were already imported.','já estavam importados.')}</p>:<p role="status">{report.ready} {tr(locale,'listos para importar','ready to import','prontos para importar')}, {report.existing} {tr(locale,'ya importados','already imported','já importados')}, {report.invalid} {tr(locale,'con errores','with errors','com erros')}.</p>}
    {report.invalid>0&&<p className="app-notice">{tr(locale,'Las filas con errores no se guardan. Corrígelas en el archivo y vuelve a subirlo con el mismo nombre de lista e ID.','Rows with errors are not saved. Correct them in the file and upload again with the same list name and IDs.','As linhas com erros não são guardadas. Corrija-as e volte a carregar com o mesmo nome de lista e ID.')}</p>}
    {report.warnings>0&&<p className="app-notice">{tr(locale,'Hay nombres coincidentes. No unimos fichas por nombre: revisa si son personas distintas.','Some names match. We do not merge records by name: check whether these are different people.','Há nomes coincidentes. Não juntamos fichas pelo nome: verifique se são pessoas diferentes.')}</p>}
    <div className="app-table-wrap" tabIndex={0} role="region" aria-label={tr(locale,'Filas del archivo','File rows','Linhas do ficheiro')}><table className="app-table"><thead><tr><th>{tr(locale,'Fila / ID','Row / ID','Linha / ID')}</th><th>{t.name}</th><th>{t.discipline}</th><th>{tr(locale,'Revisión','Review','Revisão')}</th></tr></thead><tbody>{report.items.slice(currentPage*25,currentPage*25+25).map((r,i)=><tr key={i}><td>{r.line}<small>{r.external_id}</small></td><td>{r.name}<small>{r.grade}{r.active==='false'?' ('+t.inactive+')':''}</small></td><td><span className="import-mobile-label">{t.discipline}: </span>{r.discipline}</td><td>{state.done&&r.status==='ready'?tr(locale,'Añadido','Added','Adicionado'):importMessage(locale,r.status)}{r.warning&&<small>{tr(locale,'Nombre coincidente','Matching name','Nome coincidente')}</small>}{r.student_id&&<Link href={`${base}/${r.student_id}`}>{tr(locale,'Ver ficha','View record','Ver ficha')}</Link>}</td></tr>)}</tbody></table></div>
    {report.items.length>25&&<nav className="pagination" aria-label={tr(locale,'Páginas de la revisión','Review pages','Páginas da revisão')}><button type="button" className="button button-outline" disabled={currentPage===0} onClick={()=>setPage(p=>p-1)}>{tr(locale,'Anterior','Previous','Anterior')}</button><span>{currentPage+1} / {Math.ceil(report.items.length/25)}</span><button type="button" className="button button-outline" disabled={(currentPage+1)*25>=report.items.length} onClick={()=>setPage(p=>p+1)}>{tr(locale,'Siguiente','Next','Seguinte')}</button></nav>}
    {!state.done&&report.ready>0&&report.blocked_reason!=='student_limit'&&<form action={submit} onReset={e=>e.preventDefault()} className="app-form import-confirm">
     <input type="hidden" name="locale" value={locale}/><input type="hidden" name="slug" value={slug}/><input type="hidden" name="phase" value="confirm"/><input type="hidden" name="location_id" value={preview.location}/><input type="hidden" name="source" value={preview.source}/><input type="hidden" name="csv" value={preview.csv}/>
     <fieldset disabled={!ready||pending}>{report.warnings>0&&<label className="check-option"><input type="checkbox" name="names_reviewed" value="yes" required/>{tr(locale,'He revisado las coincidencias y confirmo que son alumnos distintos.','I have reviewed the matches and confirm these are different students.','Revi as coincidências e confirmo que são alunos diferentes.')}</label>}
      <p className="import-help">{tr(locale,'La importación crea fichas de alumnos. No envía invitaciones ni modifica cuotas o cobros.','Only student records are created. No invitations are sent, balances imported or charges created.','Apenas são criadas fichas de alunos. Não se enviam convites, importam saldos nem criam cobranças.')}</p>
      <button type="submit" className="button button-blue">{pending?t.saving:tr(locale,`Importar ${report.ready} ${report.ready===1?'alumno válido':'alumnos válidos'}`,`Import ${report.ready} valid ${report.ready===1?'student':'students'}`,`Importar ${report.ready} ${report.ready===1?'aluno válido':'alunos válidos'}`)}</button>
     </fieldset>
    </form>}
    <div className="section-toolbar import-actions"><button type="button" className="button button-outline" disabled={pending} onClick={()=>restart(preview.source,preview.location)}>{state.done?tr(locale,'Importar otro archivo','Import another file','Importar outro ficheiro'):tr(locale,'Elegir otro archivo','Choose another file','Escolher outro ficheiro')}</button><Link className="button button-outline" href={`${base}?location=${preview.location}`}>{tr(locale,'Ver alumnos','View students','Ver alunos')}</Link></div>
   </>}
  </section>}
 </div>;
}
