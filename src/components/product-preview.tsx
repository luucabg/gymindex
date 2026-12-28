"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";
import { BookOpen, Camera, Check, ChevronDown, ClipboardCheck, Search, X } from "lucide-react";
import { academyNavigation } from "@/content/app-navigation";
import { privateCopy, tr } from "@/content/private-app";
import { copy, type Locale } from "@/content/public-site";
import { demoDate, demoMembers, demoSessions, demoStock } from "@/content/demo";
import { formatMoney } from "@/lib/pricing";
import { Brand } from "./brand";

const previewKeys = ["overview", "students", "classes", "photos", "payments", "inventory", "reports", "team", "settings", "training"] as const;
const attendanceDates = ["2026-10-14", "2026-10-12", "2026-10-09"];
const dateLocales = { es: "es-ES", en: "en-IE", pt: "pt-PT" };
type Tab = typeof previewKeys[number];
type Mark = "present" | "absent";
type Register = Record<string, Mark>;
type Session = typeof demoSessions[number];
type Student = typeof demoMembers[number];

export function ProductPreview({ locale, initialTab = "overview" }: { locale: Locale; initialTab?: Tab }) {
  const t = copy[locale].demo;
  const app = privateCopy[locale];
  const nav = academyNavigation(locale);
  const id = useId();
  const panel = useRef<HTMLDivElement>(null);
  const [tab, setTab] = useState<Tab>(initialTab);
  const [location, setLocation] = useState(0);
  const [week, setWeek] = useState(false);
  const [studentId, setStudentId] = useState<string | null>(initialTab === "students" ? demoMembers[0].id : null);
  const [query, setQuery] = useState("");
  const [sessionId, setSessionId] = useState<string | null>(initialTab === "classes"
    ? demoSessions.find(item => item.location === 0 && item.date === demoDate)?.id ?? null : null);
  const [draft, setDraft] = useState<Register>({});
  const [registers, setRegisters] = useState<Record<string, Register>>({});
  const [saved, setSaved] = useState(false);
  const [onlyPending, setOnlyPending] = useState(false);

  const say = (es: string, en: string, pt: string) => tr(locale, es, en, pt);
  const money = (value: number) => formatMoney(value, locale);
  const shortDate = new Intl.DateTimeFormat(dateLocales[locale], { day: "numeric", month: "short", timeZone: "UTC" });
  const weekday = new Intl.DateTimeFormat(dateLocales[locale], { weekday: "long", timeZone: "UTC" });
  const members = demoMembers.filter(member => member.location === location);
  const active = members.filter(member => member.active);
  const overdue = members.filter(member => !member.paid);
  const activeWithDebt = overdue.filter(member => member.active).length;
  const sessions = demoSessions.filter(session => session.location === location);
  const today = sessions.filter(session => session.date === demoDate);
  const session = sessions.find(item => item.id === sessionId);
  const student = members.find(member => member.id === studentId);
  const stock = demoStock[location];
  const collected = members.reduce((total, member) => total + (member.paid ? member.due : 0), 0);
  const countPresent = (register: Register) => Object.values(register).filter(mark => mark === "present").length;
  const todayAttendance = today.reduce((total, item) => total + countPresent(registers[item.id] ?? {}), 0);
  const totalAttendance = sessions.reduce((total, item) => total + countPresent(registers[item.id] ?? {}), 0);
  const normalize = (name: string) => name.toLocaleLowerCase(locale).normalize("NFD").replace(/\p{Diacritic}/gu, "");
  const filtered = members.filter(member => normalize(member.name).includes(normalize(query.trim())));
  const grade = (member: Student) => member.belt === null ? say("Sin asignar", "Unassigned", "Por atribuir") : t.belts[member.belt];
  const portalLabel = say("Portal del alumno", "Student portal", "Portal do aluno");
  const shortLabels = {
    overview: say("Resumen", "Overview", "Resumo"), students: t.tabs[1], classes: t.tabs[2], photos: say("Fotos", "Photos", "Fotos"),
    payments: say("Cobros", "Fees", "Quotas"), inventory: say("Stock", "Stock", "Stock"), reports: app.reports,
    team: say("Sedes", "Sites", "Locais"), settings: say("Ajustes", "Settings", "Opções"),
    training: say("Portal", "Portal", "Portal"),
  };

  function navigate(next: Tab, focusPanel = false) {
    setTab(next);
    setSessionId(null);
    setStudentId(null);
    if (panel.current) {
      panel.current.scrollTop = 0;
      if (focusPanel) panel.current.focus({ preventScroll: true });
    }
  }

  function changeLocation(next: number) {
    setLocation(next);
    setQuery("");
    setSessionId(null);
    setStudentId(null);
    if (panel.current) panel.current.scrollTop = 0;
  }

  function selectSession(item: Session, view: "classes" | "photos") {
    navigate(view, true);
    setSessionId(item.id);
    setDraft(registers[item.id] ?? {});
    setSaved(false);
  }

  function selectStudent(studentId: string | null) {
    setStudentId(studentId);
    if (panel.current) {
      panel.current.scrollTop = 0;
      panel.current.focus({ preventScroll: true });
    }
  }

  function onTabKey(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let next: number;
    if (event.key === "Home") next = 0;
    else if (event.key === "End") next = previewKeys.length - 1;
    else if (event.key === "ArrowRight" || event.key === "ArrowDown") next = (index + 1) % previewKeys.length;
    else if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = (index + previewKeys.length - 1) % previewKeys.length;
    else return;
    event.preventDefault();
    navigate(previewKeys[next]);
    document.getElementById(id + "-" + previewKeys[next])?.focus();
  }

  function history() {
    return <ul>{attendanceDates.map((date, index) => <li key={date}>
      <span>{shortDate.format(new Date(date))}</span>
      <span className={"status-label " + (index === 1 ? "status-neutral" : "status-good")}>{index === 1 ? app.absent : app.present}</span>
    </li>)}</ul>;
  }

  return <div className="product-preview compact">
    <div className="preview-topbar"><Brand compact/><div className="preview-topbar-right"><span className="demo-label">{t.badge}</span><span className="avatar avatar-owner" aria-hidden="true">DC</span></div></div>
    <div className="preview-body">
      <aside className="preview-sidebar">
        <strong className="preview-team-name">Team Atlas</strong>
        <div className="location-select">
          <select value={location} aria-label={t.location} onChange={event => changeLocation(Number(event.target.value))}>
            {t.locations.map((name, index) => <option value={index} key={name}>{name}</option>)}
          </select>
          <ChevronDown size={13} aria-hidden="true"/>
        </div>
        <div className="preview-tabs" role="tablist" aria-label={copy[locale].labels.demo}>
          {previewKeys.map((key, index) => {
            const { icon: Icon, label } = key === "training" ? { icon: BookOpen, label: portalLabel } : nav.items[key];
            const group = nav.groups.find(item => item.keys[0] === key);
            return <div className="preview-nav-item" role="presentation" key={key}>
              {group && <span className="preview-nav-group" aria-hidden="true">{group.label}</span>}
              <button id={id + "-" + key} type="button" role="tab" aria-label={label} aria-selected={tab === key} aria-controls={id + "-panel"} tabIndex={tab === key ? 0 : -1} onKeyDown={event => onTabKey(event, index)} onClick={() => navigate(key)}>
                <Icon size={16} aria-hidden="true"/><span className="preview-tab-full">{label}</span><span className="preview-tab-short" aria-hidden="true">{shortLabels[key]}</span>
              </button>
            </div>;
          })}
        </div>
      </aside>
      <div className="preview-main" ref={panel} id={id + "-panel"} role="tabpanel" aria-labelledby={id + "-" + tab} tabIndex={0}>
        <div className="preview-content">
          {tab === "overview" && <>
            <PreviewHeading title={say("Tu equipo, de un vistazo", "Your team at a glance", "A tua equipa num relance")} caption={t.date}/>
            <div className="preview-quick">
              <button className="button button-blue" type="button" onClick={() => selectSession(today[0], "classes")}><ClipboardCheck size={15} aria-hidden="true"/>{app.attendance}</button>
              <button className="button button-outline" type="button" onClick={() => navigate("photos", true)}><Camera size={15} aria-hidden="true"/>{say("Foto de clase", "Class photo", "Fotografia de aula")}</button>
            </div>
            <div className="schedule-heading"><h4>{say("Hoy", "Today", "Hoje")}</h4></div>
            <PreviewMetrics values={[
              [t.members, active.length],
              [t.collected, money(collected + stock.sale)],
              [say("Alumnos con deuda", "Students with debt", "Alunos com dívidas"), activeWithDebt],
              [say("Asistencias hoy", "Attendances today", "Presenças hoje"), todayAttendance],
            ]}/>
            <div className="schedule-heading"><h4>{say("Próximas clases", "Upcoming classes", "Próximas aulas")}</h4><button type="button" onClick={() => navigate("classes", true)}>{t.allClasses}</button></div>
            <SessionRows items={today} registers={registers} saved={app.saved} scheduled={app.scheduled} onOpen={item => selectSession(item, "classes")}/>
          </>}

          {tab === "students" && <>
            <PreviewHeading title={student?.name ?? app.students} caption={student ? app.students : t.locations[location]}/>
            {student ? <div className="preview-student-detail">
              <button type="button" className="preview-text-button" onClick={() => selectStudent(null)}>{say("Volver a alumnos", "Back to students", "Voltar aos alunos")}</button>
              <PreviewMetrics values={[[t.discipline, student.discipline], [t.grade, grade(student)], [say("Clases asistidas", "Classes attended", "Aulas frequentadas"), student.classes]]}/>
              <h4>{say("Historial de asistencia", "Attendance history", "Histórico de presenças")}</h4>
              {history()}
            </div> : <>
              <label className="demo-search"><Search size={16} aria-hidden="true"/><input value={query} onChange={event => setQuery(event.target.value)} placeholder={t.search} aria-label={t.search}/>{query && <button type="button" aria-label={t.reset} onClick={() => setQuery("")}><X size={15} aria-hidden="true"/></button>}</label>
              <div className="demo-table-wrap" tabIndex={0} role="region" aria-label={app.students}><table className="demo-table"><thead><tr><th>{t.name}</th><th>{t.discipline}</th><th>{t.grade}</th><th>{t.status}</th></tr></thead>
                <tbody>{filtered.map((member, index) => <tr key={member.id}>
                  <td><div className="demo-member">
                    <span className={"avatar avatar-" + index % 4} aria-hidden="true">{member.initials}</span>
                    <span className="member-identity">
                      <button type="button" className="preview-student-link" onClick={() => selectStudent(member.id)}>{member.name}</button>
                      <small>{member.discipline}</small>
                    </span>
                  </div></td>
                  <td>{member.discipline}</td>
                  <td>
                    <span className="sr-only">{t.grade + ": " + grade(member)}</span>
                    <span aria-hidden="true">{member.belt !== null && <span className={"belt-dot belt-" + member.belt}/>} {grade(member)}</span>
                  </td>
                  <td><span className={"status-label " + (member.active ? "status-good" : "status-neutral")}>{member.active ? app.active : app.inactive}</span></td>
                </tr>)}</tbody>
              </table></div>
              {!filtered.length && <div className="demo-empty"><p>{t.empty}</p><button type="button" onClick={() => setQuery("")}>{t.reset}</button></div>}
            </>}
          </>}

          {tab === "classes" && <>
            {!session && <div className="preview-view-switch">
              <button type="button" aria-pressed={!week} onClick={() => setWeek(false)}>{say("Sesiones y asistencia", "Sessions and attendance", "Sessões e presenças")}</button>
              <button type="button" aria-pressed={week} onClick={() => setWeek(true)}>{say("Horario semanal", "Weekly timetable", "Horário semanal")}</button>
            </div>}
            <PreviewHeading title={session?.name ?? (week ? say("Horario semanal", "Weekly timetable", "Horário semanal") : nav.items.classes.label)} caption={session ? t.locations[location] + ", " + session.time + " - " + session.end : t.date}>
              {session && <button className="icon-button" type="button" onClick={() => navigate("classes", true)} aria-label={t.allClasses}><X size={18} aria-hidden="true"/></button>}
            </PreviewHeading>
            {session ? <>
              <div className="roster-heading"><h4>{t.roster}</h4><strong aria-live="polite">{countPresent(draft)} / {active.length} {say("presentes", "present", "presentes")}</strong></div>
              <div className="roster">{active.map((member, index) => {
                const mark = draft[member.id];
                const action = mark === "present" ? say("Marcar ausente", "Mark absent", "Marcar ausente") : say("Marcar presente", "Mark present", "Marcar presente");
                return <div className="preview-attendance-row" key={member.id}>
                  <span className={"avatar avatar-" + index % 4} aria-hidden="true">{member.initials}</span>
                  <span>{member.name}<small>{mark ? app[mark] : say("Sin marcar", "Unmarked", "Por marcar")}</small></span>
                  <button type="button" aria-pressed={mark === "present"} aria-label={action + ": " + member.name} onClick={() => {
                    setDraft(previous => ({ ...previous, [member.id]: previous[member.id] === "present" ? "absent" : "present" }));
                    setSaved(false);
                  }}>{action}</button>
                </div>;
              })}</div>
              <div className="preview-quick preview-actions-bottom">
                <button type="button" className="button button-blue" disabled={saved || !Object.keys(draft).length} onClick={() => { setRegisters(previous => ({ ...previous, [session.id]: draft })); setSaved(true); }}>{say("Guardar asistencia", "Save attendance", "Guardar presenças")}</button>
                <button type="button" className="button button-outline" onClick={() => selectSession(session, "photos")}>{say("Foto de clase", "Class photo", "Fotografia de aula")}</button>
                {saved && <span className="status-label status-good" role="status">{say("Lista guardada en la demo", "Register saved in the demo", "Lista guardada na demo")}</span>}
              </div>
            </> : <SessionRows items={week ? sessions : today} registers={registers} saved={app.saved} scheduled={app.scheduled} weekday={week ? weekday : undefined} onOpen={item => selectSession(item, "classes")}/>}
          </>}

          {tab === "photos" && <>
            <PreviewHeading title={session?.name ?? nav.items.photos.label} caption={session ? shortDate.format(new Date(session.date)) + ", " + session.time : t.locations[location]}>
              {session && <button className="icon-button" type="button" aria-label={nav.items.photos.label} onClick={() => navigate("photos", true)}><X size={18} aria-hidden="true"/></button>}
            </PreviewHeading>
            {session ? <>
              {session.id === "c6" ? <div className="preview-photo">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/images/class-team.webp" alt={say("Foto ficticia de una clase de BJJ", "Fictional BJJ class photo", "Fotografia fictícia de uma aula de BJJ")} width={1672} height={941} loading="lazy" decoding="async"/>
              </div> : <p className="preview-note">{say("Esta clase aún no tiene foto.", "This class has no photo yet.", "Esta aula ainda não tem fotografia.")}</p>}
              <div className="preview-quick preview-actions-bottom">
                <button type="button" className="button button-blue" onClick={() => selectSession(session, "classes")}>{app.attendance}</button>
              </div>
            </> : <div className="schedule-list">{[...sessions].reverse().map(item => <button className={"session-row " + item.kind} key={item.id} type="button" onClick={() => selectSession(item, "photos")}>
              <Camera size={17} aria-hidden="true"/><span className="session-name"><strong>{item.name}</strong><small>{shortDate.format(new Date(item.date)) + ", " + item.time}</small></span>
              <span className={"status-label " + (item.id === "c6" ? "status-good" : "status-neutral")}>{item.id === "c6" ? say("Foto recibida", "Photo received", "Fotografia recebida") : say("Sin foto", "No photo", "Sem fotografia")}</span>
            </button>)}</div>}
          </>}

          {tab === "payments" && <>
            <PreviewHeading title={nav.items.payments.label} caption={t.locations[location]}/>
            <PreviewMetrics values={[[t.collected, money(collected)], [say("Cuotas vencidas", "Overdue fees", "Quotas vencidas"), money(overdue.reduce((total, member) => total + member.due, 0))]]}/>
            <div className="preview-view-switch preview-actions-bottom">
              <button type="button" aria-pressed={!onlyPending} onClick={() => setOnlyPending(false)}>{say("Todas las cuotas", "All fees", "Todas as quotas")}</button>
              <button type="button" aria-pressed={onlyPending} onClick={() => setOnlyPending(true)}>{app.pending}</button>
            </div>
            <div className="demo-table-wrap" tabIndex={0} role="region" aria-label={nav.items.payments.label}><table className="demo-table payment-table"><thead><tr><th>{t.name}</th><th>{say("Concepto", "Description", "Descrição")}</th><th>{t.amount}</th><th>{t.pending}</th><th>{t.status}</th></tr></thead>
              <tbody>{(onlyPending ? overdue : members).map(member => <tr key={member.id}>
                <td><span><strong>{member.name}</strong><small>{t.paidOn + ": " + (member.paidOn ? shortDate.format(new Date(member.paidOn)) : t.noPayment)}</small></span></td>
                <td>{t.subscription}{member.renewsOn && <small>{t.renewsOn + ": " + shortDate.format(new Date(member.renewsOn))}</small>}</td><td>{money(member.due)}</td><td>{money(member.paid ? 0 : member.due)}</td>
                <td><span className={"status-label " + (member.paid ? "status-good" : "status-pending")}>{member.paid && <Check size={11} aria-hidden="true"/>}{member.paid ? t.paid : t.pending}</span></td>
              </tr>)}</tbody>
            </table></div>
          </>}

          {tab === "inventory" && <>
            <PreviewHeading title={nav.items.inventory.label} caption={t.locations[location]}/>
            <h4 className="preview-staff-heading">{say("Disponible ahora", "Available now", "Disponível agora")}</h4>
            <ul className="preview-records"><li><span>{copy[locale].inventory.product}<small>{copy[locale].inventory.variant}</small></span><strong>{stock.gis}</strong></li><li><span>{say("Cinturón de BJJ", "BJJ belt", "Cinto de BJJ")}</span><strong>{stock.belts}</strong></li></ul>
            <h4 className="preview-staff-heading">{say("Ventas recientes", "Recent sales", "Vendas recentes")}</h4>
            <ul className="preview-records"><li><span>{copy[locale].inventory.sale}<small>{copy[locale].inventory.delivery}</small></span><span className="status-label status-good">{money(stock.sale)}</span></li></ul>
          </>}

          {tab === "reports" && <>
            <PreviewHeading title={app.reports} caption={say("Octubre de 2026", "October 2026", "Outubro de 2026")}/>
            <PreviewMetrics values={[
              [say("Cuotas netas", "Net fees", "Quotas líquidas"), money(collected)],
              [say("Material cobrado", "Equipment sales", "Material recebido"), money(stock.sale)],
              [say("Asistencias", "Attendances", "Presenças"), totalAttendance],
              [app.classes, sessions.length],
            ]}/>
          </>}

          {tab === "team" && <>
            <PreviewHeading title={nav.items.team.label}/>
            <div className="preview-locations">{t.locations.map((name, index) => <button type="button" key={name} aria-pressed={location === index} onClick={() => changeLocation(index)}>
              <span><strong>Atlas {name}</strong><small>{index === 0 ? "Europe/Madrid" : "Europe/Dublin"}</small></span>{location === index && <Check size={16} aria-hidden="true"/>}
            </button>)}</div>
            <h4 className="preview-staff-heading">{say("Personal", "Staff", "Equipa")}</h4>
            <ul className="preview-records"><li><span>Daniel Costa</span><span className="status-label status-good">{app.owner}</span></li><li><span>{location === 0 ? "Marta Vidal" : "Sean Walsh"}</span><span className="status-label status-neutral">{app.instructor}</span></li></ul>
          </>}

          {tab === "settings" && <>
            <PreviewHeading title={app.settings} caption="Team Atlas"/>
            <div className="preview-settings">{[
              [say("Equipo y sedes", "Team and locations", "Equipa e locais"), "Atlas " + t.locations[location]],
              [say("Deportes", "Sports", "Modalidades"), [...new Set(members.map(member => member.discipline))].join(", ")],
              [say("Suscripción a gymindex", "gymindex subscription", "Subscrição gymindex"), app.trial],
              [say("Fotos y reconocimiento", "Photos and recognition", "Fotografias e reconhecimento"), say("Permisos y revisión de fotos", "Consent and photo review", "Consentimentos e revisão de fotografias")],
            ].map(([title, value]) => <details key={title}><summary>{title}</summary><p>{value}</p></details>)}</div>
          </>}

          {tab === "training" && <>
            <PreviewHeading title={portalLabel} caption={active[0].name}/>
            <h4 className="preview-staff-heading">{say("Mi progreso", "My progress", "O meu progresso")}</h4>
            <PreviewMetrics values={[[t.discipline, active[0].discipline], [t.grade, grade(active[0])], [say("Clases asistidas", "Classes attended", "Aulas frequentadas"), active[0].classes]]}/>
            <div className="preview-student-detail preview-settings">
              <details><summary>{say("Mis asistencias", "My attendance", "As minhas presenças")}</summary>{history()}</details>
              <details><summary>{say("Mis academias", "My academies", "As minhas academias")}</summary><p>Atlas {t.locations[location]}</p></details>
            </div>
          </>}
        </div>
      </div>
    </div>
  </div>;
}

function PreviewHeading({ title, caption, children }: { title: string; caption?: string; children?: React.ReactNode }) {
  return <div className="preview-heading"><div>{caption && <p>{caption}</p>}<h3>{title}</h3></div>{children}</div>;
}

function PreviewMetrics({ values }: { values: [string, string | number][] }) {
  return <dl className="preview-metrics">{values.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>;
}

function SessionRows({ items, registers, saved, scheduled, weekday, onOpen }: {
  items: Session[]; registers: Record<string, Register>; saved: string; scheduled: string; weekday?: Intl.DateTimeFormat; onOpen: (item: Session) => void;
}) {
  return <div className="schedule-list">{items.map(item => <button className={"session-row " + item.kind} key={item.id} type="button" onClick={() => onOpen(item)}>
    <span className="session-time">{item.time}<small>{item.end}</small></span>
    <span className="session-name"><strong>{item.name}</strong><small>{weekday ? weekday.format(new Date(item.date)) : item.teacher}</small></span>
    <span className="status-label status-neutral">{registers[item.id] ? saved : scheduled}</span>
  </button>)}</div>;
}
