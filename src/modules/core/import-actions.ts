"use server";
import {revalidatePath} from 'next/cache';
import {isLocale} from '@/content/public-site';
import {privateCopy,tr} from '@/content/private-app';
import {organizationContext} from './data';
import {parseStudentCsv,IMPORT_MAX_BYTES,type ImportReport} from '@/lib/student-import';
import {importMessage} from '@/content/student-import';

export type ImportState={error?:string;preview?:{csv:string;source:string;location:string;report:ImportReport;opening?:boolean;cutoff?:string};done?:boolean};
export async function importStudentsAction(previous:ImportState,form:FormData):Promise<ImportState>{
 const requested=String(form.get('locale')),locale=isLocale(requested)?requested:'es';
 const context=await organizationContext(locale,String(form.get('slug')));
 const location=String(form.get('location_id')||''),source=String(form.get('source')||'').trim();
 const confirm=form.get('phase')==='confirm';
 if(context.member.role==='instructor'||!context.locations.some(l=>l.id===location))return {error:privateCopy[locale].accessDenied};
 if(!context.writable)return {...previous,error:privateCopy[locale].expired};
 if(source.length<2||source.length>80||/[\u0000-\u001f\u007f]/.test(source))return {...previous,error:importMessage(locale,'invalid_source')};
 let csv:string;
 try{
  if(confirm)csv=String(form.get('csv')||'');
  else{
   const file=form.get('file');
   if(!(file instanceof File)||!file.name.toLowerCase().endsWith('.csv'))throw new Error('csv_file');
   if(file.size>IMPORT_MAX_BYTES)throw new Error('file_size');
   try{csv=new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer());}catch{throw new Error('file_encoding');}
  }
  const opening=form.get('opening')==='yes',cutoff=String(form.get('cutoff')||'');
  const rows=parseStudentCsv(csv,opening);
  if(opening&&(!/^\d{4}-\d{2}-\d{2}$/.test(cutoff)||Number.isNaN(Date.parse(cutoff))||new Date(cutoff).toISOString().slice(0,10)!==cutoff))return {...previous,error:importMessage(locale,'invalid_cutoff')};
  const args={p_org:context.org.id,p_location:location,p_source:source,p_rows:rows,p_confirm:confirm,p_names_reviewed:form.get('names_reviewed')==='yes'};
  const result=opening?await context.db.rpc('import_student_opening',{...args,p_cutoff:cutoff,p_legacy_stopped:form.get('legacy_stopped')==='yes',p_review_token:String(form.get('review_token')||'')}):await context.db.rpc('import_students',args);
  if(result.error)return {...previous,error:result.error.code==='42501'?privateCopy[locale].accessDenied:result.error.message.includes('trial_expired')?privateCopy[locale].expired:tr(locale,'No se pudo completar la importación. Puedes volver a intentarlo sin duplicar alumnos.','The import could not be completed. You can retry without duplicating students.','Não foi possível concluir a importação. Pode tentar novamente sem duplicar alunos.')};
  const report=result.data as unknown as ImportReport,preview={csv,source,location,report,opening,cutoff};
  if(confirm&&!report.blocked_reason){revalidatePath(`/${locale}/app`,'layout');return {preview,done:true};}
  return {preview,error:report.blocked_reason?importMessage(locale,report.blocked_reason):undefined};
 }catch(error){return {...previous,error:importMessage(locale,error instanceof Error?error.message:'unknown')};}
}
