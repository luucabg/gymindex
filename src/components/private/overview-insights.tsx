'use client';
import {useId,useState} from 'react';
import {ArrowDownLeft,ArrowUpRight,ChartColumn,ChevronDown,ChevronRight,Wallet} from 'lucide-react';
import Link from './academy-link';
import type {Locale} from '@/content/public-site';
import {tr} from '@/content/private-app';
import {formatMoney} from '@/lib/payments/money';
import {incomeReportRange} from '@/lib/report-dates';
import {beltName,beltPaint} from '@/lib/belts';

type Month={month:string;fee_paid:number;stock_paid:number;refunded:number;net:number};
type Movement={id:string;location_id:string;amount:number;method:string;occurred_at:string;kind:string;student_id:string|null;student_name:string|null;concept:string|null};
type Belt={discipline:string;grade:string;color?:string|null;students:number;other:boolean};
export type Insights={income:Month[]|null;movements:Movement[]|null;belts:Belt[]};

function Income({months,locale,base,today}:{months:Month[];locale:Locale;base:string;today:string}){
 const [selected,setSelected]=useState(months.length-1),id=useId(),current=months[selected];
 const period=current?'?'+new URLSearchParams(incomeReportRange(current.month,today)):'';
 const maximum=Math.max(1,...months.map(m=>Math.abs(m.net))),hasActivity=months.some(m=>m.fee_paid+m.stock_paid+m.refunded>0);
 const month=(date:string,full=false)=>new Intl.DateTimeFormat(locale,{month:full?'long':'short',...(full?{year:'numeric' as const}:{}),timeZone:'UTC'}).format(new Date(date+'T12:00:00Z'));
 return <section className="insight-panel income-panel" aria-labelledby={id}>
  <div className="section-toolbar"><h2 id={id}>{tr(locale,'Ingresos','Income','Recebimentos')}</h2><Link href={`${base}/reports${period}`}>{tr(locale,'Ver informe','View report','Ver relatório')}<ChevronRight size={15} aria-hidden/></Link></div>
  <p className="insight-subtitle">{tr(locale,'Últimos 6 meses. Después de devoluciones.','Last 6 months. After refunds.','Últimos 6 meses. Após reembolsos.')}</p>
  {current&&<><div className="income-selection" aria-live="polite" aria-atomic="true"><span>{month(current.month,true)}</span><strong>{formatMoney(current.net,locale)}</strong></div>
   {hasActivity?<div className="income-chart-scroll" dir="rtl"><div className="income-bars" dir="ltr" role="group" aria-label={tr(locale,'Selecciona un mes','Select a month','Selecione um mês')}>
    {months.map((m,i)=><button key={m.month} type="button" aria-pressed={selected===i} aria-label={`${month(m.month,true)}: ${formatMoney(m.net,locale)}`} onClick={()=>setSelected(i)} className={m.net<0?'negative':''}>
     <span className="income-bar-track" aria-hidden><span style={{height:`${m.net===0?0:Math.max(2,Math.abs(m.net)/maximum*100)}%`}}/></span><span>{month(m.month)}</span>
    </button>)}
   </div></div>:<div className="insight-empty"><ChartColumn size={30} aria-hidden/><p>{tr(locale,'Aquí verás los ingresos cuando registres el primer pago.','Your income will appear here after the first recorded payment.','Os recebimentos aparecem aqui após o primeiro pagamento registado.')}</p></div>}
   <dl className="income-breakdown"><div><dt>{tr(locale,'Cuotas','Fees','Quotas')}</dt><dd>{formatMoney(current.fee_paid,locale)}</dd></div><div><dt>{tr(locale,'Material','Equipment','Material')}</dt><dd>{formatMoney(current.stock_paid,locale)}</dd></div><div><dt>{tr(locale,'Devuelto','Refunded','Reembolsado')}</dt><dd>{formatMoney(current.refunded,locale)}</dd></div></dl>
   {hasActivity&&<details className="insight-data"><summary>{tr(locale,'Ver cifras de los 6 meses','View all 6 months','Ver valores dos 6 meses')}<ChevronDown size={16} aria-hidden/></summary><dl>{months.map(m=><div key={m.month}><dt>{month(m.month,true)}</dt><dd>{formatMoney(m.net,locale)}</dd></div>)}</dl></details>}
  </>}
 </section>;
}

function Belts({belts,locale,base}:{belts:Belt[];locale:Locale;base:string}){
 const sports=[...new Set(belts.map(b=>b.discipline))],id=useId(),[choice,setChoice]=useState(sports[0]||'');
 const selected=sports.includes(choice)?choice:sports[0],rows=belts.filter(b=>b.discipline===selected),total=rows.reduce((n,b)=>n+b.students,0);
 const stops=rows.map((row,i)=>{const start=rows.slice(0,i).reduce((n,r)=>n+r.students,0)/total*100,end=start+row.students/total*100;return `${row.other?'#afbac9':beltPaint(row.grade,row.color)} ${start}% ${end}%`;});
 const name=(row:Belt)=>row.other?tr(locale,'Otros niveles','Other levels','Outros níveis'):beltName(row.grade,locale)||tr(locale,'Sin asignar','Unassigned','Por atribuir');
 return <section className="insight-panel belt-panel" aria-labelledby={id}>
  <div className="section-toolbar"><h2 id={id}>{tr(locale,'Alumnos por cinturón','Students by belt','Alunos por faixa')}</h2></div>
  {sports.length>0?<><label className="belt-sport-label" htmlFor={`${id}-sport`}>{tr(locale,'Disciplina','Discipline','Modalidade')}</label><select id={`${id}-sport`} value={selected} onChange={e=>setChoice(e.target.value)}>{sports.map(s=><option key={s}>{s}</option>)}</select>
   <div className="belt-distribution" aria-live="polite"><div className="belt-donut" style={{background:`conic-gradient(${stops.join(',')})`}} aria-hidden><div><strong>{total}</strong><span>{tr(locale,'activos','active','ativos')}</span></div></div>
    <ul className="belt-legend" aria-label={`${selected}. ${total} ${tr(locale,'alumnos activos','active students','alunos ativos')}`}>{rows.map((row,i)=><li key={i}><span className="belt-swatch" aria-hidden style={{background:row.other?'#afbac9':beltPaint(row.grade,row.color)}}/><span>{name(row)}</span><strong>{row.students}</strong></li>)}</ul>
   </div><p className="insight-subtitle">{tr(locale,'Cada alumno se cuenta en los deportes que practica.','Each student is counted in the disciplines they practise.','Cada aluno é contado nas modalidades que pratica.')}</p>
   <Link className="insight-footer-link" href={`${base}/students?status=active&discipline=${encodeURIComponent(selected)}`}>{tr(locale,'Ver alumnos de esta disciplina','View students in this discipline','Ver alunos desta modalidade')}<ChevronRight size={16} aria-hidden/></Link>
  </>:<div className="insight-empty"><p>{tr(locale,'Añade alumnos y su cinturón para ver la distribución.','Add students and their belts to see the distribution.','Adicione alunos e as suas faixas para ver a distribuição.')}</p><Link href={`${base}/students`}>{tr(locale,'Ir a alumnos','Go to students','Ir para alunos')}</Link></div>}
 </section>;
}

export function OverviewInsights({data,locale,base,locations,timezone,today}:{data:Insights;locale:Locale;base:string;locations:{id:string;name:string}[];timezone:string;today:string}){
 const [expanded,setExpanded]=useState(false),id=useId();
 const label=(kind:string)=>({fee_payment:tr(locale,'Pago de cuota','Fee payment','Pagamento de quota'),fee_refund:tr(locale,'Devolución de cuota','Fee refund','Reembolso de quota'),stock_payment:tr(locale,'Compra de material','Equipment purchase','Compra de material'),stock_refund:tr(locale,'Devolución de material','Equipment refund','Reembolso de material')}[kind]||kind);
 const methods:Record<string,string>={cash:tr(locale,'Efectivo','Cash','Dinheiro'),transfer:tr(locale,'Transferencia','Transfer','Transferência'),external_card:tr(locale,'Tarjeta externa','External card','Cartão externo'),stripe:'Stripe',square:'Square'};
 return <>
  <div className={`overview-insights ${!data.income?'operational-only':''}`}>{data.income&&<Income months={data.income} locale={locale} base={base} today={today}/>}<Belts belts={data.belts} locale={locale} base={base}/></div>
  {data.movements&&<section className="insight-panel recent-movements" aria-labelledby={id}><div className="section-toolbar"><h2 id={id}>{tr(locale,'Últimos movimientos','Latest payments','Últimos movimentos')}</h2><Link href={`${base}/payments?view=received#received-payments`}>{tr(locale,'Ver pagos','View payments','Ver pagamentos')}<ChevronRight size={15} aria-hidden/></Link></div>
   {data.movements.length?<><ul>{data.movements.slice(0,expanded?10:5).map(m=><li key={m.kind+m.id}><Link href={m.student_id?`${base}/students/${m.student_id}#billing`:`${base}/inventory`}>
    <span className={`movement-icon ${m.amount<0?'refund':''}`} aria-hidden>{m.amount<0?<ArrowUpRight size={18}/>:<ArrowDownLeft size={18}/>}</span>
    <span className="movement-person"><strong>{m.student_name||m.concept||tr(locale,'Venta de material','Equipment sale','Venda de material')}</strong><span>{label(m.kind)}{m.concept&&m.student_name?`: ${m.concept}`:''}</span><small>{locations.find(l=>l.id===m.location_id)?.name} / {methods[m.method]||m.method}</small></span>
    <span className={`movement-amount ${m.amount<0?'refund':''}`}><strong>{m.amount>0?'+':''}{formatMoney(m.amount,locale)}</strong><time dateTime={m.occurred_at}>{new Intl.DateTimeFormat(locale,{day:'numeric',month:'short',timeZone:timezone}).format(new Date(m.occurred_at))}</time></span>
   </Link></li>)}</ul>{data.movements.length>5&&<button className="button button-outline movements-expand" type="button" aria-expanded={expanded} onClick={()=>setExpanded(!expanded)}>{expanded?tr(locale,'Mostrar menos','Show less','Mostrar menos'):tr(locale,'Ver los últimos 10','Show the latest 10','Ver os últimos 10')}<ChevronDown size={16} aria-hidden/></button>}</>:<div className="insight-empty"><Wallet size={28} aria-hidden/><p>{tr(locale,'Todavía no hay pagos registrados.','No payments recorded yet.','Ainda não há pagamentos registados.')}</p></div>}
  </section>}
 </>;
}
