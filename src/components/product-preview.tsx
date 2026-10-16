"use client";

import { useId, useState, type KeyboardEvent } from "react";
import { motion, useReducedMotion } from "motion/react";
import { CalendarDays, Check, ChevronDown, Building2, Search, X } from "lucide-react";
import {academyNavigation} from "@/content/app-navigation";
import {privateCopy,tr} from "@/content/private-app";
import { Brand } from "./brand";
import { copy, type Locale } from "@/content/public-site";
import { demoMembers, demoSessions } from "@/content/demo";
import { formatMoney } from "@/lib/pricing";

const previewKeys = ["overview", "students", "classes", "payments", "team"] as const;

export function ProductPreview({ locale }: { locale: Locale }) {
  const t = copy[locale].demo;
  const nav = academyNavigation(locale), app = privateCopy[locale];
  const id = useId();
  const reduce = useReducedMotion();
  const [tab, setTab] = useState(0);
  const [location, setLocation] = useState(0);
  const [week,setWeek]=useState(false);
  const [studentId,setStudentId]=useState<string|null>(null);
  const [query, setQuery] = useState("");
  const [selectedSession, setSelectedSession] = useState<string | null>(null);
  const [attendance, setAttendance] = useState<Record<string, string[]>>({});
  const members = demoMembers.filter(member => member.location === location);
  const rosterMembers=members.filter(member=>member.active);
  const sessions = demoSessions.filter(session => session.location === location);
  const currentSession = sessions.find(session => session.id === selectedSession);
  const selected = selectedSession ? attendance[selectedSession] ?? [] : [];
  const filtered = members.filter(member => member.name.toLocaleLowerCase(locale).normalize("NFD").replace(/\p{Diacritic}/gu, "").includes(query.toLocaleLowerCase(locale).normalize("NFD").replace(/\p{Diacritic}/gu, "")));
  const student=members.find(member=>member.id===studentId);
  const metrics = [members.filter(member => member.active).length, sessions.length, members.reduce((total,member)=>total+member.classes,0)+sessions.reduce((total,session)=>total+(attendance[session.id]?.length??0),0)];

  const dateFormat = new Intl.DateTimeFormat({ es: "es-ES", en: "en-IE", pt: "pt-PT" }[locale], { day: "numeric", month: "short", timeZone: "UTC" });
  function switchTab(next: number) { setTab(next); setSelectedSession(null); setStudentId(null); const panel = document.getElementById(`${id}-panel`); if (panel) panel.scrollTop = 0; }
  function selectSession(sessionId: string | null) {
    setTab(2); setSelectedSession(sessionId);
    const panel = document.getElementById(`${id}-panel`);
    if (panel) { panel.scrollTop = 0; panel.focus({ preventScroll: true }); }
  }
  function onTabKey(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const next = (event.key === "ArrowRight" || event.key === "ArrowDown") ? (index + 1) % previewKeys.length : (event.key === "ArrowLeft" || event.key === "ArrowUp") ? (index + previewKeys.length - 1) % previewKeys.length : event.key === "Home" ? 0 : event.key === "End" ? previewKeys.length-1 : null;
    if (next === null) return;
    event.preventDefault(); switchTab(next); document.getElementById(`${id}-tab-${next}`)?.focus();
  }

  return <div className="product-preview compact">
    <div className="preview-topbar"><Brand compact/><div className="preview-topbar-right"><span className="demo-label">{t.badge}</span><span className="avatar avatar-owner" aria-hidden="true">DC</span></div></div>
    <div className="preview-body">
      <aside className="preview-sidebar">
        <strong className="preview-team-name">Team Atlas</strong><div className="location-select"><select value={location} aria-label={t.location} onChange={event => { setLocation(Number(event.target.value)); setQuery(""); setSelectedSession(null); setStudentId(null); }}>
          {t.locations.map((name, index) => <option value={index} key={name}>{name}</option>)}
        </select><ChevronDown size={13}/></div>
        <div className="preview-tabs" role="tablist" aria-label={copy[locale].labels.demo}>
          {previewKeys.map((key, index) => { const {icon:Icon,label}=nav.items[key]; const group=nav.groups.find(group=>group.keys[0]===key); return <div className="preview-nav-item" key={key}>{group&&<span className="preview-nav-group">{group.label}</span>}<button id={`${id}-tab-${index}`} type="button" role="tab" aria-label={label} aria-selected={tab === index} aria-controls={`${id}-panel`} tabIndex={tab === index ? 0 : -1} className={tab === index ? "selected" : ""} onKeyDown={event => onTabKey(event, index)} onClick={() => switchTab(index)}><Icon size={16}/><span className="preview-tab-full">{label}</span><span className="preview-tab-short" aria-hidden="true">{index===3?tr(locale,"Cobros","Fees","Quotas"):index<4?t.tabs[index]:tr(locale,"Sedes","Locations","Locais")}</span>{tab === index && <motion.span className="tab-selection" layoutId={`${id}-selected`} transition={{ duration: reduce ? 0 : 0.2 }}/>}</button></div>; })}
        </div>
        <div className="preview-sidebar-bottom"><span className="small-mark"/><span>{tr(locale,"Equipo con 2 sedes","Team with 2 locations","Equipa com 2 locais")}</span></div>
      </aside>
      <div className="preview-main" id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-tab-${tab}`} tabIndex={0}>

          <div className="preview-content">
            {tab === 0 && <>
              <div className="preview-heading"><div><p>{t.date}</p><h3>{tr(locale,"Tu equipo, de un vistazo","Your team at a glance","A sua equipa num relance")}</h3></div><span className="round-calendar"><CalendarDays size={18}/></span></div>
              <div className="demo-metrics">{[t.members, app.classes, tr(locale,"Asistencias registradas","Recorded attendances","Presenças registadas")].map((label, index) => <div key={label}><span>{label}</span><strong>{metrics[index]}</strong></div>)}</div>
              <div className="schedule-heading"><h4>{tr(locale,"Próximas clases","Upcoming classes","Próximas aulas")}</h4><button type="button" onClick={() => selectSession(null)}>{t.allClasses}</button></div>
              <div className="schedule-list">{sessions.map((session, index) => <button className={`session-row ${session.kind}`} key={session.id} type="button" onClick={() => selectSession(session.id)}><span className="session-time">{session.time}<small>{session.end}</small></span><span className="session-name"><strong>{session.name}</strong><small>{app.scheduled}</small></span><span className={`class-icon icon-${index}`}><CalendarDays size={17}/></span></button>)}</div>
            </>}
            {tab === 1 && <>
              <div className="preview-heading"><div><p>{t.tabs[1]}</p><h3>{student?.name||app.students}</h3></div></div>
              {student?<div className="preview-student-detail"><button type="button" className="preview-text-button" onClick={()=>setStudentId(null)}>{tr(locale,"Volver a alumnos","Back to students","Voltar aos alunos")}</button><dl><div><dt>{t.discipline}</dt><dd>{student.discipline}</dd></div><div><dt>{t.grade}</dt><dd>{student.belt===null?tr(locale,"Sin asignar","Unassigned","Por atribuir"):t.belts[student.belt]}</dd></div></dl><h4>{tr(locale,"Historial de asistencia","Attendance history","Histórico de presenças")}</h4><p>{tr(locale,"Últimos registros","Latest records","Últimos registos")}</p><ul>{["2026-10-14","2026-10-12","2026-10-09"].map((date,index)=><li key={date}><span>{dateFormat.format(new Date(date))}, {sessions[0].time}</span><span className={`status-label ${index===1?"status-neutral":"status-good"}`}>{index===1?app.absent:app.present}</span></li>)}</ul></div>:<><label className="demo-search"><Search size={16}/><input value={query} onChange={event => setQuery(event.target.value)} placeholder={t.search} aria-label={t.search}/>{query && <button type="button" aria-label={t.reset} onClick={() => setQuery("")}><X size={15}/></button>}</label>
              <div className="demo-table-wrap" tabIndex={0} role="region" aria-label={t.tabs[tab]}><table className="demo-table"><thead><tr><th>{t.name}</th><th>{t.discipline}</th><th>{t.grade}</th><th>{t.status}</th></tr></thead><tbody>{filtered.map((member, index) => <tr key={member.id}><td><span className={`avatar avatar-${index % 4}`}>{member.initials}</span><span className="member-identity"><button type="button" className="preview-student-link" onClick={()=>setStudentId(member.id)}>{member.name}</button><small>{member.discipline}{member.belt !== null && <span className={`belt-dot belt-${member.belt}`} title={`${t.grade}: ${t.belts[member.belt]}`}><span className="sr-only">{t.grade}: {t.belts[member.belt]}</span></span>}</small></span></td><td>{member.discipline}</td><td>{member.belt===null?tr(locale,"Sin asignar","Unassigned","Por atribuir"):t.belts[member.belt]}</td><td><span className={`status-label ${member.active ? "status-good" : "status-neutral"}`}>{member.active ? app.active : app.inactive}</span></td></tr>)}</tbody></table></div>
              {filtered.length === 0 && <div className="demo-empty"><p>{t.empty}</p><button type="button" onClick={() => setQuery("")}>{t.reset}</button></div>}</>}
            </>}
            {tab === 2 && <>
              {!currentSession&&<div className="preview-view-switch"><button type="button" aria-pressed={!week} onClick={()=>setWeek(false)}>{tr(locale,"Clases","Classes","Aulas")}</button><button type="button" aria-pressed={week} onClick={()=>setWeek(true)}>{tr(locale,"Horario semanal","Weekly timetable","Horário semanal")}</button></div>}
              <div className="preview-heading"><div><p>{currentSession ? currentSession.time : t.date}</p><h3>{currentSession ? currentSession.name : week?tr(locale,"Horario semanal","Weekly timetable","Horário semanal"):nav.items.classes.label}</h3></div>{currentSession && <button className="icon-button" type="button" onClick={() => selectSession(null)} aria-label={t.allClasses}><X size={18}/></button>}</div>
              {currentSession ? <><p className="preview-class-context">{t.locations[location]} / {currentSession.time} - {currentSession.end}</p><div className="preview-class-note">{tr(locale,"Foto de clase","Class photo","Fotografia da aula")}<span>{tr(locale,"Aviso 10 min antes de terminar","Reminder 10 min before the end","Aviso 10 min antes do fim")}</span></div><div className="roster-heading"><span>{t.roster}</span><strong aria-live="polite">{selected.length} / {rosterMembers.length} {tr(locale,"presentes","present","presentes")}</strong></div><div className="roster">{rosterMembers.map((member,index)=><div className="preview-attendance-row" key={member.id}><span className={`avatar avatar-${index%4}`}>{member.initials}</span><span>{member.name}<small>{selected.includes(member.id)?app.present:app.absent}</small></span><button type="button" aria-pressed={selected.includes(member.id)} aria-label={`${selected.includes(member.id)?tr(locale,"Marcar ausente","Mark absent","Marcar ausente"):tr(locale,"Marcar presente","Mark present","Marcar presente")}: ${member.name}`} onClick={()=>setAttendance(previous=>({...previous,[currentSession.id]:selected.includes(member.id)?selected.filter(value=>value!==member.id):[...selected,member.id]}))}>{selected.includes(member.id)?tr(locale,"Marcar ausente","Mark absent","Marcar ausente"):tr(locale,"Marcar presente","Mark present","Marcar presente")}</button></div>)}</div></> : <div className="schedule-list full-schedule">{sessions.map(session => <button className={`session-row ${session.kind}`} key={session.id} type="button" onClick={() => selectSession(session.id)}><span className="session-time">{session.time}<small>{session.end}</small></span><span className="session-name"><strong>{session.name}</strong><small>{week?tr(locale,"Viernes","Friday","Sexta-feira"):t.locations[location]}</small></span><span className="status-label status-neutral">{app.scheduled}</span></button>)}</div>}
            </>}
            {tab === 3 && <>
              <div className="preview-heading"><div><p>{t.tabs[3]}</p><h3>{nav.items.payments.label}</h3></div></div>
              <div className="demo-table-wrap" tabIndex={0} role="region" aria-label={t.tabs[tab]}><table className="demo-table payment-table"><thead><tr><th>{t.name}</th><th>{tr(locale,"Concepto","Description","Descrição")}</th><th>{t.amount}</th><th>{t.pending}</th><th>{t.status}</th></tr></thead><tbody>{members.map(member => <tr key={member.id}><td><span><strong>{member.name}</strong><small>{t.paidOn}: {member.paidOn ? dateFormat.format(new Date(member.paidOn)) : t.noPayment}</small></span></td><td>{t.subscription}</td><td>{formatMoney(member.due, locale)}</td><td>{formatMoney(member.paid?0:member.due,locale)}</td><td><span className={`status-label ${member.paid ? "status-good" : "status-pending"}`}>{member.paid ? <Check size={11}/> : null}{member.paid ? t.paid : t.pending}</span></td></tr>)}</tbody></table></div>
            </>}
            {tab===4&&<>
              <div className="preview-heading"><h3>{nav.items.team.label}</h3></div>
              <div className="preview-locations">{t.locations.map((name,index)=><button type="button" key={name} aria-pressed={location===index} onClick={()=>setLocation(index)}><Building2 size={22}/><span><small>{tr(locale,"Sede","Location","Local")} {index+1}</small><strong>Atlas {name}</strong><small>{index===0?"Europe/Madrid":"Europe/Dublin"}</small></span>{location===index&&<Check size={16}/>}</button>)}</div>
              <h4 className="preview-staff-heading">{tr(locale,"Personal","Staff","Equipa")}</h4><div className="preview-staff"><span>Daniel Costa</span><span className="status-label status-good">{app.owner}</span></div><div className="preview-staff"><span>{location===0?"Marta Vidal":"Sean Walsh"}</span><span className="status-label status-neutral">{app.instructor}</span></div>
            </>}
          </div>

      </div>
    </div>

  </div>;
}
