import type {SupabaseClient} from '@supabase/supabase-js';
import type {Database} from '@/lib/db/database.types';
import type {Locale} from '@/content/public-site';
import {tr} from '@/content/private-app';
import {checked} from '@/modules/core/data';

export async function OperationsStatus({db,locale}:{db:SupabaseClient<Database>;locale:Locale}){
 const rows=checked(await db.rpc('platform_operations')) as Array<{task:string;observed_at:string;finished_at:string|null;processed:number|null;failed:number|null;error_code:string|null;backlog:{pending:number;failed:number;oldest_at:string|null}}>;
 const names:Record<string,string>={recognition:tr(locale,'Reconocimiento y borrado facial','Facial recognition and deletion','Reconhecimento e eliminação facial'),files:tr(locale,'Archivos caducados','Expired files','Ficheiros expirados'),mail:tr(locale,'Correos','Emails','Emails'),billing:tr(locale,'Conciliación de cobros','Payment reconciliation','Conciliação de pagamentos')};
 const date=(value:string|null)=>value?new Intl.DateTimeFormat(locale,{dateStyle:'short',timeStyle:'short',timeZone:'Europe/Madrid'}).format(new Date(value)):tr(locale,'Sin ejecución registrada','No recorded run','Sem execução registada');
 return <section className="app-section"><h2>{tr(locale,'Procesos automáticos','Automated processes','Processos automáticos')}</h2><p className="field-hint">{tr(locale,'Última ejecución y trabajo pendiente. Horas de Madrid.','Latest run and outstanding work. Madrid time.','Última execução e trabalho pendente. Hora de Madrid.')}</p><div className="app-table-wrap"><table className="app-table"><thead><tr>{[tr(locale,'Proceso','Process','Processo'),tr(locale,'Última ejecución','Latest run','Última execução'),tr(locale,'Pendientes','Pending','Pendentes'),tr(locale,'Más antiguo','Oldest','Mais antigo'),tr(locale,'Estado','Status','Estado')].map(label=><th key={label}>{label}</th>)}</tr></thead><tbody>{rows.map(row=>{
 const overdue=row.backlog.oldest_at&&Date.parse(row.observed_at)-Date.parse(row.backlog.oldest_at)>(row.task==='files'?3600000:900000),stopped=row.backlog.pending>0&&(!row.finished_at||Date.parse(row.observed_at)-Date.parse(row.finished_at)>900000),attention=!!(row.error_code||row.backlog.failed||overdue||stopped);
 return <tr key={row.task}><td>{names[row.task]}</td><td>{date(row.finished_at)}{row.finished_at&&<small>{row.processed} {tr(locale,'procesados','processed','processados')}, {row.failed} {tr(locale,'fallidos','failed','falhados')}</small>}</td><td>{row.backlog.pending}</td><td>{row.backlog.oldest_at?date(row.backlog.oldest_at):'-'}</td><td><span className={`status-pill ${attention?'warning':row.finished_at?'good':''}`}>{attention?tr(locale,'Revisar','Review','Rever'):row.finished_at?tr(locale,'Sin alertas','No alerts','Sem alertas'):tr(locale,'Sin comprobar','Not checked','Por verificar')}</span></td></tr>;
 })}</tbody></table></div></section>;
}
