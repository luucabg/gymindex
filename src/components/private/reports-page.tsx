import {notFound} from 'next/navigation';
import {PaymentExport} from './payment-export';
import {Heading,type PageProps} from './academy-pages';
import {checked} from '@/modules/core/data';
import {privateCopy,tr} from '@/content/private-app';
import {formatMoney} from '@/lib/payments/money';
import {calendarDay,validReportRange} from '@/lib/report-dates';
export async function ReportsPage({locale,context,query}:PageProps){
 const {db,org,member}=context,t=privateCopy[locale];if(member.role==='instructor')notFound();
 const today=calendarDay(org.timezone),from=query.from??today.slice(0,8)+'01',to=query.to??today;
 const valid=validReportRange(from,to);
 const result=valid?checked(await db.rpc('report_summary',{p_org:org.id,p_from:from,p_to:to,p_location:query.location||null}))[0]:null;
 const exportUrl='/api/reports?'+new URLSearchParams({org:org.slug,kind:'payments',from,to,...(query.location?{location:query.location}:{})});
 return <><Heading title={t.reports} subtitle={tr(locale,'Datos de las sedes a las que tienes acceso.','Data from locations you can access.','Dados dos locais a que tem acesso.')}/><form className="filter-form">{query.location&&<input type="hidden" name="location" value={query.location}/>}<label>{tr(locale,'Desde','From','Desde')}<input type="date" name="from" defaultValue={from} required/></label><label>{tr(locale,'Hasta','To','Até')}<input type="date" name="to" defaultValue={to} required/></label><button className="button button-outline">{tr(locale,'Actualizar','Update','Atualizar')}</button></form>
 {!valid&&<p role="alert" className="form-message error">{tr(locale,'Elige fechas válidas, en orden y con un periodo de hasta 366 días.','Choose valid dates in chronological order, no more than 366 days apart.','Escolha datas válidas, por ordem e com um período até 366 dias.')}</p>}
 {result&&<><dl className="app-stats">{[[tr(locale,'Cuotas recibidas','Fees received','Quotas recebidas'),formatMoney(result.paid,locale)],[tr(locale,'Devoluciones de cuotas','Fee refunds','Reembolsos de quotas'),formatMoney(result.refunded,locale)],[tr(locale,'Cuotas netas','Net fees','Quotas líquidas'),formatMoney(result.paid-result.refunded,locale)]].map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl><dl className="app-stats">{[[tr(locale,'Material cobrado, neto','Net equipment payments','Material recebido, líquido'),formatMoney(result.stock_paid-result.stock_refunded,locale)],[t.attendance,String(result.attendances)],[t.classes,String(result.sessions)]].map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl><p className="field-hint">{tr(locale,'No incluye impuestos ni gastos. Los pagos manuales reflejan lo registrado por el equipo.','Excludes taxes and expenses. Manual payments reflect the team’s records.','Não inclui impostos nem despesas. Os pagamentos manuais refletem os registos da equipa.')}</p><PaymentExport key={exportUrl} locale={locale} href={exportUrl} label={tr(locale,'Exportar pagos de cuotas (CSV)','Export fee payments (CSV)','Exportar pagamentos de quotas (CSV)')}/></>}
 </>;
}
