'use client';
import {useState,type CSSProperties} from 'react';
import {Clock3} from 'lucide-react';
import type {Locale} from '@/content/public-site';
import {tr} from '@/content/private-app';
import {overlappingSlots,endTime,type TimeSlot} from '@/lib/timetable';
import Link from './academy-link';
type Item=TimeSlot&{title:string;discipline:string;color:string;href?:string};
export function TimetableGrid({locale,items,initialDay}:{locale:Locale;items:Item[];initialDay:number}){
 const [selected,setSelected]=useState(initialDay),days=Array.from({length:7},(_,i)=>new Intl.DateTimeFormat(locale,{weekday:'long',timeZone:'UTC'}).format(new Date(Date.UTC(2026,0,5+i))));
 const columns=days.map((_,i)=>{const count=Math.max(1,...overlappingSlots(items.filter(r=>r.active&&r.weekdays.includes(i+1))).map(g=>g.length));return `minmax(${count*105}px,${count}fr)`;}).join(' ');
 return <><div className="week-day-picker" role="group" aria-label={tr(locale,'Día del horario','Timetable day','Dia do horário')}>{days.map((day,i)=><button key={day} type="button" aria-pressed={selected===i} aria-label={day} onClick={()=>setSelected(i)}>{day.slice(0,3)}</button>)}</div><div className="week-grid timetable-grid" style={{'--day-columns':columns} as CSSProperties}>{days.map((day,i)=><section key={day} className="week-day" data-selected={i===selected}><h3>{day}</h3>{overlappingSlots(items.filter(r=>r.active&&r.weekdays.includes(i+1))).map((group,g)=><div className="time-group" key={g} data-count={group.length}>{group.map(item=><article className={'week-class color-'+item.color} key={item.id}><div className="class-time"><Clock3 size={14} aria-hidden/><span><time>{item.start_time.slice(0,5)}</time><span className="class-end">{tr(locale,'a','to','às')} {endTime(item.start_time,item.duration_minutes)}</span></span></div>{item.href?<Link href={item.href}>{item.title}</Link>:<strong>{item.title}</strong>}<small>{item.discipline}</small></article>)}</div>)}{!items.some(r=>r.active&&r.weekdays.includes(i+1))&&<p className="week-free">{tr(locale,'Sin clases','No classes','Sem aulas')}</p>}</section>)}</div></>;
}
