"use client";

import { useId, useState, type KeyboardEvent } from "react";
import { motion, useReducedMotion } from "motion/react";
import { CalendarDays, Check, ChevronDown, CircleDollarSign, LayoutDashboard, Search, ScanFace, Users, X } from "lucide-react";
import { Brand } from "./brand";
import { copy, type Locale } from "@/content/public-site";
import { demoMembers, demoSessions } from "@/content/demo";
import { formatMoney } from "@/lib/pricing";

const icons = [LayoutDashboard, Users, CalendarDays, CircleDollarSign];

export function ProductPreview({ locale }: { locale: Locale }) {
  const t = copy[locale].demo;
  const id = useId();
  const reduce = useReducedMotion();
  const [tab, setTab] = useState(0);
  const [location, setLocation] = useState(0);
  const [query, setQuery] = useState("");
  const [selectedSession, setSelectedSession] = useState<string | null>(null);
  const [attendance, setAttendance] = useState<Record<string, string[]>>({});
  const members = demoMembers.filter(member => member.location === location);
  const sessions = demoSessions.filter(session => session.location === location);
  const currentSession = sessions.find(session => session.id === selectedSession);
  const selected = selectedSession ? attendance[selectedSession] ?? [] : [];
  const filtered = members.filter(member => member.name.toLocaleLowerCase(locale).normalize("NFD").replace(/\p{Diacritic}/gu, "").includes(query.toLocaleLowerCase(locale).normalize("NFD").replace(/\p{Diacritic}/gu, "")));
  const metrics = [members.filter(member => member.active).length, sessions.length, formatMoney(members.filter(member => member.paid).reduce((total, member) => total + member.due, 0), locale)];

  const dateFormat = new Intl.DateTimeFormat({ es: "es-ES", en: "en-IE", pt: "pt-PT" }[locale], { day: "numeric", month: "short", timeZone: "UTC" });
  function switchTab(next: number) { setTab(next); setSelectedSession(null); const panel = document.getElementById(`${id}-panel`); if (panel) panel.scrollTop = 0; }
  function selectSession(sessionId: string | null) {
    setTab(2); setSelectedSession(sessionId);
    const panel = document.getElementById(`${id}-panel`);
    if (panel) { panel.scrollTop = 0; panel.focus({ preventScroll: true }); }
  }
  function onTabKey(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const next = (event.key === "ArrowRight" || event.key === "ArrowDown") ? (index + 1) % 4 : (event.key === "ArrowLeft" || event.key === "ArrowUp") ? (index + 3) % 4 : event.key === "Home" ? 0 : event.key === "End" ? 3 : null;
    if (next === null) return;
    event.preventDefault(); switchTab(next); document.getElementById(`${id}-tab-${next}`)?.focus();
  }

  return <div className="product-preview compact">
    <div className="preview-topbar"><Brand compact/><div className="preview-topbar-right"><span className="demo-label">{t.badge}</span><span className="avatar avatar-owner" aria-hidden="true">FP</span></div></div>
    <div className="preview-body">
      <aside className="preview-sidebar">
        <div className="location-select"><select value={location} aria-label={t.location} onChange={event => { setLocation(Number(event.target.value)); setQuery(""); setSelectedSession(null); }}>
          {t.locations.map((name, index) => <option value={index} key={name}>{name}</option>)}
        </select><ChevronDown size={13}/></div>
        <div className="preview-tabs" role="tablist" aria-label={copy[locale].labels.demo}>
          {t.tabs.map((label, index) => { const Icon = icons[index]; return <button key={label} id={`${id}-tab-${index}`} type="button" role="tab" aria-selected={tab === index} aria-controls={`${id}-panel`} tabIndex={tab === index ? 0 : -1} className={tab === index ? "selected" : ""} onKeyDown={event => onTabKey(event, index)} onClick={() => switchTab(index)}><Icon size={16}/><span>{label}</span>{tab === index && <motion.span className="tab-selection" layoutId={`${id}-selected`} transition={{ duration: reduce ? 0 : 0.2 }}/>}</button>; })}
        </div>
        <div className="preview-sidebar-bottom"><span className="small-mark"/><span>{copy[locale].labels.academy}</span></div>
      </aside>
      <div className="preview-main" id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-tab-${tab}`} tabIndex={0}>

          <div className="preview-content">
            {tab === 0 && <>
              <div className="preview-heading"><div><p>{t.date}</p><h3>{t.greeting}</h3></div><span className="round-calendar"><CalendarDays size={18}/></span></div>
              <div className="demo-metrics">{[t.members, t.today, t.collected].map((label, index) => <div key={label}><span>{label}</span><strong>{metrics[index]}</strong></div>)}</div>
              <a className="photo-attendance-link" href="#asistencia"><ScanFace size={23}/><span><strong>{t.photo}</strong><small>{t.photoHint}</small></span></a><div className="schedule-heading"><h4>{t.schedule}</h4><button type="button" onClick={() => selectSession(null)}>{t.allClasses}</button></div>
              <div className="schedule-list">{sessions.map((session, index) => <button className={`session-row ${session.kind}`} key={session.id} type="button" onClick={() => selectSession(session.id)}><span className="session-time">{session.time}<small>{session.end}</small></span><span className="session-name"><strong>{session.name}</strong><small>{t.level}</small></span><span className={`class-icon icon-${index}`}><CalendarDays size={17}/></span></button>)}</div>
            </>}
            {tab === 1 && <>
              <div className="preview-heading"><div><p>{t.tabs[1]}</p><h3>{t.memberTitle}</h3></div></div>
              <label className="demo-search"><Search size={16}/><input value={query} onChange={event => setQuery(event.target.value)} placeholder={t.search} aria-label={t.search}/>{query && <button type="button" aria-label={t.reset} onClick={() => setQuery("")}><X size={15}/></button>}</label>
              <div className="demo-table-wrap" tabIndex={0} role="region" aria-label={t.tabs[tab]}><table className="demo-table"><thead><tr><th>{t.name}</th><th>{t.progress}</th><th>{t.status}</th></tr></thead><tbody>{filtered.map((member, index) => <tr key={member.id}><td><span className={`avatar avatar-${index % 4}`}>{member.initials}</span><span className="member-identity"><strong>{member.name}</strong><small>{member.discipline}{member.belt !== null && <span className={`belt-dot belt-${member.belt}`} title={`${t.grade}: ${t.belts[member.belt]}`}><span className="sr-only">{t.grade}: {t.belts[member.belt]}</span></span>}</small></span></td><td><span className="attendance-total">{member.classes}</span> {t.classes}</td><td><span className={`status-label ${member.active ? "status-good" : "status-neutral"}`}>{member.active ? t.active : t.paused}</span></td></tr>)}</tbody></table></div>
              {filtered.length === 0 && <div className="demo-empty"><p>{t.empty}</p><button type="button" onClick={() => setQuery("")}>{t.reset}</button></div>}
            </>}
            {tab === 2 && <>
              <div className="preview-heading"><div><p>{currentSession ? currentSession.time : t.date}</p><h3>{currentSession ? currentSession.name : t.schedule}</h3></div>{currentSession && <button className="icon-button" type="button" onClick={() => selectSession(null)} aria-label={t.allClasses}><X size={18}/></button>}</div>
              {currentSession ? <><div className="roster-heading"><span>{t.roster}</span><strong aria-live="polite">{selected.length} / {members.length} {t.selected}</strong></div><div className="roster">{members.map((member, index) => <label key={member.id}><span className={`avatar avatar-${index % 4}`}>{member.initials}</span><span>{member.name}</span><input type="checkbox" checked={selected.includes(member.id)} aria-label={`${t.checkin}: ${member.name}`} onChange={() => setAttendance(previous => ({ ...previous, [currentSession.id]: selected.includes(member.id) ? selected.filter(value => value !== member.id) : [...selected, member.id] }))}/></label>)}</div></> : <div className="schedule-list full-schedule">{sessions.map(session => <button className={`session-row ${session.kind}`} key={session.id} type="button" onClick={() => selectSession(session.id)}><span className="session-time">{session.time}<small>{session.end}</small></span><span className="session-name"><strong>{session.name}</strong><small>{t.teacher}: {session.teacher}</small></span><span className="session-capacity">{session.capacity} {t.capacity}</span></button>)}</div>}
            </>}
            {tab === 3 && <>
              <div className="preview-heading"><div><p>{t.tabs[3]}</p><h3>{t.paymentsTitle}</h3></div></div>
              <div className="demo-table-wrap" tabIndex={0} role="region" aria-label={t.tabs[tab]}><table className="demo-table payment-table"><thead><tr><th>{t.name}</th><th>{t.amount}</th><th>{t.status}</th><th>{t.renewsOn}</th></tr></thead><tbody>{members.map(member => <tr key={member.id}><td><span><strong>{member.name}</strong><small>{t.paidOn}: {member.paidOn ? dateFormat.format(new Date(member.paidOn)) : t.noPayment}</small></span></td><td>{formatMoney(member.due, locale)}</td><td><span className={`status-label ${member.paid ? "status-good" : "status-pending"}`}>{member.paid ? <Check size={11}/> : null}{member.paid ? t.paid : t.pending}</span></td><td>{member.renewsOn ? dateFormat.format(new Date(member.renewsOn)) : t.paused}</td></tr>)}</tbody></table></div>
            </>}
          </div>

      </div>
    </div>

  </div>;
}
